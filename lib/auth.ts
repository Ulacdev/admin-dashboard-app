import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const role = credentials.role || "participant"

        if (role === "admin") {
          // Admin login using User model
          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          })

          if (!user || !user.password) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(credentials.password, user.password)

          if (!isPasswordValid) {
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            status: user.status
          }
        } else {
          // Participant login using Participant model
          const participant = await prisma.participant.findUnique({
            where: { email: credentials.email }
          })

          if (!participant || !participant.password) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(credentials.password, participant.password)

          if (!isPasswordValid) {
            return null
          }

          // Check participant status
          if (participant.status === "PendingApproval") {
            throw new Error("Your account is pending approval. Please wait for admin approval.")
          }

          if (participant.status === "Rejected") {
            throw new Error("Your account has been rejected. Please contact the administrator.")
          }

          return {
            id: participant.id,
            email: participant.email,
            name: participant.fullName,
            role: "participant",
            status: participant.status
          }
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.status = user.status
        token.name = user.name
        token.email = user.email
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
        session.user.status = token.status as string
        session.user.name = token.name as string
        session.user.email = token.email as string
      }
      return session
    }
  },
  pages: {
    signIn: "/login",
    signUp: "/register"
  }
}

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { prisma } from "@/lib/prisma"
// PaletteProvider is a client component; import it directly (server components may render client components)
import PaletteProvider from '@/components/theme/palette-provider'
import AuthProvider from '@/components/session-provider'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "EventMIS - Manage Events Seamlessly",
  description: "Streamline your event planning with our comprehensive management system. From registration to analytics, we've got you covered.",
  keywords: "event management, event planning, event registration, event analytics, event MIS",
  authors: [{ name: "EventMIS Team" }],
  robots: "index, follow",
  openGraph: {
    title: "EventMIS - Manage Events Seamlessly",
    description: "Streamline your event planning with our comprehensive management system.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "EventMIS - Manage Events Seamlessly",
    description: "Streamline your event planning with our comprehensive management system.",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Load persisted settings from the database and apply to root
  let setting = null
  try {
    setting = await prisma.setting.findFirst()
  } catch (err) {
    // ignore DB errors on initial load
    setting = null
  }

  const title = (setting as any)?.systemTitle || metadata.title
  const favicon = (setting as any)?.faviconUrl || '/favicon.ico'
  const theme = (setting as any)?.theme || 'system'

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>{String(title)}</title>
        <link rel="icon" href={favicon} />
        {/* Inline script to apply user's theme preference from localStorage early to reduce FOUC.
            Only set the theme on the client if the server did NOT already set `data-theme`.
            This avoids hydration mismatches when server themes differ from localStorage. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
            (function(){
              try{
                var existing = document.documentElement.getAttribute('data-theme');
                if(!existing){
                  var theme = localStorage.getItem('theme');
                  if(theme){ document.documentElement.setAttribute('data-theme', theme); }
                }
              }catch(e){}
            })();
          ` }}
        />
        {/* Palette is applied by the client PaletteProvider after hydration to avoid hydration mismatch */}
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>
          <PaletteProvider />
          {children}
        </AuthProvider>
        {/* ToastProvider is mounted inside PaletteProvider (client) */}
      </body>
    </html>
  )
}

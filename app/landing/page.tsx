"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

interface Event {
  id: string
  name: string
  date: string
  time: string
  location: string
  attendees: number
  status: string
  type?: string
  image?: string
  createdAt: string
  updatedAt: string
}

export default function LandingPage() {
  const router = useRouter()
  const [events, setEvents] = useState<Event[]>([])
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    showPassword: false,
    remember: false,
    error: '',
    isLoading: false
  })
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/events')
      if (response.ok) {
        const result = await response.json()
        console.log('Fetched events:', result.data) // Debug log
        // Filter for upcoming events only
        const upcomingEvents = (result.data || result || []).filter((event: Event) => {
          const eventDate = new Date(event.date)
          const today = new Date()
          today.setHours(0, 0, 0, 0) // Reset time to start of day for accurate comparison
          const isUpcoming = eventDate >= today && event.status === 'Upcoming'
          console.log(`Event: ${event.name}, Date: ${event.date}, Status: ${event.status}, IsUpcoming: ${isUpcoming}`) // Debug log
          return isUpcoming
        }).slice(0, 3) // Show only first 3 upcoming events
        console.log('Filtered upcoming events:', upcomingEvents) // Debug log
        setEvents(upcomingEvents)
      } else {
        console.error('Failed to fetch events, status:', response.status)
      }
    } catch (error) {
      console.error('Failed to fetch events:', error)
    }
  }

  const handleLogin = () => {
    setShowLoginModal(true)
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginData(prev => ({ ...prev, error: '', isLoading: true }))

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginData.email,
          password: loginData.password
        }),
      })

      const contentType = res.headers.get('content-type') || ''
      let data: any
      if (contentType.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        console.error('Login page: expected JSON but got:', text)
        setLoginData(prev => ({ ...prev, error: 'Login failed. Server returned unexpected response.' }))
        return
      }

      if (res.ok && data.success) {
        setShowLoginModal(false)
        const role = data.user?.role || 'participant'
        if (role === 'admin') {
          router.push('/admin/dashboard')
        } else {
          router.push('/user/dashboard')
        }
      } else {
        setLoginData(prev => ({ ...prev, error: data?.error || 'Invalid email or password' }))
      }
    } catch (err) {
      setLoginData(prev => ({ ...prev, error: "Login failed. Please try again." }))
    } finally {
      setLoginData(prev => ({ ...prev, isLoading: false }))
    }
  }

  const handleGetStarted = () => {
    router.push('/register')
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Show success message
    const message = document.createElement('div')
    message.textContent = '✉️ MESSAGE SENT! ✉️'
    message.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #7FFF00; color: #000000; padding: 1.5rem 2rem; border: 5px solid #000000; z-index: 1000; font-weight: 900; letter-spacing: 2px; box-shadow: 6px 6px 0 #000000; font-size: 1.2rem;'
    document.body.appendChild(message)
    setTimeout(() => message.remove(), 3000)
    setFormData({ name: '', email: '', message: '' })
  }

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <>
      <style jsx global>{`
        body {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: 'Comic Sans MS', 'Bangers', 'Arial Black', sans-serif;
          background: #FFE600;
          color: #000000;
          height: 100%;
          overflow-x: hidden;
        }

        * {
          box-sizing: border-box;
        }

        /* Comic Book Effects */
        @keyframes shake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-2deg); }
          75% { transform: rotate(2deg); }
        }

        @keyframes pop {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }

        @keyframes slideInLeft {
          from { transform: translateX(-100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        @keyframes slideInRight {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        /* Halftone Pattern */
        .halftone {
          position: relative;
        }

        .halftone::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(circle, #000000 1px, transparent 1px);
          background-size: 8px 8px;
          opacity: 0.1;
          pointer-events: none;
        }

        /* Header Styles */
        header {
          background: #FF3366;
          padding: 1.5rem 2rem;
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 6px solid #000000;
          box-shadow: 4px 4px 0 #000000;
        }

        .header-container {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          font-size: 2.5rem;
          font-weight: 900;
          color: #FFFFFF;
          letter-spacing: 2px;
          text-transform: uppercase;
          text-shadow: 4px 4px 0 #000000;
          position: relative;
          animation: shake 3s ease-in-out infinite;
        }

        nav {
          display: flex;
          gap: 2rem;
          align-items: center;
        }

        .nav-link {
          color: #FFFFFF;
          text-decoration: none;
          font-size: 1rem;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: all 0.3s ease;
          position: relative;
          text-shadow: 2px 2px 0 #000000;
          padding: 0.5rem 1rem;
        }

        .nav-link:hover {
          transform: translateY(-3px);
          animation: shake 0.5s ease-in-out;
        }

        .login-btn {
          background: #FFFFFF;
          color: #FF3366;
          padding: 0.75rem 2rem;
          border: 4px solid #000000;
          font-size: 1rem;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 4px 4px 0 #000000;
          text-shadow: 2px 2px 0 #000000;
        }

        .login-btn:hover {
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 #000000;
        }

        .login-btn:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0 #000000;
        }

        /* Hero Section */
        .hero {
          background: #FFE600;
          color: #000000;
          padding: 0;
          position: relative;
          overflow: hidden;
          border-bottom: 6px solid #000000;
        }

        /* Comic dots background */
        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(circle, #000000 2px, transparent 2px);
          background-size: 20px 20px;
          opacity: 0.05;
        }

        .hero-content {
          max-width: 1400px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          padding: 6rem 2rem;
          position: relative;
          z-index: 1;
        }

        .hero-text {
          padding: 2rem 0;
          animation: slideInLeft 1s ease-out;
        }

        .hero h1 {
          font-size: 5rem;
          margin: 0 0 2rem 0;
          font-weight: 900;
          line-height: 0.9;
          letter-spacing: -2px;
          text-transform: uppercase;
          text-shadow: 6px 6px 0 #FF3366;
          position: relative;
        }

        .hero p {
          font-size: 1.3rem;
          margin: 0 0 3rem 0;
          line-height: 1.5;
          font-weight: 700;
          background: #FFFFFF;
          padding: 1.5rem;
          border: 4px solid #000000;
          box-shadow: 4px 4px 0 #000000;
          position: relative;
        }

        /* Speech bubble effect */
        .hero p::after {
          content: '';
          position: absolute;
          bottom: -20px;
          left: 40px;
          width: 0;
          height: 0;
          border-left: 20px solid transparent;
          border-right: 20px solid transparent;
          border-top: 20px solid #000000;
        }

        .hero p::before {
          content: '';
          position: absolute;
          bottom: -14px;
          left: 43px;
          width: 0;
          height: 0;
          border-left: 17px solid transparent;
          border-right: 17px solid transparent;
          border-top: 17px solid #FFFFFF;
          z-index: 1;
        }

        .hero-image {
          position: relative;
          width: 100%;
          height: 500px;
          animation: slideInRight 1s ease-out;
        }

        .comic-panel {
          position: absolute;
          background: #FFFFFF;
          border: 5px solid #000000;
          padding: 2rem;
          box-shadow: 6px 6px 0 #000000;
          transform-style: preserve-3d;
        }

        .comic-panel-1 {
          width: 250px;
          height: 180px;
          top: 50px;
          left: 0;
          transform: rotate(-8deg);
          z-index: 3;
          background: #00D9FF;
        }

        .comic-panel-2 {
          width: 220px;
          height: 160px;
          top: 180px;
          right: 50px;
          transform: rotate(5deg);
          z-index: 2;
          background: #FF3366;
        }

        .comic-panel-3 {
          width: 200px;
          height: 140px;
          bottom: 80px;
          left: 80px;
          transform: rotate(-3deg);
          z-index: 1;
          background: #7FFF00;
        }

        .panel-text {
          font-size: 1.5rem;
          font-weight: 900;
          text-transform: uppercase;
          text-align: center;
          color: #000000;
          text-shadow: 2px 2px 0 rgba(255, 255, 255, 0.5);
        }

        .cta-btn {
          background: #FF3366;
          color: #FFFFFF;
          padding: 1.5rem 4rem;
          border: 5px solid #000000;
          font-size: 1.3rem;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-block;
          box-shadow: 6px 6px 0 #000000;
          text-shadow: 2px 2px 0 #000000;
          position: relative;
        }

        .cta-btn:hover {
          transform: translate(-3px, -3px);
          box-shadow: 9px 9px 0 #000000;
          animation: pop 0.5s ease-in-out;
        }

        .cta-btn:active {
          transform: translate(3px, 3px);
          box-shadow: 3px 3px 0 #000000;
        }

        /* Stats Section */
        .stats {
          background: #FFFFFF;
          padding: 4rem 2rem;
          border-bottom: 6px solid #000000;
          position: relative;
        }

        .stats::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: radial-gradient(circle, #000000 1px, transparent 1px);
          background-size: 15px 15px;
          opacity: 0.03;
        }

        .stats-container {
          max-width: 1400px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2rem;
          position: relative;
          z-index: 1;
        }

        .stat-item {
          text-align: center;
          position: relative;
          padding: 2rem;
          background: #FFE600;
          border: 5px solid #000000;
          box-shadow: 6px 6px 0 #000000;
          transition: all 0.3s ease;
        }

        .stat-item:hover {
          transform: translate(-3px, -3px) rotate(-2deg);
          box-shadow: 9px 9px 0 #000000;
        }

        .stat-item:nth-child(2) {
          background: #00D9FF;
        }

        .stat-item:nth-child(3) {
          background: #FF3366;
        }

        .stat-item:nth-child(4) {
          background: #7FFF00;
        }

        .stat-number {
          font-size: 4rem;
          font-weight: 900;
          color: #000000;
          line-height: 1;
          margin-bottom: 0.5rem;
          text-shadow: 3px 3px 0 rgba(255, 255, 255, 0.5);
        }

        .stat-label {
          font-size: 1rem;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #000000;
        }

        /* Events Section */
        .events {
          padding: 6rem 2rem;
          background: #00D9FF;
          position: relative;
          border-bottom: 6px solid #000000;
        }

        .events::before {
          content: 'POW!';
          position: absolute;
          top: 10%;
          right: 5%;
          font-size: 8rem;
          font-weight: 900;
          color: rgba(255, 255, 255, 0.1);
          transform: rotate(-15deg);
          z-index: 0;
        }

        .events-container {
          max-width: 1400px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .section-title {
          font-size: 4rem;
          margin: 0 0 1rem 0;
          font-weight: 900;
          letter-spacing: -2px;
          color: #000000;
          text-transform: uppercase;
          text-shadow: 5px 5px 0 #FFFFFF;
          display: inline-block;
        }

        .section-subtitle {
          font-size: 1.3rem;
          color: #000000;
          margin-bottom: 4rem;
          font-weight: 700;
          background: #FFFFFF;
          padding: 1rem 2rem;
          border: 4px solid #000000;
          box-shadow: 4px 4px 0 #000000;
          display: inline-block;
        }

        .events-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 3rem;
        }

        .event-card {
          background: #FFFFFF;
          border: 5px solid #000000;
          padding: 0;
          transition: all 0.3s ease;
          position: relative;
          box-shadow: 8px 8px 0 #000000;
          overflow: hidden;
        }

        .event-card:hover {
          transform: translate(-4px, -4px) rotate(1deg);
          box-shadow: 12px 12px 0 #000000;
        }

        .event-image {
          width: 100%;
          height: 200px;
          background: #FFE600;
          position: relative;
          overflow: hidden;
        }

        .event-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .event-image::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), transparent);
        }

        .event-header {
          background: #FFE600;
          color: #000000;
          padding: 2rem;
          border-bottom: 5px solid #000000;
          position: relative;
        }

        .event-card:nth-child(2) .event-header {
          background: #FF3366;
        }

        .event-card:nth-child(3) .event-header {
          background: #7FFF00;
        }

        .event-date {
          font-size: 0.9rem;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 1rem;
          background: #FFFFFF;
          padding: 0.5rem 1rem;
          border: 3px solid #000000;
          display: inline-block;
          box-shadow: 3px 3px 0 #000000;
        }

        .event-card h3 {
          font-size: 2rem;
          margin: 0;
          font-weight: 900;
          letter-spacing: -1px;
          text-transform: uppercase;
          text-shadow: 3px 3px 0 rgba(255, 255, 255, 0.5);
        }

        .event-body {
          padding: 2rem;
          background: #FFFFFF;
        }

        .event-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .event-meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          font-weight: 900;
          text-transform: uppercase;
          background: #FFE600;
          padding: 0.5rem 1rem;
          border: 2px solid #000000;
          box-shadow: 2px 2px 0 #000000;
        }

        .event-meta-item:nth-child(2) {
          background: #00D9FF;
        }

        .event-meta-item:nth-child(3) {
          background: #FF3366;
        }

        .event-meta-item:nth-child(4) {
          background: #7FFF00;
        }

        .event-status {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #FF3366;
          color: #FFFFFF;
          padding: 0.5rem 1rem;
          font-size: 0.8rem;
          font-weight: 900;
          text-transform: uppercase;
          border: 2px solid #000000;
          box-shadow: 2px 2px 0 #000000;
          z-index: 2;
        }

        .event-status.upcoming {
          background: #7FFF00;
        }

        .event-status.completed {
          background: #00D9FF;
        }

        .event-status.cancelled {
          background: #FF3366;
        }

        .event-description {
          font-size: 1rem;
          color: #000000;
          line-height: 1.6;
          font-weight: 700;
        }

        /* About Section */
        .about {
          padding: 6rem 2rem;
          background: #FF3366;
          color: #000000;
          border-bottom: 6px solid #000000;
          position: relative;
          overflow: hidden;
        }

        .about::before {
          content: 'BOOM!';
          position: absolute;
          bottom: 10%;
          left: 5%;
          font-size: 10rem;
          font-weight: 900;
          color: rgba(255, 255, 255, 0.1);
          transform: rotate(15deg);
          z-index: 0;
        }

        .about-container {
          max-width: 1400px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6rem;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .about-images {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          position: relative;
        }

        .about-image {
          position: relative;
          width: 100%;
          height: 200px;
          border: 5px solid #000000;
          background: #FFFFFF;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 6px 6px 0 #000000;
        }

        .about-image:hover {
          transform: scale(1.05) rotate(-3deg);
          box-shadow: 9px 9px 0 #000000;
        }

        .about-image.large {
          grid-column: 1 / -1;
          height: 250px;
        }

        .about-image:nth-child(1) {
          background: #FFE600;
        }

        .about-image:nth-child(2) {
          background: #00D9FF;
        }

        .about-image:nth-child(3) {
          background: #7FFF00;
        }

        .image-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 1rem;
          padding: 2rem;
        }

        .image-icon-large {
          font-size: 4rem;
        }

        .image-label {
          font-size: 1.3rem;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #000000;
          text-shadow: 2px 2px 0 rgba(255, 255, 255, 0.5);
        }

        .about-text {
          padding: 2rem;
          background: #FFFFFF;
          border: 5px solid #000000;
          box-shadow: 8px 8px 0 #000000;
        }

        .about h2 {
          font-size: 3.5rem;
          margin: 0 0 2rem 0;
          font-weight: 900;
          letter-spacing: -2px;
          text-transform: uppercase;
          text-shadow: 4px 4px 0 #FFE600;
        }

        .about p {
          font-size: 1.2rem;
          line-height: 1.7;
          font-weight: 700;
          margin: 0;
          color: #000000;
        }

        /* Contact Section */
        .contact {
          padding: 6rem 2rem;
          background: #7FFF00;
          position: relative;
          border-bottom: 6px solid #000000;
        }

        .contact::before {
          content: 'ZAP!';
          position: absolute;
          top: 15%;
          left: 10%;
          font-size: 9rem;
          font-weight: 900;
          color: rgba(255, 255, 255, 0.1);
          transform: rotate(-20deg);
          z-index: 0;
        }

        .contact-container {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .contact h2 {
          font-size: 4rem;
          margin: 0 0 1rem 0;
          font-weight: 900;
          letter-spacing: -2px;
          color: #000000;
          text-align: center;
          text-transform: uppercase;
          text-shadow: 5px 5px 0 #FFFFFF;
        }

        .contact-subtitle {
          text-align: center;
          font-size: 1.3rem;
          color: #000000;
          margin-bottom: 4rem;
          font-weight: 700;
          background: #FFFFFF;
          padding: 1rem 2rem;
          border: 4px solid #000000;
          box-shadow: 4px 4px 0 #000000;
          display: inline-block;
          position: relative;
          left: 50%;
          transform: translateX(-50%);
        }

        .contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 3rem;
          margin-bottom: 5rem;
        }

        .contact-card {
          background: #FFFFFF;
          color: #000000;
          border: 5px solid #000000;
          padding: 3rem 2rem;
          text-align: center;
          transition: all 0.3s ease;
          box-shadow: 8px 8px 0 #000000;
        }

        .contact-card:hover {
          transform: translate(-4px, -4px) rotate(-2deg);
          box-shadow: 12px 12px 0 #000000;
        }

        .contact-card:nth-child(1) {
          background: #FFE600;
        }

        .contact-card:nth-child(2) {
          background: #00D9FF;
        }

        .contact-icon {
          font-size: 4rem;
          margin-bottom: 1.5rem;
        }

        .contact-label {
          font-size: 0.9rem;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 1rem;
        }

        .contact-value {
          font-size: 1.2rem;
          color: #000000;
          text-decoration: none;
          font-weight: 900;
          display: block;
          transition: all 0.3s ease;
        }

        .contact-value:hover {
          transform: scale(1.05);
        }

        .contact-form {
          max-width: 700px;
          margin: 0 auto;
          background: #FFFFFF;
          padding: 4rem;
          border: 5px solid #000000;
          box-shadow: 10px 10px 0 #000000;
        }

        .form-title {
          font-size: 2.5rem;
          font-weight: 900;
          letter-spacing: -1px;
          margin: 0 0 3rem 0;
          text-align: center;
          text-transform: uppercase;
          text-shadow: 3px 3px 0 #FFE600;
        }

        .form-group {
          margin-bottom: 2rem;
        }

        .form-label {
          display: block;
          font-size: 1rem;
          font-weight: 900;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 0.75rem;
          color: #000000;
        }

        .form-input,
        .form-textarea {
          width: 100%;
          padding: 1.25rem;
          border: 4px solid #000000;
          background: #FFFFFF;
          font-size: 1rem;
          font-family: inherit;
          transition: all 0.3s ease;
          font-weight: 700;
          box-shadow: 4px 4px 0 #000000;
        }

        .form-input:focus,
        .form-textarea:focus {
          outline: none;
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 #000000;
          background: #FFE600;
        }

        .form-textarea {
          resize: vertical;
          min-height: 150px;
        }

        .submit-btn {
          width: 100%;
          background: #FF3366;
          color: #FFFFFF;
          padding: 1.5rem;
          border: 5px solid #000000;
          font-size: 1.3rem;
          font-weight: 900;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 6px 6px 0 #000000;
          text-shadow: 2px 2px 0 #000000;
        }

        .submit-btn:hover {
          transform: translate(-3px, -3px);
          box-shadow: 9px 9px 0 #000000;
        }

        .submit-btn:active {
          transform: translate(3px, 3px);
          box-shadow: 3px 3px 0 #000000;
        }

        /* Login Modal */
        .login-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease-out;
        }

        .login-modal {
          background: #FFE600;
          border: 8px solid #000000;
          border-radius: 3xl;
          box-shadow: 12px 12px 0 #000000;
          max-width: 500px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideIn 0.3s ease-out;
          position: relative;
        }

        .login-modal-header {
          background: #FF3366;
          color: #FFFFFF;
          padding: 2rem;
          text-align: center;
          border-bottom: 6px solid #000000;
          position: relative;
        }

        .login-modal-header h2 {
          font-size: 2.5rem;
          font-weight: 900;
          margin: 0;
          text-shadow: 3px 3px 0 #000000;
        }

        .login-modal-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #FFFFFF;
          border: 4px solid #000000;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 1.5rem;
          font-weight: bold;
          transition: all 0.2s ease;
        }

        .login-modal-close:hover {
          transform: scale(1.1);
          box-shadow: 4px 4px 0 #000000;
        }

        .login-modal-body {
          padding: 2rem;
        }

        .login-form-group {
          margin-bottom: 2rem;
          position: relative;
        }

        .login-label {
          display: block;
          background: #FFFFFF;
          color: #000000;
          padding: 0.5rem 1rem;
          font-weight: 900;
          font-size: 0.9rem;
          text-transform: uppercase;
          border: 3px solid #000000;
          position: absolute;
          top: -12px;
          left: 1rem;
          z-index: 2;
        }

        .login-input {
          width: 100%;
          padding: 1.5rem 1rem;
          border: 4px solid #000000;
          background: #FFFFFF;
          font-size: 1.2rem;
          font-weight: 700;
          border-radius: 1rem;
          box-shadow: 4px 4px 0 #000000;
          transition: all 0.2s ease;
        }

        .login-input:focus {
          outline: none;
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 #000000;
          background: #FFE600;
        }

        .password-toggle {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          z-index: 3;
        }

        .login-checkbox {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
        }

        .login-checkbox label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #00D9FF;
          padding: 0.75rem 1.5rem;
          border: 3px solid #000000;
          border-radius: 2rem;
          font-weight: 900;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .login-checkbox label:hover {
          transform: translateY(-2px);
          box-shadow: 4px 4px 0 #000000;
        }

        .login-checkbox input[type="checkbox"] {
          width: 20px;
          height: 20px;
          accent-color: #000000;
        }

        .login-error {
          background: #FF3366;
          color: #FFFFFF;
          padding: 1rem;
          border: 4px solid #000000;
          border-radius: 1rem;
          text-align: center;
          font-weight: 900;
          margin-bottom: 2rem;
          box-shadow: 4px 4px 0 #000000;
        }

        .login-submit {
          width: 100%;
          background: #7FFF00;
          color: #000000;
          border: 6px solid #000000;
          padding: 1.5rem;
          font-size: 1.5rem;
          font-weight: 900;
          text-transform: uppercase;
          border-radius: 2rem;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 6px 6px 0 #000000;
          text-shadow: 2px 2px 0 rgba(255, 255, 255, 0.5);
        }

        .login-submit:hover {
          transform: translate(-3px, -3px);
          box-shadow: 9px 9px 0 #000000;
        }

        .login-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .login-register {
          text-align: center;
          margin-top: 2rem;
          padding: 1rem;
          background: #FFFFFF;
          border: 4px solid #000000;
          border-radius: 1rem;
        }

        .login-register p {
          margin: 0;
          font-weight: 700;
          color: #000000;
        }

        .login-register button {
          background: #FF3366;
          color: #FFFFFF;
          border: 3px solid #000000;
          padding: 0.5rem 1rem;
          border-radius: 1rem;
          font-weight: 900;
          text-transform: uppercase;
          cursor: pointer;
          margin-top: 0.5rem;
          transition: all 0.2s ease;
        }

        .login-register button:hover {
          transform: translateY(-2px);
          box-shadow: 4px 4px 0 #000000;
        }

        /* Footer */
        footer {
          background: #000000;
          color: #FFFFFF;
          padding: 3rem 2rem;
          text-align: center;
        }

        .footer-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        footer p {
          margin: 0;
          font-size: 1.1rem;
          letter-spacing: 1px;
          font-weight: 700;
          text-transform: uppercase;
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .hero-content {
            grid-template-columns: 1fr;
          }

          .hero-image {
            height: 400px;
          }

          .stats-container {
            grid-template-columns: repeat(2, 1fr);
          }

          .about-container {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          nav {
            display: none;
          }

          .hero h1 {
            font-size: 3rem;
          }

          .section-title {
            font-size: 2.5rem;
          }

          .events-grid {
            grid-template-columns: 1fr;
          }

          .about h2, .contact h2 {
            font-size: 2.5rem;
          }

          .stats-container {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <header>
        <div className="header-container">
          <div className="logo">
            EVENT MIS
          </div>
          <nav>
            <a href="#home" className="nav-link">Home</a>
            <a href="#events" className="nav-link">Events</a>
            <a href="#about" className="nav-link">About</a>
            <a href="#contact" className="nav-link">Contact</a>
            <button className="login-btn" onClick={handleLogin}>Login</button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero halftone" id="home">
        <div className="hero-content">
          <div className="hero-text">
            <h1>STREAMLINE YOUR EVENT MANAGEMENT!</h1>
            <p>Powerful tools for planning, tracking, and analyzing events with real-time insights and seamless collaboration</p>
            <button className="cta-btn" onClick={handleGetStarted}>GET STARTED!</button>
          </div>
          <div className="hero-image">
            <div className="comic-panel comic-panel-1">
              <div className="panel-text">PLAN!</div>
            </div>
            <div className="comic-panel comic-panel-2">
              <div className="panel-text">TRACK!</div>
            </div>
            <div className="comic-panel comic-panel-3">
              <div className="panel-text">ANALYZE!</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-number">500+</div>
            <div className="stat-label">Events Managed</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">50K+</div>
            <div className="stat-label">Attendees</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">98%</div>
            <div className="stat-label">Success Rate</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">24/7</div>
            <div className="stat-label">Support</div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="events" id="events">
        <div className="events-container">
          <h2 className="section-title">UPCOMING EVENTS</h2>
          <p className="section-subtitle">Join us at these exciting upcoming events</p>
          <div className="events-grid">
            {events.length > 0 ? (
              events.map((event, index) => (
                <div key={event.id} className="event-card">
                  {event.image && (
                    <div className="event-image">
                      <img src={event.image} alt={event.name} />
                    </div>
                  )}
                  <div className={`event-status ${event.status.toLowerCase()}`}>
                    {event.status}
                  </div>
                  <div className="event-header">
                    <div className="event-date">
                      {new Date(event.date).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                    <h3>{event.name.toUpperCase()}</h3>
                  </div>
                  <div className="event-body">
                    <div className="event-meta">
                      <div className="event-meta-item">
                        📍 {event.location}
                      </div>
                      <div className="event-meta-item">
                        🕐 {event.time}
                      </div>
                      <div className="event-meta-item">
                        👥 {event.attendees} attendees
                      </div>
                      {event.type && (
                        <div className="event-meta-item">
                          🎯 {event.type}
                        </div>
                      )}
                    </div>
                    <p className="event-description">
                      Join us for this exciting event! All information is managed through our admin dashboard and automatically reflected here.
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className="event-card">
                  <div className="event-header">
                    <div className="event-date">Coming Soon</div>
                    <h3>TECH CONFERENCE 2024</h3>
                  </div>
                  <div className="event-body">
                    <div className="event-icon">🚀</div>
                    <p className="event-description">Explore the latest innovations in technology and network with industry leaders</p>
                  </div>
                </div>
                <div className="event-card">
                  <div className="event-header">
                    <div className="event-date">Coming Soon</div>
                    <h3>PRODUCT LAUNCH</h3>
                  </div>
                  <div className="event-body">
                    <div className="event-icon">🎯</div>
                    <p className="event-description">Be the first to experience our groundbreaking new product release</p>
                  </div>
                </div>
                <div className="event-card">
                  <div className="event-header">
                    <div className="event-date">Coming Soon</div>
                    <h3>ANNUAL SUMMIT</h3>
                  </div>
                  <div className="event-body">
                    <div className="event-icon">🏆</div>
                    <p className="event-description">Connect with thought leaders and celebrate achievements together</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="about">
        <div className="about-container">
          <div className="about-images">
            <div className="about-image">
              <div className="image-content">
                <div className="image-icon-large">👥</div>
                <div className="image-label">TEAM</div>
              </div>
            </div>
            <div className="about-image">
              <div className="image-content">
                <div className="image-icon-large">📊</div>
                <div className="image-label">PLANNING</div>
              </div>
            </div>
            <div className="about-image large">
              <div className="image-content">
                <div className="image-icon-large">📈</div>
                <div className="image-label">ANALYTICS</div>
              </div>
            </div>
          </div>
          <div className="about-text">
            <h2>ABOUT EVENT MIS</h2>
            <p>We provide comprehensive event management solutions that empower organizations to plan, execute, and analyze events with precision. Our platform combines cutting-edge technology with intuitive design to deliver exceptional results.</p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact" id="contact">
        <div className="contact-container">
          <h2>GET IN TOUCH!</h2>
          <p className="contact-subtitle">Let's start a conversation about your next event</p>
          <div className="contact-grid">
            <div className="contact-card">
              <div className="contact-icon">📧</div>
              <div className="contact-label">Email Us</div>
              <a href="mailto:contact@eventmis.com" className="contact-value">contact@eventmis.com</a>
            </div>
            <div className="contact-card">
              <div className="contact-icon">📞</div>
              <div className="contact-label">Call Us</div>
              <a href="tel:+15551234567" className="contact-value">+1 (555) 123-4567</a>
            </div>
          </div>
          <form className="contact-form" onSubmit={handleFormSubmit}>
            <h3 className="form-title">SEND MESSAGE!</h3>
            <div className="form-group">
              <label htmlFor="name" className="form-label">Name</label>
              <input
                type="text"
                id="name"
                className="form-input"
                required
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                id="email"
                className="form-input"
                required
                value={formData.email}
                onChange={(e) => handleFormChange('email', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="message" className="form-label">Message</label>
              <textarea
                id="message"
                className="form-textarea"
                required
                value={formData.message}
                onChange={(e) => handleFormChange('message', e.target.value)}
              ></textarea>
            </div>
            <button type="submit" className="submit-btn">SEND!</button>
          </form>
        </div>
      </section>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="login-modal-overlay" onClick={() => setShowLoginModal(false)}>
          <div className="login-modal" onClick={(e) => e.stopPropagation()}>
            <div className="login-modal-header">
              <button
                className="login-modal-close"
                onClick={() => setShowLoginModal(false)}
              >
                ×
              </button>
              <h2>LOGIN!</h2>
            </div>

            <div className="login-modal-body">
              <form onSubmit={handleLoginSubmit}>
                <div className="login-form-group">
                  <label className="login-label">EMAIL ADDRESS!</label>
                  <input
                    type="email"
                    className="login-input"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                    disabled={loginData.isLoading}
                    required
                  />
                </div>

                <div className="login-form-group">
                  <label className="login-label">PASSWORD!</label>
                  <input
                    type={loginData.showPassword ? 'text' : 'password'}
                    className="login-input"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                    disabled={loginData.isLoading}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setLoginData(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                  >
                    {loginData.showPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                <div className="login-checkbox">
                  <label>
                    <input
                      type="checkbox"
                      checked={loginData.remember}
                      onChange={(e) => setLoginData(prev => ({ ...prev, remember: e.target.checked }))}
                    />
                    REMEMBER ME!
                  </label>
                </div>

                {loginData.error && (
                  <div className="login-error">
                    ⚠️ {loginData.error}
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={loginData.isLoading}
                >
                  {loginData.isLoading ? 'LOGGING IN...' : '🚀 SIGN IN! 🚀'}
                </button>

                <div className="login-register">
                  <p>Don't have an account?</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLoginModal(false)
                      router.push('/register')
                    }}
                  >
                    SIGN UP!
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer>
        <div className="footer-content">
          <p>© 2024 EVENT MIS. ALL RIGHTS RESERVED.</p>
        </div>
      </footer>
    </>
  )
}
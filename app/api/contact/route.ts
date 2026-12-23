import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

// Email validation function
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, company, message } = body

    // Validate email format
    if (!email || !validateEmail(email)) {
      return NextResponse.json({ error: "Invalid email address. Please provide a valid email with a proper domain (e.g., user@example.com)" }, { status: 400 })
    }

    // Validate required fields
    if (!name || !message) {
      return NextResponse.json({ error: "Name and message are required" }, { status: 400 })
    }

    // Create email content
    const emailContent = `
New Contact Message from DevMora Website

Client Details:
Name: ${name}
Email: ${email}
Company: ${company || "Not provided"}

Message:
${message}

Submitted at: ${new Date().toLocaleString()}

---
This email was sent from the DevMora website contact section.
    `

    // Read the server-side API key only when sending email.
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Email service is not configured" }, { status: 503 })
    }
    const resend = new Resend(apiKey)

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: "DevMora Website <onboarding@resend.dev>",
      to: ["fahad.prime7@gmail.com"],
      subject: "New Contact Message - DevMora Website",
      text: emailContent,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
    }

    console.log("Email sent successfully:", data)
    return NextResponse.json({ success: true, emailId: data?.id })
  } catch (error) {
    console.error("Error processing contact:", error)
    return NextResponse.json({ error: "Failed to process contact" }, { status: 500 })
  }
}

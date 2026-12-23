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
    const { name, email, purpose, formType, selectedPlan, selectedService, serviceTimeline } = body

    // Validate email format
    if (!email || !validateEmail(email)) {
      return NextResponse.json({ error: "Invalid email address. Please provide a valid email with a proper domain (e.g., user@example.com)" }, { status: 400 })
    }

    // Validate required fields
    if (!name || !purpose) {
      return NextResponse.json({ error: "Name and purpose are required" }, { status: 400 })
    }

    // Create email subject based on form type
    let subject = "New Contact Form Submission - DevMora"
    if (formType === "consultation") subject = "New Free Consultation Request - DevMora"
    if (formType === "project") subject = "New Project Inquiry - DevMora"
    if (formType === "pricing") subject = "New Pricing Plan Interest - DevMora"
    if (formType === "service") subject = `New ${selectedService} Service Inquiry - DevMora`

    // Create email content
    const emailContent = `
New Contact Form Submission from DevMora Website

Form Type: ${formType.charAt(0).toUpperCase() + formType.slice(1)}
${selectedPlan ? `Selected Plan: ${selectedPlan}` : ""}
${selectedService ? `Selected Service: ${selectedService}` : ""}
${serviceTimeline ? `Service Timeline: ${serviceTimeline}` : ""}

Client Details:
Name: ${name}
Email: ${email}

Message/Purpose:
${purpose}

Submitted at: ${new Date().toLocaleString()}

---
This email was sent from the DevMora website contact form.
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
      subject: subject,
      text: emailContent,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 })
    }

    console.log("Email sent successfully:", data)
    return NextResponse.json({ success: true, emailId: data?.id })
  } catch (error) {
    console.error("Error processing contact form:", error)
    return NextResponse.json({ error: "Failed to process form" }, { status: 500 })
  }
}

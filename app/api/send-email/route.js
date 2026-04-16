import { NextResponse } from 'next/server'

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY
const EMAIL_FROM = process.env.EMAIL_FROM || 'no-reply@gloryfitness.com'

export async function POST(request) {
  try {
    const body = await request.json()
    const { to, visitorName, reply, originalMessage, subject } = body

    if (!SENDGRID_API_KEY) {
      return NextResponse.json(
        { success: false, configured: false, message: 'SendGrid API key is not configured.' },
        { status: 200 }
      )
    }

    if (!to || !reply) {
      return NextResponse.json({ error: 'Email recipient and reply text are required.' }, { status: 400 })
    }

    const messageText = `Hi ${visitorName || 'there'},\n\n` +
      `Thank you for contacting Glory Fitness. Here is our response to your enquiry:\n\n` +
      `${reply}\n\n` +
      `Your original enquiry:\n${originalMessage || 'N/A'}\n\n` +
      `Best regards,\nGlory Fitness Team`

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: to }],
            subject: subject || 'Reply from Glory Fitness',
          },
        ],
        from: {
          email: EMAIL_FROM,
          name: 'Glory Fitness',
        },
        content: [
          {
            type: 'text/plain',
            value: messageText,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      console.error('SendGrid error:', errorBody)
      return NextResponse.json({ error: 'Unable to send email via SendGrid.' }, { status: response.status })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Email send failed:', error)
    return NextResponse.json({ error: error.message || 'Unable to send email.' }, { status: 500 })
  }
}

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const fields = body as Record<string, unknown>;
  if (typeof fields.name !== "string" || typeof fields.email !== "string" || typeof fields.message !== "string") {
    return NextResponse.json({ error: "Please complete all fields." }, { status: 400 });
  }
  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 5000) {
    return NextResponse.json({ error: "Please enter a valid name, email and message." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact email is not configured: RESEND_API_KEY is missing.");
    return NextResponse.json({ error: "Unable to send your message. Please try again later." }, { status: 503 });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "UYE <onboarding@resend.dev>",
        to: ["basmakuhail2003@gmail.com"],
        reply_to: email,
        subject: "New message from the UYE website",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });
    if (!response.ok) {
      console.error("Resend rejected contact email:", response.status);
      return NextResponse.json({ error: "Unable to send your message. Please try again later." }, { status: 502 });
    }
    return NextResponse.json({ success: true });
  } catch {
    console.error("Unable to reach Resend for contact email.");
    return NextResponse.json({ error: "Unable to send your message. Please try again later." }, { status: 502 });
  }
}

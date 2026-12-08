"use client";

import { ArrowRightIcon } from "@/components/ui/icons";
import { useHomeLanguage } from "@/context/home-language-context";
import { useState, type FormEvent } from "react";

import { SectionEyebrow } from "./section-eyebrow";

export function openContactDialog() {
  const dialog = document.getElementById("contact-dialog");
  if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
}

export function ContactSection() {
  const { content: homeContent, isArabic } = useHomeLanguage();
  const { contact } = homeContent;
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), message: data.get("message") }),
      });
      if (!response.ok) throw new Error("Unable to send");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="scroll-mt-8 border-t border-line bg-[#f8faff] py-20 sm:py-28" id="contact">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <SectionEyebrow>{contact.eyebrow}</SectionEyebrow>
          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.055em] text-ink sm:text-5xl">{contact.title}</h2>
          <p className="mt-5 text-base leading-7 text-ink/60 sm:text-lg sm:leading-8">{contact.description}</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {contact.channels.map((channel) => (
            <a
              className="group rounded-[1.6rem] border border-line bg-white p-6 shadow-[0_10px_26px_rgba(1,14,54,0.035)] transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_18px_38px_rgba(1,14,54,0.08)] sm:p-7"
              href={channel.href}
              key={channel.label}
              onClick={channel.icon === "email" ? (event) => { event.preventDefault(); openContactDialog(); } : undefined}
              rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
              target={channel.href.startsWith("http") ? "_blank" : undefined}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/[0.08] text-brand">
                {channel.icon === "whatsapp" ? <WhatsAppIcon /> : channel.icon === "instagram" ? <InstagramIcon /> : <MailIcon />}
              </span>
              <h3 className="mt-7 text-2xl font-semibold tracking-[-0.04em] text-ink">{channel.label}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">{channel.description}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-ink transition-colors group-hover:text-brand">
                {channel.action}
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </a>
          ))}
        </div>

        <dialog aria-labelledby="contact-dialog-title" className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-[1.6rem] border border-line bg-white p-6 text-ink shadow-2xl backdrop:bg-ink/50 sm:p-8" id="contact-dialog">
        <form id="contact-form" onSubmit={sendMessage}>
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-2xl font-semibold tracking-[-0.04em] text-ink" id="contact-dialog-title">{isArabic ? "أرسل لنا رسالة" : "Send us a message"}</h3>
            <button aria-label={isArabic ? "إغلاق" : "Close"} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink" onClick={() => (document.getElementById("contact-dialog") as HTMLDialogElement | null)?.close()} type="button">&times;</button>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              {isArabic ? "الاسم" : "Name"}
              <input autoComplete="name" className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-brand" maxLength={100} name="name" required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              {isArabic ? "البريد الإلكتروني" : "Email"}
              <input autoComplete="email" className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-brand" maxLength={254} name="email" required type="email" />
            </label>
          </div>
          <label className="mt-5 grid gap-2 text-sm font-semibold text-ink">
            {isArabic ? "الرسالة" : "Message"}
            <textarea className="min-h-36 rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-brand" maxLength={5000} name="message" required rows={5} />
          </label>
          <button className="mt-5 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60" disabled={status === "sending"} type="submit">
            {status === "sending" ? (isArabic ? "جارٍ الإرسال..." : "Sending...") : (isArabic ? "إرسال الرسالة" : "Send message")}
          </button>
          <p aria-live="polite" className="mt-3 text-sm text-ink/70" role="status">
            {status === "success" ? (isArabic ? "تم إرسال رسالتك. شكراً لتواصلك معنا!" : "Your message has been sent. Thank you for reaching out!") : status === "error" ? (isArabic ? "تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى." : "Unable to send your message. Please try again.") : ""}
          </p>
        </form>
        </dialog>
      </div>
    </section>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <rect height="17" rx="4.5" stroke="currentColor" strokeWidth="1.8" width="17" x="3.5" y="3.5" />
      <circle cx="12" cy="12" r="3.7" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.8" fill="currentColor" r="1" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path d="M19.3 4.7A9.8 9.8 0 0 0 3.6 16.4L2.5 21.5l5.2-1.1a9.8 9.8 0 0 0 11.6-15.7Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M8.5 7.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .6l-.5.7c-.1.2-.1.3 0 .5.5.9 1.4 1.8 2.4 2.3.2.1.3.1.5 0l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5v.5c0 .3-.1.5-.4.7-.5.3-1.2.4-1.8.2-1.3-.4-2.7-1.4-4-2.6-1.1-1.1-2.1-2.5-2.5-3.8-.2-.7-.1-1.3.1-1.8Z" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.7" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <rect height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" width="18" x="3" y="4.5" />
      <path d="m4 6 8 6.2L20 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

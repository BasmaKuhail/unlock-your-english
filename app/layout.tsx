import type { Metadata, Viewport } from "next";

import { LearnerSessionGuard } from "@/components/auth/learner-session-guard";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";

import "./globals.css";

export const metadata: Metadata = {
  title: "Unlock Your English | UYE",
  description:
    "A free, level-based English programme combining self-learning, interactive activities, and ongoing support.",
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    title: "UYE",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#3d72fb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LearnerSessionGuard />
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Caveat, DM_Sans, Geist_Mono } from "next/font/google";
import MotionProvider from "@/components/motion/MotionProvider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const caveat = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Authin | AI Interview Prep, Resume Roast & ATS Tailor",
    template: "%s | Authin",
  },
  description:
    "Practice 5-stage AI mock interviews with live speech & proctoring telemetry, get instant deterministic ATS resume diagnostics, brutal roasts, JD-tailored resumes, and an application Kanban tracker.",
  openGraph: {
    title: "Authin | AI Interview Prep, Resume Roast & ATS Tailor",
    description:
      "One app for your next offer — 5-stage mock interviews, ATS keyword diagnostics, brutal resume roasts, and job tracking.",
    type: "website",
    url: siteUrl,
    siteName: "Authin",
  },
  twitter: {
    card: "summary_large_image",
    title: "Authin | AI Interview Prep, Resume Roast & ATS Tailor",
    description:
      "5-stage mock interviews, deterministic ATS diagnostics, brutal resume roasts, and job application tracking.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${caveat.variable} ${geistMono.variable} antialiased`}
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

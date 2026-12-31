import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
      "Dominate your next tech interview with 5-stage mock interviews, ATS keyword diagnostics, brutal resume roasts, and job tracking.",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

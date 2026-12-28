import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import SmoothScrollProvider from "@/components/common/SmoothScrollProvider";
import AppToaster from "@/components/common/AppToaster";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "D5 Connect | Healthcare Careers & Recruitment",
    template: "%s | D5 Connect",
  },
  description:
    "Discover healthcare jobs, connect with verified employers, and grow your professional network with D5 Connect.",
  keywords: [
    "Healthcare Jobs",
    "Doctor Jobs",
    "Nursing Jobs",
    "Hospital Recruitment",
    "Healthcare Recruitment",
    "D5 Connect",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${manrope.variable} font-sans antialiased`}
      >
        <AuthProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
          <AppToaster />
        </AuthProvider>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://makanedu.com";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "منصة مكان التعليمية",
    template: "%s | منصة مكان التعليمية",
  },
  description:
    "منصة مكان التعليمية — دليل المدرسين المعتمدين، متابعة أولياء الأمور، وأدوات التدريس الحديثة في مصر والخليج.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: APP_URL,
    siteName: "منصة مكان التعليمية",
    title: "منصة مكان التعليمية",
    description:
      "دليل المدرسين المعتمدين، متابعة أولياء الأمور، وأدوات التدريس الحديثة في مكان واحد.",
    images: [
      {
        url: "/images/makan-logo.png",
        width: 512,
        height: 512,
        alt: "منصة مكان التعليمية",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "منصة مكان التعليمية",
    description:
      "دليل المدرسين المعتمدين، متابعة أولياء الأمور، وأدوات التدريس الحديثة في مكان واحد.",
    images: ["/images/makan-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-text font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

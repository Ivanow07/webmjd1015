import type { Metadata } from "next";
import { Source_Sans_3, Playfair_Display, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Общински младежки съвет",
    template: "%s | Общински младежки съвет",
  },
  description: "Официален сайт на Общинския младежки съвет - списания, статии и новини за младежи",
  keywords: ["младежки съвет", "списания", "статии", "младежи", "образование"],
  authors: [{ name: "Общински младежки съвет" }],
  openGraph: {
    type: "website",
    locale: "bg_BG",
    siteName: "Общински младежки съвет",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bg" suppressHydrationWarning>
      <body
        className={`${sourceSans.variable} ${playfair.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}

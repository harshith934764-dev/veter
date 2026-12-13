import type { Metadata } from "next";
import "./globals.css";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://theveter.in"),
  title: {
    default: "VETER AI — Chat, code and create",
    template: "%s | VETER",
  },
  description:
    "Chat with VETER AI, build apps, write code and create images. Explore VETER games, social, language and more.",
  applicationName: "VETER",
  openGraph: {
    title: "VETER AI — Chat, code and create",
    description: "Ask VETER AI a question, write code or create an image.",
    url: "https://theveter.in",
    siteName: "VETER",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VETER AI — Chat, code and create",
    description: "Ask VETER AI a question, write code or create an image.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="icon" href="/fold.svg"/><link rel="stylesheet" href="/directory.css"/><script dangerouslySetInnerHTML={{__html:'try{document.documentElement.dataset.theme=localStorage.getItem("veter-theme")||"dark"}catch{}'}} /></head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <Script src="/directory.js" />
      </body>
    </html>
  );
}

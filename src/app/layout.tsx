import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { MotionProvider } from "@/components/motion";
import { event, track } from "@/content/event";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
// Poster display face: heavy, slightly wide grotesk used only for the hero title.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const title = `${event.name} ${event.year}`;
const description = `${track.title}. A two-day hackathon with Arc at the UAL Creative Computing Institute, ${event.dates.label}.`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: `%s | ${title}` },
  description,
  openGraph: { title, description, images: [{ url: "/poster.png", width: 800, height: 800 }], type: "website" },
  twitter: { card: "summary_large_image", title, description, images: ["/poster.png"] },
};

export const viewport: Viewport = { themeColor: "#0a0a0b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${geist.variable} ${geistMono.variable} ${archivo.variable}`}>
      <body className="min-h-dvh overflow-x-clip">
        {/* Reveal animations start hidden; without JavaScript, show everything. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

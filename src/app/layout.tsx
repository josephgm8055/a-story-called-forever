import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Italiana,
  Noto_Serif_Malayalam,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { BackgroundMusicButton } from "@/components/audio/BackgroundMusicButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { InvitationExperienceProvider } from "@/components/providers/InvitationExperienceProvider";
import { getPublicEnv } from "@/config/env";
import { weddingConfig } from "@/config/wedding.placeholders";
import "./globals.css";

const italiana = Italiana({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-italiana",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoMalayalam = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "500"],
  variable: "--font-noto-malayalam",
  display: "swap",
});

const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Christymol James & Joseph George | Betrothal & Wedding Invitation",
    template: `%s | ${weddingConfig.brandTitle}`,
  },
  description:
    "You are warmly invited to celebrate the Betrothal (16 January 2027) and Holy Matrimony (23 January 2027) of Christymol James & Joseph George.",
  openGraph: {
    title: "Christymol James & Joseph George | Betrothal & Wedding Invitation",
    description:
      "Christymol James & Joseph George invite you to celebrate their betrothal on 16 January 2027 at St. Mary's Mount Church and holy matrimony on 23 January 2027 at St. Thomas Mount Church.",
    type: "website",
    siteName: "A Story Called Forever",
    images: [
      {
        url: "/og/both-bride.jpg",
        width: 1200,
        height: 630,
        alt: "Christymol James & Joseph George — Betrothal & Wedding Invitation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Christymol James & Joseph George | Betrothal & Wedding Invitation",
    description:
      "Christymol James & Joseph George invite you to celebrate their betrothal (16 January 2027) and wedding (23 January 2027).",
    images: ["/og/both-bride.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#dfe8ef",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${italiana.variable} ${cormorant.variable} ${jakarta.variable} ${notoMalayalam.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-pearl-backdrop font-sans text-obsidian">
        <InvitationExperienceProvider>
          <SkipLink />
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <BackgroundMusicButton />
        </InvitationExperienceProvider>
      </body>
    </html>
  );
}

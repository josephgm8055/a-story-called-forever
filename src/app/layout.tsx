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
      "Join us in prayer and joy for the Betrothal at St. Mary's Mount Church, Mannar and Holy Matrimony at St. Thomas Mount Church, Nambiyakulam.",
    type: "website",
    images: [{ url: "/images/couple-hero-portrait.jpg", width: 800, height: 1200 }],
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

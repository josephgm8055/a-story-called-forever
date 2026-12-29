import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Serif_Malayalam, Plus_Jakarta_Sans } from "next/font/google";
import { BackgroundMusicButton } from "@/components/audio/BackgroundMusicButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { InvitationExperienceProvider } from "@/components/providers/InvitationExperienceProvider";
import { getPublicEnv } from "@/config/env";
import { weddingConfig } from "@/config/wedding.placeholders";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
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
    default: `${weddingConfig.brandTitle} — ${weddingConfig.traditionLabel}`,
    template: `%s | ${weddingConfig.brandTitle}`,
  },
  description:
    "A cinematic, editorial digital wedding invitation crafted for a Kerala Syro-Malabar Catholic Christian wedding.",
  openGraph: {
    title: weddingConfig.brandTitle,
    description:
      "A cinematic, editorial digital wedding invitation crafted for a Kerala Syro-Malabar Catholic Christian wedding.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#181916",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${notoMalayalam.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-ivory font-sans text-obsidian">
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

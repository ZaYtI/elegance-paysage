import type { Metadata } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"
import { RevealOnScroll } from "@/components/layout/reveal-on-scroll";
import { SkipIntroOffHome } from "@/components/layout/skip-intro-off-home";
import { LocalBusinessJsonLd } from "@/components/local-business-jsonld";
import { isPreviewDeployment } from "@/lib/environment";
import { siteInfo } from "@/lib/site-data";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const title = "Élégance Paysage — Robillard & Prévost | Aménagement paysager, élagage & abattage";
const description =
  "Création et aménagement paysager (portails, clôtures), élagage, abattage et taille de haies pour particuliers et professionnels dans un rayon de 80 km autour de Ruitz. Devis gratuit.";
const ogImage = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Chantier d'aménagement paysager réalisé par Élégance Paysage",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteInfo.url),
  alternates: { canonical: "/" },
  title,
  description,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/",
    siteName: siteInfo.name,
    title,
    description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage.url],
  },
  robots: isPreviewDeployment() ? { index: false, follow: false } : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${dmSans.variable} ${manrope.variable} antialiased`}
    >
      <body>
        <LocalBusinessJsonLd />
        <RevealOnScroll />
        <SkipIntroOffHome />
        {children}
        <Analytics />
      </body>
    </html>
  );
}

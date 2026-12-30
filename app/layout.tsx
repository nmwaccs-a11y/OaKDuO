import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Sora } from "next/font/google";
import { Footer } from "@/components/Footer";
import { MotionProvider } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { Pointer } from "@/components/Pointer";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name}: custom software, ERP, websites and games`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, title: site.tagline, description: site.description, url: "/", locale: "en" },
  twitter: { card: "summary_large_image", title: site.tagline, description: site.description },
};

export const viewport: Viewport = { themeColor: "#0e2a22", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    alternateName: site.shortName,
    url: siteUrl,
    logo: `${siteUrl}/icon-512.png`,
    description: site.description,
    ...(site.email && { email: site.email }),
    ...(site.phone && { telephone: site.phone }),
    ...(site.social.length && { sameAs: site.social.map((s) => s.href) }),
  };
  return (
    <html lang="en" className={`${sora.variable} ${instrument.variable}`}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <MotionProvider>
          <Nav />
          <main id="main" tabIndex={-1} style={{ outline: "none" }}>
            {children}
          </main>
          <Footer />
          <Pointer />
        </MotionProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}

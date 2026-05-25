import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import InteractiveDots from "@/components/InteractiveDots";

export const viewport: Viewport = {
  themeColor: "#0a1118",
  width: "device-width",
  initialScale: 1,
};

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-figtree",
  display: "swap",
});

const SITE_URL = "https://orka.run";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Orka Run — Built for your finish line",
    template: "%s | Orka Run",
  },
  description:
    "Find your race. Check if it is realistic. Get a training plan that adapts as you do. Explore top marathons across India, US, UK, AUS and NZ.",
  openGraph: {
    type: "website",
    siteName: "Orka Run",
    url: SITE_URL,
    title: "Orka Run — Built for your finish line",
    description:
      "Find your race. Check if it is realistic. Get a plan that adapts as you do.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Orka Run — Built for your finish line",
    description:
      "Find your race. Check if it is realistic. Get a plan that adapts as you do.",
  },
  robots: { index: true, follow: true },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Orka Run",
  url: SITE_URL,
  logo: `${SITE_URL}/og/logo.png`,
};


const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Orka Run",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/races?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (

    <html lang="en" className={figtree.variable}>
      <body className="antialiased">
        <div className="bg-layer" />
        <InteractiveDots />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </body>
    </html>
  );
}

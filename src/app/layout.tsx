import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Viga } from "next/font/google";
import SmoothMotion from "./components/SmoothMotion";
import { ConsultationModalProvider } from "./components/ConsultationModalProvider";
import GlobalConsultationModal from "./components/GlobalConsultationModal";
import ContextMenuGuard from "./components/ContextMenuGuard";
import { siteUrl } from "@/lib/site-url";
import { BUSINESS_INFO } from "@/app/data/business";
import "./globals.css";

const viga = Viga({
  variable: "--font-viga",
  subsets: ["latin"],
  weight: "400",
});

const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Best Interior Design Solutions in Coimbatore | Orchid",
    template: "%s | Orchid Interiors",
  },
  description:
    "Discover premium interior design solutions in Coimbatore with Orchid Modular Interiors. Customised kitchens, wardrobes and complete home interior solutions.",
  keywords: [
    "Interior design solutions Coimbatore",
    "best interior design solutions",
    "modular interiors",
    "home interior solutions",
    "premium interiors",
    "customised interiors",
    "turnkey interior solutions",
  ],
  alternates: { canonical: siteUrl },
  icons: {
    icon: "/images/orchid-favicon.png",
    apple: "/images/orchid-favicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Orchid Interiors",
    title: "Best Interior Design Solutions in Coimbatore | Orchid",
    description:
      "Discover premium interior design solutions in Coimbatore with Orchid Modular Interiors. Customised kitchens, wardrobes and complete home interior solutions.",
    images: [
      { url: "/images/hero-1.webp", alt: "Orchid Interiors interior design" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Best Interior Design Solutions in Coimbatore | Orchid",
    description:
      "Discover premium interior design solutions in Coimbatore with Orchid Modular Interiors. Customised kitchens, wardrobes and complete home interior solutions.",
    images: ["/images/hero-1.webp"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": ["Organization", "HomeAndConstructionBusiness"],
    "@id": `${siteUrl}/#business`,
    name: BUSINESS_INFO.companyName,
    url: siteUrl,
    logo: `${siteUrl}/images/logo.png`,
    image: `${siteUrl}/images/hero-1.webp`,
    description:
      "Interior design studio in Tiruppur offering residential, commercial, modular kitchen and turnkey interior services.",
    email: BUSINESS_INFO.emailAddress,
    telephone: BUSINESS_INFO.phoneNumber,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "48PF+GG9, Avinashi Main Rd, Periyar Colony, Gandhinagar, Velampalayam",
      addressLocality: "Tiruppur",
      addressRegion: "Tamil Nadu",
      postalCode: "641603",
      addressCountry: "IN",
    },
    areaServed: BUSINESS_INFO.serviceAreas,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: BUSINESS_INFO.phoneNumber,
      email: BUSINESS_INFO.emailAddress,
    },
    sameAs: [
      "https://www.instagram.com/orchid.modular.interiors/",
      "https://www.pinterest.com/orchidmodular/",
      "https://www.linkedin.com/company/orchid-modular-interiors",
      "https://www.youtube.com/@orchid_interiors",
    ],
  };

  return (
    <html
      lang="en"
      className={`${viga.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || []; window.gtag = function(){window.dataLayer.push(arguments);}; window.gtag('js', new Date()); window.gtag('config', '${gaId}', { anonymize_ip: true });`,
              }}
            />
          </>
        ) : null}
        <ConsultationModalProvider>
          {children}
          <ContextMenuGuard />
          <SmoothMotion />
          <GlobalConsultationModal />
        </ConsultationModalProvider>
      </body>
    </html>
  );
}

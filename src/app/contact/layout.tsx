import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Contact Us for Interior Design Solutions | Orchid Interiors",
  },
  description:
    "Connect with Orchid Modular Interiors in Coimbatore for customised home and commercial interior solutions. Request your personalised estimate.",
  keywords: [
    "Interior solutions Coimbatore",
    "interior design consultation",
    "modular interior company",
    "interior quotation",
    "customised interior solutions",
  ],
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    title: "Contact Us for Interior Design Solutions | Orchid Interiors",
    description:
      "Connect with Orchid Modular Interiors in Coimbatore for customised home and commercial interior solutions. Request your personalised estimate.",
    url: "/contact",
    images: [{ url: "/images/hero.webp", alt: "Interior by Orchid Interiors" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us for Interior Design Solutions | Orchid Interiors",
    description:
      "Connect with Orchid Modular Interiors in Coimbatore for customised home and commercial interior solutions. Request your personalised estimate.",
    images: ["/images/hero.webp"],
  },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

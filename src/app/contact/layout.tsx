import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Interior Designers in Tiruppur",
  description:
    "Talk with Orchid Interiors about your home, modular kitchen or commercial project. Contact our Tiruppur studio to request a design consultation.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    title: "Contact Interior Designers in Tiruppur",
    description:
      "Discuss your home, modular kitchen or commercial interior project with Orchid Interiors and request a consultation.",
    url: "/contact",
    images: [{ url: "/images/hero.webp", alt: "Interior by Orchid Interiors" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Interior Designers in Tiruppur",
    description:
      "Discuss your home, modular kitchen or commercial interior project with Orchid Interiors and request a consultation.",
    images: ["/images/hero.webp"],
  },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

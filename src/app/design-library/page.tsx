import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import DesignLibrary from "../components/DesignLibrary";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import { getDesignLibrary } from "@/lib/content";

export const metadata: Metadata = {
  title: {
    absolute: "Interior Design Ideas & Inspiration | Orchid Interiors",
  },
  description:
    "Explore our design library featuring modern modular kitchens, wardrobes, bedrooms, living rooms and commercial interior design inspiration.",
  keywords: [
    "Interior design ideas",
    "interior design gallery",
    "home interior inspiration",
    "modular kitchen designs",
    "wardrobe designs",
    "modern interior designs",
    "modern interior designs",
    "commercial interior design inspiration",
  ],
  alternates: { canonical: "/design-library" },
  openGraph: {
    type: "website",
    title: "Interior Design Ideas & Inspiration | Orchid Interiors",
    description:
      "Explore our design library featuring modern modular kitchens, wardrobes, bedrooms, living rooms and commercial interior design inspiration.",
    url: "/design-library",
    images: [
      { url: "/images/hero-1.webp", alt: "Orchid Interiors design gallery" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design Ideas & Inspiration | Orchid Interiors",
    description:
      "Explore our design library featuring modern modular kitchens, wardrobes, bedrooms, living rooms and commercial interior design inspiration.",
    images: ["/images/hero-1.webp"],
  },
};

export const dynamic = "force-dynamic";

export default async function DesignLibraryPage() {
  const categories = await getDesignLibrary();
  return (
    <>
      <Navbar />
      <PageHeader
        image="/images/hero-1.webp"
        imageAlt="Completed Orchid Interiors 3D design"
      />
      <DesignLibrary categories={categories} />
      <Footer />
    </>
  );
}

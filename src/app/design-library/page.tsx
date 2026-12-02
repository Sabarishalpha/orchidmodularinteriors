import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import DesignLibrary from "../components/DesignLibrary";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import { getDesignLibrary } from "@/lib/content";

export const metadata: Metadata = {
  title: "Interior Design Ideas & Room Gallery",
  description:
    "Browse completed kitchen, bedroom, living room, dining, pooja, office and study interior designs for ideas, layouts and finishes.",
  alternates: { canonical: "/design-library" },
  openGraph: {
    type: "website",
    title: "Interior Design Ideas & Room Gallery",
    description:
      "Browse completed kitchen, bedroom, living room and other room interiors by Orchid Interiors for design inspiration.",
    url: "/design-library",
    images: [
      { url: "/images/hero-1.webp", alt: "Orchid Interiors design gallery" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design Ideas & Room Gallery",
    description:
      "Browse completed kitchen, bedroom, living room and other room interiors by Orchid Interiors for design inspiration.",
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

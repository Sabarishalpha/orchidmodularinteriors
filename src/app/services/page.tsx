import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import Services from "../components/Services";
import Footer from "../components/Footer";
import PageHeader from "../components/PageHeader";
import {
  buildServiceCatalog,
  getDesignLibrary,
  getProjects,
  getServices,
} from "@/lib/content";

export const metadata: Metadata = {
  title: {
    absolute: "Complete Interior Design Solutions | Orchid Interiors",
  },
  description:
    "Explore customised interior solutions for modular kitchens, wardrobes, bedrooms, living rooms, offices and hospitality spaces.",
  keywords: [
    "Interior design solutions",
    "modular interior solutions",
    "residential interiors",
    "commercial interiors",
    "turnkey interiors",
    "customised furniture",
  ],
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    title: "Complete Interior Design Solutions | Orchid Interiors",
    description:
      "Explore customised interior solutions for modular kitchens, wardrobes, bedrooms, living rooms, offices and hospitality spaces.",
    url: "/services",
    images: [
      { url: "/images/services.webp", alt: "Orchid Interiors design services" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Complete Interior Design Solutions | Orchid Interiors",
    description:
      "Explore customised interior solutions for modular kitchens, wardrobes, bedrooms, living rooms, offices and hospitality spaces.",
    images: ["/images/services.webp"],
  },
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [designCategories, existingServices, projects] = await Promise.all([
    getDesignLibrary(),
    getServices(),
    getProjects(),
  ]);
  const services = buildServiceCatalog(
    designCategories,
    existingServices,
    projects,
  );

  return (
    <>
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Orchid Interiors"
          image="/images/services.webp"
          imageAlt="Interior design by Orchid Interiors"
          title="Interior Design Services"
          description="Explore modular kitchens, wardrobes, bedrooms and turnkey interiors for homes and businesses."
        />
        <div className="pt-8 sm:pt-10">
          <Services layout="grid" showHeading={false} services={services} />
        </div>
      </main>
      <Footer />
    </>
  );
}

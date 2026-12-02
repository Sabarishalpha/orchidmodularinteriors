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
  title: "Interior Design Services in Tiruppur",
  description:
    "Explore modular kitchens, wardrobes, bedroom and living room design, and turnkey home and commercial interiors from Orchid Interiors in Tiruppur.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: "website",
    title: "Interior Design Services in Tiruppur",
    description:
      "Explore modular kitchens, wardrobes and turnkey home and commercial interiors from Orchid Interiors in Tiruppur.",
    url: "/services",
    images: [
      { url: "/images/services.webp", alt: "Orchid Interiors design services" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Design Services in Tiruppur",
    description:
      "Explore modular kitchens, wardrobes and turnkey home and commercial interiors from Orchid Interiors in Tiruppur.",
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

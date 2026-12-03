import type { Metadata } from "next";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Projects from "./components/Projects";
import Footer from "./components/Footer";
import VideoShowcase from "./components/VideoShowcase";
import InteriorReels from "./components/InteriorReels";
import BrandPartners from "./components/BrandPartners";
import {
  buildServiceCatalog,
  getDesignLibrary,
  getProjects,
  getServices,
} from "@/lib/content";
import { getYouTubeChannelContent } from "@/lib/youtube-channel";

export const metadata: Metadata = {
  title: "Interior Designers in Tiruppur & Coimbatore",
  description:
    "Plan your home or business with Orchid Interiors. Explore modular kitchens, wardrobes and turnkey interiors in Tiruppur, Coimbatore and nearby areas.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Interior Designers in Tiruppur & Coimbatore",
    description:
      "Explore modular kitchens, wardrobes and turnkey home and commercial interiors by Orchid Interiors.",
    url: "/",
    images: [
      { url: "/images/hero-1.webp", alt: "Interior design by Orchid Interiors" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interior Designers in Tiruppur & Coimbatore",
    description:
      "Explore modular kitchens, wardrobes and turnkey home and commercial interiors by Orchid Interiors.",
    images: ["/images/hero-1.webp"],
  },
};

export const dynamic = "force-dynamic";

export default async function Home() {
  const [projectItems, serviceItems, designCategories, youtubeContent] =
    await Promise.all([
      getProjects(),
      getServices(),
      getDesignLibrary(),
      getYouTubeChannelContent(),
    ]);
  const services = buildServiceCatalog(
    designCategories,
    serviceItems,
    projectItems,
  );
  const projects = projectItems.map((project) => ({
    ...project,
    category: project.category as
      | "Residential"
      | "Commercial"
      | "Hospitality"
      | "Institute"
      | "Luxury",
  }));
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <About />
        <Services services={services} />
        <BrandPartners />
        <VideoShowcase video={youtubeContent.videos[0]} />
        <InteriorReels reels={youtubeContent.shorts} />
        <Projects projectLimit={2} projects={projects} />
      </main>

      <Footer />
    </>
  );
}

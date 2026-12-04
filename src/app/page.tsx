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
  title: {
    absolute: "Best Interior Design Solutions in Coimbatore | Orchid",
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
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Best Interior Design Solutions in Coimbatore | Orchid",
    description:
      "Discover premium interior design solutions in Coimbatore with Orchid Modular Interiors. Customised kitchens, wardrobes and complete home interior solutions.",
    url: "/",
    images: [
      { url: "/images/hero-1.webp", alt: "Interior design by Orchid Interiors" },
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

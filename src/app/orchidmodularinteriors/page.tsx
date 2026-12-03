import type { Metadata } from "next";
import Footer from "../components/Footer";
import LandingPage from "../components/LandingPage";
import { getYouTubeChannelContent } from "@/lib/youtube-channel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modular Kitchens & Turnkey Interiors",
  description:
    "Discover modular kitchen, wardrobe and complete home interior solutions from Orchid Modular Interiors in Tiruppur. Request a design consultation.",
  alternates: { canonical: "/orchidmodularinteriors" },
  openGraph: {
    type: "website",
    title: "Modular Kitchens & Turnkey Interiors",
    description:
      "Explore modular kitchens, wardrobes and complete home interiors by Orchid Modular Interiors.",
    url: "/orchidmodularinteriors",
    images: [
      {
        url: "/images/hero-1.webp",
        alt: "Luxury interior designed by Orchid Interiors",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Modular Kitchens & Turnkey Interiors",
    description:
      "Explore modular kitchens, wardrobes and complete home interiors by Orchid Modular Interiors.",
    images: ["/images/hero-1.webp"],
  },
};

export default async function OrchidModularInteriorsPage() {
  const { shorts: reels } = await getYouTubeChannelContent();

  return (
    <>
      <LandingPage reels={reels} />
      <Footer />
    </>
  );
}

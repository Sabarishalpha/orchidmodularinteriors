import type { Metadata } from "next";
import Footer from "../components/Footer";
import LandingPage from "../components/LandingPage";
import { getYouTubeChannelContent } from "@/lib/youtube-channel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Premium Home Interior Solutions in Coimbatore | Orchid",
  },
  description:
    "Upgrade your home with customised modular kitchens, wardrobes and complete interior solutions. Get your personalised estimate today.",
  keywords: [
    "Home interior solutions Coimbatore",
    "premium home interiors",
    "luxury modular interiors",
    "complete home interiors",
    "customised interior solutions",
  ],
  alternates: { canonical: "/orchidmodularinteriors" },
  openGraph: {
    type: "website",
    title: "Premium Home Interior Solutions in Coimbatore | Orchid",
    description:
      "Upgrade your home with customised modular kitchens, wardrobes and complete interior solutions. Get your personalised estimate today.",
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
    title: "Premium Home Interior Solutions in Coimbatore | Orchid",
    description:
      "Upgrade your home with customised modular kitchens, wardrobes and complete interior solutions. Get your personalised estimate today.",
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

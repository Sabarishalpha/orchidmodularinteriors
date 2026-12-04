import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ImageGallery from "../../components/ImageGallery";
import PageHeader from "../../components/PageHeader";
import { getDesignLibrary } from "@/lib/content";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = (await getDesignLibrary()).find(
    (item) => item.slug === slug,
  );

  if (!category) return {};

  const categoryMetadata: Record<
    string,
    { title: string; description: string; keywords: string[] }
  > = {
    kitchen: {
      title: "Modular Kitchen Design Solutions in Coimbatore | Orchid",
      description: "Explore premium modular kitchen solutions with customised cabinets, modern layouts, elegant finishes and intelligent storage.",
      keywords: ["Modular kitchen Coimbatore", "modular kitchen design", "kitchen design solutions", "luxury modular kitchen", "L-shaped kitchen", "U-shaped kitchen", "island kitchen", "parallel kitchen", "kitchen cabinets"],
    },
    "bed-room": {
      title: "Modern Bedroom Interior Solutions | Orchid Interiors",
      description: "Transform your bedroom with customised furniture, premium finishes, elegant wardrobes and functional interior solutions.",
      keywords: ["Bedroom interior design", "bedroom interior solutions", "luxury bedroom interiors", "master bedroom design", "customised bedroom furniture"],
    },
    "living-room": {
      title: "Living Room Interior Design Solutions | Orchid Interiors",
      description: "Create beautiful living spaces with contemporary furniture, customised TV units, elegant finishes and practical storage solutions.",
      keywords: ["Living room interior design", "living room solutions", "modern living room", "luxury living interiors", "TV unit design", "hall interior design"],
    },
    "dining-room": {
      title: "Modern Dining Room Interior Solutions | Orchid Interiors",
      description: "Discover elegant dining room solutions featuring customised furniture, stylish crockery units and functional storage.",
      keywords: ["Dining room interior design", "dining interior solutions", "crockery unit design", "dining furniture", "modern dining interiors"],
    },
    "pooja-units": {
      title: "Pooja Room Interior Solutions | Orchid Interiors",
      description: "Explore elegant pooja room solutions with customised mandir units, thoughtful storage and premium finishes for peaceful prayer spaces.",
      keywords: ["Pooja room solutions", "pooja unit design", "mandir interiors", "custom pooja room", "traditional pooja room", "pooja room furniture"],
    },
    "office-room": {
      title: "Office Interior Solutions in Coimbatore | Orchid Interiors",
      description: "Transform commercial spaces with modern office interior solutions, customised workstations, executive cabins and functional furniture.",
      keywords: ["Office interior solutions", "commercial interiors Coimbatore", "corporate interior design", "office furniture", "workspace solutions", "modular office furniture"],
    },
    "partition-wall": {
      title: "Modern Partition Wall Solutions | Orchid Interiors",
      description: "Explore customised partition wall solutions that create functional zones while enhancing privacy and the style of modern interiors.",
      keywords: ["Partition wall solutions", "room partition", "wooden partition", "glass partition", "office partition", "modern partition walls"],
    },
    "foyer-area": {
      title: "Modern Foyer Interior Solutions | Orchid Interiors",
      description: "Explore welcoming foyer solutions with customised storage, elegant finishes and functional furniture that create a memorable first impression.",
      keywords: ["Foyer interior solutions", "entrance interior solutions", "foyer furniture", "modern foyer", "entrance storage", "home foyer solutions"],
    },
    "hotel-room": {
      title: "Hotel & Hospitality Interior Solutions | Orchid Interiors",
      description: "Explore premium hospitality interior solutions with customised furniture, elegant guest rooms and functional commercial spaces.",
      keywords: ["Hotel interior solutions", "hospitality interior design", "hotel furniture", "luxury hotel interiors", "commercial interior solutions"],
    },
    "study-room": {
      title: "Modern Study Room Interior Solutions | Orchid Interiors",
      description: "Create a focused study space with customised desks, shelving, storage and ergonomic layouts for productive work and learning.",
      keywords: ["Study room interior solutions", "study room furniture", "modern study room", "home office solutions", "study table design", "custom bookshelves"],
    },
  };

  const seo = categoryMetadata[category.slug] ?? {
    title: `${category.title} Interior Designs | Orchid Modular Interiors`,
    description: `Explore completed ${category.title.toLowerCase()} interiors, room layouts and design ideas by Orchid Modular Interiors.`,
    keywords: [`${category.title} interior design`, `${category.title} interiors`, "customised interiors", "interior design ideas"],
  };

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: `/design-library/${category.slug}` },
    openGraph: {
      type: "website",
      title: seo.title,
      description: seo.description,
      url: `/design-library/${category.slug}`,
      images: [{ url: category.images[0], alt: `${category.title} interior design` }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [category.images[0]],
    },
  };
}

export default async function DesignCategoryPage({
  params,
}: CategoryPageProps) {
  const { category: slug } = await params;
  const category = (await getDesignLibrary()).find(
    (item) => item.slug === slug,
  );

  if (!category) notFound();

  return (
    <>
      <Navbar />
      <PageHeader
        image={category.images[0]}
        imageAlt={`${category.title} interior design header`}
      />
      <main className="bg-stone-50 px-4 pb-20 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <p className="mb-5 text-xs font-medium uppercase tracking-[0.32em] text-stone-500">
                Design Library / {category.number}
              </p>
              <h1 className="text-5xl font-light tracking-[-0.05em] text-black sm:text-7xl">
                {category.title}
              </h1>
            </div>
            <Link
              href="/design-library"
              className="text-xs font-medium uppercase tracking-[0.2em] text-stone-600 transition hover:text-black"
            >
              All categories ↗
            </Link>
          </div>

          {category.video ? (
            <div className="mb-10 overflow-hidden bg-black sm:mb-14">
              <video
                className="aspect-video w-full object-cover"
                controls
                controlsList="nodownload"
                muted
                playsInline
                preload="metadata"
              >
                <source src={category.video} />
                Your browser does not support the video tag.
              </video>
            </div>
          ) : null}

          <ImageGallery
            images={category.images}
            title={category.title}
            layout="design-library"
          />
        </div>
      </main>
      <Footer />
    </>
  );
}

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

  const title = `${category.title} Interior Design Ideas`;
  const description = `Explore completed ${category.title.toLowerCase()} interiors, room layouts and design ideas by Orchid Interiors. View the photo gallery for inspiration and planning.`;

  return {
    title,
    description,
    alternates: { canonical: `/design-library/${category.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/design-library/${category.slug}`,
      images: [{ url: category.images[0], alt: `${category.title} interior design` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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

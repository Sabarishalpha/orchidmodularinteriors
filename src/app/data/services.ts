export type Service = {
  number?: string;
  slug: string;
  title: string;
  description?: string;
  image: string;
  published?: boolean;
};

export const servicesSeed: Service[] = [
  {
    slug: "modular-kitchen",
    title: "Modular Kitchen",
    image: "/images/design-library/kitchen/01.webp",
  },
  {
    slug: "bed-room",
    title: "Bed Room",
    image: "/images/design-library/bed-room/1.webp",
  },
  {
    slug: "living-rooms",
    title: "Living Rooms",
    image: "/images/design-library/living-room/1.webp",
  },
  {
    slug: "dining-area",
    title: "Dining Area",
    image: "/images/design-library/dining/01.webp",
  },
  {
    slug: "pooja-units",
    title: "Pooja Units",
    image: "/images/design-library/pooja/01.webp",
  },
  {
    slug: "office-workstation",
    title: "Office and Workstation",
    image: "/images/design-library/office/01.webp",
  },
  {
    slug: "aluminium-doors-partitions",
    title: "Aluminium Doors & Partitions",
    image: "/images/design-library/partition/01.webp",
  },
  {
    slug: "institutions",
    title: "Institutions",
    image: "/images/projects/kongu-clg/1.webp",
  },
  {
    slug: "hospitality",
    title: "Hospitality",
    image: "/images/projects/sengeetha-dental/1.webp",
  },
];

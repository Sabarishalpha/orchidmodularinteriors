"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Play } from "lucide-react";
import type { YouTubeVideo } from "@/lib/youtube-channel";

gsap.registerPlugin(ScrollTrigger);

export default function VideoShowcase({ video }: { video: YouTubeVideo }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(videoWrapperRef.current, {
        clipPath: "inset(12% 8% 12% 8%)",
        scale: 0.92,
      });

      gsap.set(contentRef.current, {
        opacity: 0,
        y: 50,
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          end: "top 30%",
          toggleActions: "play none none reverse",
        },
      });

      timeline
        .to(videoWrapperRef.current, {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.4,
          ease: "power4.out",
        })
        .to(
          contentRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          "-=0.8",
        );

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="
        relative w-full overflow-hidden bg-[#11100e]
        px-3 py-14
        sm:px-5 sm:py-16
        md:px-8 md:py-20
        lg:px-12 lg:py-24
        xl:px-16
      "
    >
      <div className="mx-auto max-w-[1600px]">
        <div
          ref={contentRef}
          className="mb-8 flex justify-center md:mb-10 lg:mb-12"
        >
          <h2 className="max-w-4xl text-balance text-center text-3xl font-light leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="block">Thoughtful Design.</span>
            <span className="block">Beautiful Living.</span>
          </h2>
        </div>

        <div
          ref={videoWrapperRef}
          className="relative aspect-video w-full overflow-hidden bg-black will-change-transform"
        >
          {isPlaying ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label={`Play ${video.title}`}
              className="group absolute inset-0 h-full w-full"
            >
              <Image
                src={`https://i.ytimg.com/vi/${video.id}/hq720.jpg`}
                alt={video.title}
                fill
                sizes="(max-width: 768px) 100vw, 1600px"
                className="object-cover transition duration-700 group-hover:scale-[1.02]"
              />
              <span className="absolute inset-0 bg-black/25 transition group-hover:bg-black/35" />
              <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/35 text-white backdrop-blur-sm transition group-hover:scale-105 group-hover:bg-white group-hover:text-black">
                <Play className="ml-1 h-6 w-6 fill-current" />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-5 pb-5 pt-20 text-left sm:px-7 sm:pb-7 md:px-8 md:pb-8 lg:px-10 lg:pb-10">
                <span className="block text-[10px] uppercase tracking-[0.25em] text-white/70">
                  Latest YouTube video
                </span>
                <span className="mt-2 block max-w-3xl text-base font-light text-white sm:text-lg md:text-2xl">
                  {video.title}
                </span>
              </span>
            </button>
          )}
        </div>

        <div className="mt-5 flex justify-center sm:mt-6 md:justify-end">
          <a
            href="https://www.youtube.com/@orchid_interiors/videos"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white transition hover:text-stone-300 sm:text-xs"
          >
            View all videos
            <ArrowUpRight size={15} strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </section>
  );
}

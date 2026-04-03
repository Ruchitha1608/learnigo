"use client";

import React from "react";
import Image from "next/image";

const testimonials = [
  {
    handle: "@PromptPirate",
    text: "Typed one weird question and got a full-on course.\nNow I'm deep in philosophy at 2 AM.\nNo regrets.",
    avatar: "/testimonial-avatar.svg",
  },
  {
    handle: "@CuriosityLoop",
    text: "Started with 'What is inflation?' Ended up with an entire crash course and flashcards. Way better than Googling 9 tabs.",
    avatar: "/testimonial-avatar-2.svg",
  },
  {
    handle: "@SelfTaughtButClean",
    text: "The AI built me a course in under seconds.\nI've never felt more productive in pajamas.",
    avatar: "/testimonial-avatar-3.svg",
  },
];

const partners = [
  { name: "Gelato", logo: "/partners/GELATO_ICON_SQUARE.svg" },
  { name: "LayerZero", logo: "/partners/LayerZero_emblem.svg" },
  { name: "Chainlink", logo: "/partners/Chainlink-Symbol-Black.svg" },
  { name: "Biconomy", logo: "/partners/Biconomy_Logomark.svg" },
];

// Mini avatar with SVG image
function Avatar({ src }: { src: string }) {
  return (
    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
      <Image
        src={src}
        alt="User avatar"
        width={32}
        height={32}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <div className="w-full overflow-clip">
      {/* Testimonials Section */}
      <div className="w-full py-20 px-4 md:px-8" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="w-full max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12 space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF8A65]"></span>
              <span className="font-jetbrains text-[10px] leading-none tracking-[2px] uppercase text-foreground font-normal">
                TESTIMONIALS
              </span>
            </div>
            <div className="space-y-0">
              <h2 className="font-bricolage text-[52px] sm:text-[64px] leading-none tracking-[-2px] font-normal text-foreground/30 uppercase">
                SEE WHAT OUR
              </h2>
              <h2 className="font-bricolage text-[52px] sm:text-[64px] leading-none tracking-[-2px] font-bold text-foreground uppercase">
                USERS ARE SAYING
              </h2>
            </div>
            <p className="text-muted-foreground text-sm max-w-lg pt-1">
              Real experiences. Measurable impact. Honest feedback from people
              building with us.
            </p>
          </div>

          {/* Divider label */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1 h-px bg-border"></div>
            <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-muted-foreground">
              REAL EXPERIENCES
            </span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          {/* Testimonial Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div
                key={t.handle}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar src={t.avatar} />
                  <span className="font-jetbrains text-[11px] font-semibold text-foreground tracking-wide">
                    {t.handle}
                  </span>
                </div>
                <p className="font-jetbrains text-[12px] text-foreground/80 leading-[1.6] whitespace-pre-line">
                  {t.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Partners Section */}
      <div className="w-full py-14 bg-card border-t border-border">
        {/* Heading */}
        <div className="text-center mb-10 px-4">
          <h2 className="font-bricolage text-3xl md:text-4xl font-normal text-foreground">
            Our Partners
          </h2>
          <p className="font-jetbrains text-[10px] tracking-[3px] uppercase text-muted-foreground mt-2">
            working with the best in the industry
          </p>
        </div>

        {/* Infinite Marquee */}
        <div
          className="w-full overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
        >
          <div
            className="flex w-max animate-marquee"
          >
            {[...partners, ...partners, ...partners, ...partners, ...partners, ...partners].map((partner, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-12 shrink-0 opacity-60 hover:opacity-100 transition-opacity cursor-default"
              >
                <Image
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  width={24}
                  height={24}
                  className="w-6 h-6 object-contain"
                />
                <span className="font-bricolage text-xl font-semibold text-foreground tracking-tight whitespace-nowrap">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}



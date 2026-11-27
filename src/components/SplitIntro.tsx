"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { Sun, Mountain, Sprout, Truck } from "lucide-react";

export function SplitIntro() {
  const { content } = useLanguage();
  const { isDark } = useTheme();
  const { companion, trustStrip } = content;
  const deliveryAnchor = trustStrip[2];

  const pillars = [
    {
      icon: Mountain,
      title: companion.fact1Label,
      desc: companion.fact1Desc,
    },
    {
      icon: Sprout,
      title: companion.fact2Label,
      desc: companion.fact2Desc,
    },
    {
      icon: Sun,
      title: companion.fact3Label,
      desc: companion.fact3Desc,
    },
    {
      icon: Truck,
      title: deliveryAnchor?.title || "Delivered carefully",
      desc: deliveryAnchor?.subtext || "Packed to arrive upright and fresh in 24–48h",
    },
  ];

  return (
    <section
      id="companion"
      className={`relative z-10 w-full py-12 md:py-24 px-4 sm:px-8 lg:px-12 bg-transparent transition-colors duration-300 ${
        isDark ? "text-ivory" : "text-forest"
      }`}
      aria-label="Highland plant philosophy"
    >
      <div className="max-w-[1128px] mx-auto">
        {/* Focused Editorial Headline */}
        <h2
          className={`font-heading font-extrabold text-[32px] sm:text-4xl md:text-5xl leading-[40px] sm:leading-[44px] md:leading-[56px] tracking-tight max-w-[780px] text-balance ${
            isDark ? "text-ivory" : "text-forest"
          }`}
        >
          <span>{companion.headlineSans}</span>
          <span className="font-serif italic font-normal text-leaf px-1">
            {companion.headlineItalic}
          </span>
          <span>{companion.headlineEnd}</span>
        </h2>

        {/* Clean 4-Column Editorial Strip */}
        <div
          className={`mt-8 md:mt-12 pt-8 md:pt-10 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x ${
            isDark
              ? "border-ivory/12 divide-ivory/10"
              : "border-forest/12 divide-forest/10"
          }`}
        >
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 py-6 sm:py-4 lg:py-0 sm:px-4 lg:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <div
                  className={`relative size-10 rounded-[2px] border flex items-center justify-center shrink-0 ${
                    isDark
                      ? "bg-forest/35 border-ivory/15 text-leaf"
                      : "bg-white/85 border-forest/15 text-leaf"
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span
                    className="absolute -top-0.5 -right-0.5 size-1.5 bg-leaf rounded-[1px]"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <h3
                    className={`font-heading font-bold text-sm leading-5 mb-1.5 text-balance ${
                      isDark ? "text-ivory" : "text-forest"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`font-sans text-xs leading-5 text-pretty ${
                      isDark ? "text-ivory/70" : "text-forest/70"
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

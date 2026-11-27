"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import {
  Leaf,
  ArrowRight,
  MessageCircle,
  Truck,
  Flame,
  Check,
} from "lucide-react";
import { PlantItem, getWhatsAppPlantUrl } from "@/data/content";

export interface PlantCardProps {
  plant: PlantItem;
  priorityImage?: boolean;
}

export function PlantCard({ plant, priorityImage = false }: PlantCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { isDark } = useTheme();

  const whatsAppUrl = getWhatsAppPlantUrl(
    plant.commonName,
    "Plant + pot + care guide bundle",
    plant.chips?.light || plant.light || "bright indirect"
  );

  const lifestyleImage = plant.gallery && plant.gallery.length > 1 ? plant.gallery[1] : null;

  return (
    <article
      className={`group relative backdrop-blur-md rounded-[14px] p-4 sm:p-5 border transition-all duration-300 flex flex-col justify-between shadow-chaka-card chaka-hover-lift ${
        isDark
          ? "bg-forest/40 border-ivory/12 text-ivory hover:border-leaf/40 hover:bg-forest/50"
          : "bg-white border-[#e2e9e4] text-[#333333] hover:border-[#198754]/40 hover:bg-white"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div>
        {/* 1. In-Context Imagery (Dual-State Crossfade on Hover: Specimen -> Lifestyle Context) */}
        <Link
          href={`/plants/${plant.slug}`}
          className={`block relative w-full h-56 rounded-[10px] overflow-hidden mb-3.5 focus:outline-none focus:ring-2 focus:ring-leaf border ${
            isDark ? "bg-forest-deep/60 border-ivory/10" : "bg-[#f4f7f4] border-[#e2e9e4]"
          }`}
          aria-label={`View full details for ${plant.commonName}`}
        >
          {/* Primary Specimen Photo */}
          <Image
            src={plant.image}
            alt={plant.imageAlt}
            fill
            priority={priorityImage}
            quality={80}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover object-center transition-[transform,opacity] duration-500 ease-out transform-gpu will-change-[transform,opacity] ${
              lifestyleImage && isHovered
                ? "opacity-0 scale-105"
                : "opacity-100 group-hover:scale-105"
            }`}
          />

          {/* Secondary In-Context Lifestyle Photo (Zero-click imagination) */}
          {lifestyleImage && (
            <Image
              src={lifestyleImage}
              alt={`${plant.commonName} in Addis Ababa home context`}
              fill
              loading="lazy"
              quality={80}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={`object-cover object-center transition-[transform,opacity] duration-500 ease-out transform-gpu will-change-[transform,opacity] ${
                isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
            />
          )}

          {/* Top Status Badge (Chaka Badge Recipe: 20px radius) */}
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[20px] text-[11px] font-bold leading-tight shadow-sm border ${
              isDark
                ? "bg-forest-deep/90 text-leaf border-leaf/30"
                : "bg-[#e8f7ef] text-[#157347] border-[#198754]/20"
            }`}>
              <Leaf className="w-3 h-3 text-current" />
              <span>{plant.statusBadge}</span>
            </span>
          </div>

          {/* Delivery & Acclimatized Proof (Bottom-Left) */}
          <div className={`absolute bottom-2.5 left-2.5 z-10 px-2.5 py-1 rounded-[20px] backdrop-blur-md text-[11px] font-mono font-medium leading-none shadow-sm flex items-center gap-1.5 border ${
            isDark
              ? "bg-forest-deep/90 text-ivory border-ivory/20"
              : "bg-white/95 text-[#333333] border-[#e2e9e4]"
          }`}>
            <Truck className="w-3.5 h-3.5 text-leaf shrink-0" />
            <span>24–48h Addis Delivery</span>
          </div>
        </Link>

        {/* 2. Specific Social Proof & Velocity Strip */}
        <div className={`flex items-center gap-2 mb-2 text-xs font-sans leading-4 flex-wrap ${
          isDark ? "text-ivory/70" : "text-[#78837c]"
        }`}>
          <span className={`font-bold ${isDark ? "text-ivory" : "text-[#333333]"}`}>{plant.rating}</span>
          <span className={`font-mono ${isDark ? "text-ivory/60" : "text-[#a5afa8]"}`}>({plant.reviewsCount})</span>
          <span className={isDark ? "text-ivory/30" : "text-[#e2e9e4]"}>·</span>
          <span className="inline-flex items-center gap-1 font-semibold text-leaf">
            <Flame className="w-3 h-3 text-leaf shrink-0" />
            <span>{plant.deliveryMetric}</span>
          </span>
        </div>

        {/* 3. Name & Botanical Hierarchy */}
        <div className="mb-3">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <Link
              href={`/plants/${plant.slug}`}
              className={`font-heading font-bold text-lg sm:text-xl tracking-tight leading-6 hover:text-leaf transition-colors ${
                isDark ? "text-ivory" : "text-[#333333]"
              }`}
            >
              {plant.commonName}
            </Link>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-[20px] shrink-0 border leading-tight ${
              isDark
                ? "bg-ivory/10 text-ivory border-ivory/15"
                : "bg-[#f4f7f4] text-[#78837c] border-[#e2e9e4]"
            }`}>
              {plant.amharicName}
            </span>
          </div>

          <p className={`font-serif italic text-xs mt-1 leading-4 ${
            isDark ? "text-ivory/60" : "text-[#78837c]"
          }`}>
            {plant.botanicalName}
          </p>
        </div>

        {/* 4. Value & Price Clarity */}
        <div className={`flex items-baseline justify-between gap-2 py-2 mb-3 border-y ${
          isDark ? "border-ivory/10" : "border-[#e2e9e4]"
        }`}>
          <div>
            <span className={`text-[11px] uppercase tracking-wider block leading-tight ${
              isDark ? "text-ivory/60" : "text-[#a5afa8]"
            }`}>Plant only</span>
            <span className={`font-heading font-extrabold text-xl tracking-tight leading-7 ${
              isDark ? "text-[#78B83D]" : "text-[#123D2B]"
            }`}>
              {plant.bundleCardA?.price || plant.price || `${plant.priceETB} ETB`}
            </span>
          </div>
          <div className="text-right">
            <span className={`text-[11px] uppercase tracking-wider block leading-tight ${
              isDark ? "text-ivory/60" : "text-[#a5afa8]"
            }`}>Pot + Guide</span>
            <span className="text-xs font-semibold text-leaf font-mono leading-tight">
              {plant.bundleCardB?.price || "from 1,350 birr"}
            </span>
          </div>
        </div>

        {/* 5. Persona Trust Micro-Tag (Chaka concise voice) */}
        <div className={`flex items-center gap-2 mb-3.5 text-xs leading-4 ${
          isDark ? "text-ivory/70" : "text-[#78837c]"
        }`}>
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-leaf shrink-0" />
            <span>Addis Acclimatized · 2,350M</span>
          </span>
        </div>
      </div>

      {/* 6. Direct-Action Quick CTA Buttons (Preserving Full Roundness and Brand Color) */}
      <div className={`pt-3 border-t flex flex-col gap-2 ${
        isDark ? "border-ivory/10" : "border-[#e2e9e4]"
      }`}>
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-full bg-leaf text-ivory font-bold text-xs tracking-wide leading-4 hover:bg-leaf/90 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm active:scale-95 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
        >
          <MessageCircle className="w-4 h-4 text-ivory" />
          <span>Inquire Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>

        <Link
          href={`/plants/${plant.slug}`}
          className={`w-full py-2 px-4 rounded-full font-semibold text-xs leading-4 transition-colors flex items-center justify-center gap-1 min-h-[36px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-leaf text-center border ${
            isDark
              ? "bg-ivory/10 hover:bg-ivory/20 text-ivory border-ivory/15"
              : "bg-white hover:bg-[#f4f7f4] text-[#123D2B] border-[#e2e9e4]"
          }`}
        >
          <span>Plant Details</span>
        </Link>
      </div>
    </article>
  );
}

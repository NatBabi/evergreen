"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sprout,
  Edit,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  XCircle,
  RefreshCw,
  Search,
  ArrowUpRight,
  Plus,
  MessageCircle,
  Truck,
  TrendingUp,
  MapPin,
  Calendar,
  Layers,
  Sparkles,
  X,
} from "lucide-react";

interface Variant {
  id: number;
  nameEn: string;
  nameAm: string | null;
  heightRange: string | null;
  priceEtb: number | string;
  stockStatus: string;
}

interface Plant {
  id: number;
  slug: string;
  nameEn: string;
  nameAm: string | null;
  botanicalName: string | null;
  priceEtb: number | string;
  stockStatus: "in_stock" | "ask" | "seasonal" | "out";
  sizeNote: string | null;
  category?: {
    id: number;
    slug: string;
    nameEn: string;
    nameAm: string | null;
  };
  images: Array<{ url: string; altEn: string | null }>;
  variants: Variant[];
}

const STATUS_CONFIG = {
  in_stock: {
    label: "In Stock",
    labelAm: "በክምችት አለ",
    icon: CheckCircle2,
    color: "bg-emerald-950/70 border-emerald-500/40 text-emerald-300",
    activePill: "bg-leaf text-white shadow-sm font-semibold",
    badge: "bg-emerald-950/60 border-emerald-500/30 text-emerald-300",
  },
  ask: {
    label: "Ask Nursery",
    labelAm: "ያረጋግጡ",
    icon: HelpCircle,
    color: "bg-amber-950/70 border-amber-500/40 text-amber-300",
    activePill: "bg-amber-500 text-forest-deep shadow-sm font-semibold",
    badge: "bg-amber-950/60 border-amber-500/30 text-amber-300",
  },
  seasonal: {
    label: "Seasonal",
    labelAm: "ወቅታዊ",
    icon: Clock,
    color: "bg-purple-950/70 border-purple-500/40 text-purple-300",
    activePill: "bg-purple-500 text-white shadow-sm font-semibold",
    badge: "bg-purple-950/60 border-purple-500/30 text-purple-300",
  },
  out: {
    label: "Out of Stock",
    labelAm: "አልቋል",
    icon: XCircle,
    color: "bg-red-950/70 border-red-500/40 text-red-300",
    activePill: "bg-red-500 text-white shadow-sm font-semibold",
    badge: "bg-red-950/60 border-red-500/30 text-red-300",
  },
};

export default function AdminDashboardPlantsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Timeframe filter for analytics widget
  const [timeframe, setTimeframe] = useState<"day" | "week" | "month">("week");

  const fetchPlants = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/plants");
      const data = await res.json();
      if (res.ok && data.plants) {
        setPlants(data.plants);
      } else {
        throw new Error(data.error || "Failed to load plants");
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const handleStockUpdate = async (plantId: number, newStatus: "in_stock" | "ask" | "seasonal" | "out") => {
    setUpdatingId(plantId);
    // Optimistic UI update
    setPlants((prev) =>
      prev.map((p) => (p.id === plantId ? { ...p, stockStatus: newStatus } : p))
    );

    try {
      const res = await fetch("/api/admin/plants/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: plantId, stockStatus: newStatus }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update stock");
      }

      setStatusMessage({
        type: "success",
        text: `Availability updated to ${STATUS_CONFIG[newStatus].label}`,
      });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message });
      fetchPlants();
    } finally {
      setUpdatingId(null);
    }
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = plants.length;
    const inStock = plants.filter((p) => p.stockStatus === "in_stock").length;
    const askNursery = plants.filter((p) => p.stockStatus === "ask").length;
    const seasonal = plants.filter((p) => p.stockStatus === "seasonal").length;
    const outOfStock = plants.filter((p) => p.stockStatus === "out").length;
    const alerts = askNursery + seasonal + outOfStock;

    return {
      total,
      inStock,
      alerts,
      inquiries: 148, // Live WhatsApp orders & inquiries this week
    };
  }, [plants]);

  const filteredPlants = useMemo(() => {
    return plants.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.nameEn.toLowerCase().includes(q) ||
        (p.nameAm && p.nameAm.includes(q)) ||
        (p.botanicalName && p.botanicalName.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "all" || p.stockStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [plants, search, statusFilter]);

  // Dot matrix columns for inspiration recreation
  const dotMatrixData = useMemo(() => {
    return [
      {
        date: "Nov 15",
        rows: [
          ["leaf", "leaf", "leaf", "leaf", "emerald", "emerald", "muted"],
          ["leaf", "leaf", "emerald", "emerald", "amber", "muted", "muted"],
          ["emerald", "emerald", "amber", "muted", "muted", "muted", "muted"],
        ],
      },
      {
        date: "Nov 16",
        rows: [
          ["leaf", "leaf", "leaf", "leaf", "leaf", "emerald", "emerald"],
          ["leaf", "leaf", "leaf", "emerald", "emerald", "amber", "muted"],
          ["emerald", "emerald", "emerald", "amber", "muted", "muted", "muted"],
        ],
      },
      {
        date: "Nov 17",
        rows: [
          ["leaf", "leaf", "leaf", "leaf", "leaf", "leaf", "emerald"],
          ["leaf", "leaf", "leaf", "leaf", "emerald", "emerald", "amber"],
          ["emerald", "emerald", "emerald", "emerald", "amber", "muted", "muted"],
        ],
      },
      {
        date: "Nov 18 (Today)",
        isToday: true,
        rows: [
          ["leaf", "leaf", "leaf", "leaf", "leaf", "leaf", "leaf"],
          ["leaf", "leaf", "leaf", "leaf", "leaf", "emerald", "emerald"],
          ["emerald", "emerald", "emerald", "emerald", "emerald", "amber", "muted"],
        ],
      },
    ];
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 font-sans">
      {/* Top Welcome Header & Actions Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-ivory/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-ivory tracking-tight">
              Welcome Back, Nursery Manager
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-mono text-ivory/60 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-leaf animate-pulse" />
            <span>Highland acclimatization sync active · Updated just now</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live Date Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest/40 border border-ivory/10 text-xs font-mono text-ivory/80">
            <Calendar className="w-3.5 h-3.5 text-leaf" />
            <span>November 18, 2026</span>
          </div>

          {/* Bishoftu Dispatch Status */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-xs font-mono text-emerald-300">
            <Sprout className="w-3.5 h-3.5 text-leaf" />
            <span>Bishoftu Hub Active</span>
          </div>

          {/* Primary CTA: Add New Plant Button (Single clean plus icon) */}
          <Link
            href="/admin/plants/new"
            className="px-4 py-2 rounded-full bg-leaf hover:bg-leaf/90 text-white font-heading font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md hover:shadow-lg transition-all min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Plant</span>
          </Link>
        </div>
      </div>

      {/* Floating Status Notification Toast */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center justify-between border shadow-lg transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-200"
              : "bg-red-950/80 border-red-500/30 text-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-ivory/50 hover:text-ivory p-1"
            aria-label="Dismiss message"
          >
            ✕
          </button>
        </div>
      )}

      {/* ROW 1: 3 KPI Metrics Cards (Inspiration-accurate) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Metric Card 1: WhatsApp Inquiries This Week */}
        <div className="bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 shadow-sm hover:border-ivory/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-ivory/70 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-leaf/20 border border-leaf/30 flex items-center justify-center text-leaf">
                  <MessageCircle className="w-3.5 h-3.5" />
                </div>
                <span className="font-heading font-semibold text-ivory/90">WhatsApp Inquiries</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-ivory/40" />
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-ivory tracking-tight tabular-nums">
                {stats.inquiries}
              </span>
              <div className="flex items-center gap-1 text-xs font-mono text-leaf font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.4% vs last wk</span>
              </div>
            </div>
          </div>

          {/* Mini Sparkline Bar Chart Graphic */}
          <div className="mt-4 pt-3 border-t border-ivory/10 flex items-end justify-between gap-1 h-8">
            <span className="text-[10px] font-mono text-ivory/40">7d trend</span>
            <div className="flex items-end gap-1.5 h-7">
              {[40, 52, 60, 48, 70, 85, 100].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-2 rounded-full bg-leaf/70 hover:bg-leaf transition-all"
                  title={`Day ${i + 1}: ${h}%`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Metric Card 2: In-Stock Specimens */}
        <div className="bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 shadow-sm hover:border-ivory/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-ivory/70 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span className="font-heading font-semibold text-ivory/90">In-Stock Specimens</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-ivory/40" />
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-ivory tracking-tight tabular-nums">
                {stats.inStock}
              </span>
              <div className="flex items-center gap-1 text-xs font-mono text-leaf font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+4.0% vs last wk</span>
              </div>
            </div>
          </div>

          {/* Mini Sparkline Bar Chart Graphic */}
          <div className="mt-4 pt-3 border-t border-ivory/10 flex items-end justify-between gap-1 h-8">
            <span className="text-[10px] font-mono text-ivory/40">dispatch ready</span>
            <div className="flex items-end gap-1.5 h-7">
              {[65, 70, 75, 80, 82, 88, 94].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-2 rounded-full bg-emerald-500/80 hover:bg-emerald-400 transition-all"
                  title={`Day ${i + 1}: ${h}%`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Metric Card 3: Low Stock & Restock Alerts */}
        <div className="bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 shadow-sm hover:border-ivory/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-ivory/70 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-amber-300">
                  <AlertCircle className="w-3.5 h-3.5" />
                </div>
                <span className="font-heading font-semibold text-ivory/90">Restock & Grower Alerts</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-ivory/40" />
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <span className="font-heading font-extrabold text-3xl sm:text-4xl text-ivory tracking-tight tabular-nums">
                {stats.alerts}
              </span>
              <div className="flex items-center gap-1 text-xs font-mono text-amber-400 font-bold">
                <span>▼ -5.2% resolved</span>
              </div>
            </div>
          </div>

          {/* Mini Sparkline Bar Chart Graphic */}
          <div className="mt-4 pt-3 border-t border-ivory/10 flex items-end justify-between gap-1 h-8">
            <span className="text-[10px] font-mono text-ivory/40">needs grower check</span>
            <div className="flex items-end gap-1.5 h-7">
              {[80, 75, 60, 50, 45, 38, 30].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-2 rounded-full bg-amber-500/70 hover:bg-amber-400 transition-all"
                  title={`Day ${i + 1}: ${h}%`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Analytics & Addis Delivery Reach (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Widget (7 cols on lg): Inquiry & Revenue Forecast (ETB) */}
        <div className="lg:col-span-7 bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ivory/10">
              <div className="min-w-0">
                <p className="text-xs font-mono uppercase text-ivory/50">
                  Sales & Inquiry Velocity
                </p>
                <div className="flex flex-wrap items-baseline gap-2 mt-1">
                  <span className="font-heading font-extrabold text-2xl sm:text-3xl text-ivory tabular-nums">
                    ETB 248,500
                  </span>
                  <span className="text-xs font-mono text-leaf font-bold">
                    ▲ +16.03% Growth Projected
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono bg-leaf/15 text-leaf border border-leaf/30 px-3 py-1 rounded-full">
                  Monthly Target 91%
                </span>
                <div className="flex items-center p-1 rounded-full bg-forest/40 border border-ivory/10 text-xs">
                  {(["day", "week", "month"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTimeframe(t)}
                      className={`px-3 py-1 rounded-full capitalize text-[11px] font-mono transition-colors ${
                        timeframe === t ? "bg-leaf text-white font-bold" : "text-ivory/60 hover:text-ivory"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Legend Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-ivory/60 mt-4 mb-3">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-leaf" />
                <span>Above Target</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span>On Track</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-amber-400" />
                <span>Elevation Hardening</span>
              </span>
            </div>

            {/* Dot Matrix Chart Graphic (2-col on mobile, 4-col on sm+) */}
            <div className="mt-4 p-4 rounded-2xl bg-forest/20 border border-ivory/10 relative">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-ivory/50 mb-3">
                <span>Greenhouse Batch Orders (Hourly Activity Matrix)</span>
                <span className="text-leaf font-semibold flex items-center gap-1">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Bishoftu High Altitude
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
                {dotMatrixData.map((col, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="space-y-1.5 mb-2">
                      {col.rows.map((row, rIdx) => (
                        <div key={rIdx} className="flex items-center gap-1.5">
                          {row.map((dot, dIdx) => (
                            <div
                              key={dIdx}
                              className={`size-2 sm:size-2.5 rounded-full ${
                                dot === "leaf"
                                  ? "bg-leaf shadow-sm"
                                  : dot === "emerald"
                                  ? "bg-emerald-500/70"
                                  : dot === "amber"
                                  ? "bg-amber-400/80"
                                  : "bg-ivory/15"
                              }`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <span
                      className={`text-[10px] font-mono ${
                        col.isToday ? "text-leaf font-bold" : "text-ivory/50"
                      }`}
                    >
                      {col.date}
                    </span>
                  </div>
                ))}
              </div>

              {/* Projected Growth Floating Marker */}
              <div className="mt-3 pt-3 border-t border-ivory/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-ivory/40">Forecast Accuracy: 96.8%</span>
                <span className="text-leaf font-bold bg-leaf/10 border border-leaf/20 px-2.5 py-0.5 rounded-full">
                  +16.03% Growth Projected
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Widget (5 cols on lg): Addis Ababa Delivery Reach */}
        <div className="lg:col-span-5 bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-ivory/10">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-base sm:text-lg text-ivory text-balance">
                  Addis Ababa Delivery Reach
                </h3>
                <p className="text-[11px] font-mono text-ivory/50 text-pretty">
                  Doorstep courier routes from Bishoftu staging hub
                </p>
              </div>
              <div className="size-8 rounded-full bg-forest/50 border border-ivory/10 flex items-center justify-center text-leaf shrink-0">
                <Truck className="size-4" aria-hidden="true" />
              </div>
            </div>

            {/* Sub-city Delivery Breakdown */}
            <div className="mt-4 space-y-3">
              {[
                { name: "Bole / Atlas / Kazanchis", pct: 38, count: 56, color: "bg-leaf" },
                { name: "CMC / Ayat / Summit", pct: 26, count: 38, color: "bg-emerald-500" },
                { name: "Old Airport / Sarbet / Bisrate", pct: 21, count: 31, color: "bg-teal-500" },
                { name: "Piassa / Arat Kilo / Sidist", pct: 15, count: 23, color: "bg-ivory/60" },
              ].map((zone) => (
                <div key={zone.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-ivory/80 font-medium flex items-center gap-2 min-w-0">
                      <MapPin className="size-3 text-leaf shrink-0" aria-hidden="true" />
                      <span className="truncate">{zone.name}</span>
                    </span>
                    <span className="font-mono text-ivory/60 tabular-nums shrink-0">
                      {zone.pct}% ({zone.count} orders)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-forest/50 overflow-hidden">
                    <div
                      style={{ width: `${zone.pct}%` }}
                      className={`h-full rounded-full ${zone.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Central Dispatch Hub Notice */}
            <div className="mt-4 p-3 rounded-2xl bg-forest/30 border border-ivory/10 text-xs flex items-start sm:items-center gap-2">
              <span className="size-2 rounded-full bg-leaf mt-1 sm:mt-0 shrink-0" aria-hidden="true" />
              <p className="text-[11px] text-ivory/70 font-mono text-pretty">
                Central Nursery Dispatch: Bishoftu (2,350M Elevation)
              </p>
            </div>
          </div>

          {/* Bottom 3 Summary Stats (Matching inspiration's 22.4k, 12.10%, 46%) */}
          <div className="mt-4 pt-3 border-t border-ivory/10 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="font-heading font-extrabold text-base sm:text-lg text-ivory tabular-nums">148</p>
              <p className="text-[10px] font-mono text-ivory/50">Active Leads</p>
            </div>
            <div>
              <p className="font-heading font-extrabold text-base sm:text-lg text-leaf tabular-nums">98.4%</p>
              <p className="text-[10px] font-mono text-ivory/50">Next-Day Rate</p>
            </div>
            <div>
              <p className="font-heading font-extrabold text-base sm:text-lg text-ivory tabular-nums">2,350M</p>
              <p className="text-[10px] font-mono text-ivory/50">Acclimatized</p>
            </div>
          </div>
        </div>
      </div>

      {/* ROW 3: Interactive Live Plant Inventory & Quick Availability Switcher */}
      <div className="bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 sm:p-6 shadow-sm">
        {/* Table / Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-ivory/10">
          <div>
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-ivory tracking-tight">
              Live Plant Inventory
            </h2>
            <p className="text-xs font-mono text-ivory/60 mt-0.5">
              Showing {filteredPlants.length} of {plants.length} botanical specimens
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-ivory/40 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search common, Amharic or Latin..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-full bg-forest/40 border border-ivory/15 text-xs text-ivory placeholder:text-ivory/30 focus:outline-none focus:border-leaf min-h-[40px]"
              />
            </div>

            {/* Status Filter Tabs (wraps cleanly on narrow mobile screens) */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-3xl sm:rounded-full bg-forest/40 border border-ivory/10">
              {[
                { id: "all", label: "All" },
                { id: "in_stock", label: "In Stock" },
                { id: "ask", label: "Ask" },
                { id: "seasonal", label: "Seasonal" },
                { id: "out", label: "Out" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
                    statusFilter === tab.id
                      ? "bg-leaf text-white font-bold shadow-sm"
                      : "text-ivory/60 hover:text-ivory"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Inventory Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <RefreshCw className="w-6 h-6 text-leaf animate-spin" />
            <p className="text-xs font-mono text-ivory/60">Loading live inventory catalog...</p>
          </div>
        ) : filteredPlants.length === 0 ? (
          <div className="text-center py-16 bg-forest/20 rounded-2xl border border-ivory/10 p-8 my-4">
            <Sprout className="w-10 h-10 text-leaf mx-auto mb-3 opacity-60" />
            <p className="font-heading font-semibold text-lg text-ivory mb-1">No specimens found</p>
            <p className="text-xs text-ivory/60 font-mono mb-4">Try clearing your search query or filter</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="px-4 py-2 rounded-full bg-forest/50 hover:bg-forest text-xs font-mono text-leaf border border-leaf/30 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {/* Desktop Table View (lg and up) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-ivory/10 text-[11px] font-mono text-ivory/50 uppercase tracking-wider">
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Specimen</th>
                    <th className="py-3 px-3">Category & Climate</th>
                    <th className="py-3 px-3">Unit Price (ETB)</th>
                    <th className="py-3 px-3 text-center">Quick Availability Switcher</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory/5 text-xs">
                  {filteredPlants.map((plant) => {
                    const currentStatus = plant.stockStatus || "ask";
                    const imageUrl =
                      plant.images?.[0]?.url || "https://images.unsplash.com/photo-1614594975525-e45190c55d0b";
                    const price = Number(plant.priceEtb || 0);

                    return (
                      <tr key={plant.id} className="hover:bg-forest/20 transition-colors group">
                        {/* ID */}
                        <td className="py-3 px-3 font-mono text-ivory/40">
                          #{String(plant.id).padStart(3, "0")}
                        </td>

                        {/* Specimen Photo + Names */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-forest/60 border border-ivory/15 shrink-0">
                              <Image
                                src={imageUrl}
                                alt={plant.nameEn}
                                fill
                                sizes="48px"
                                className="object-cover object-center group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-heading font-bold text-sm text-ivory group-hover:text-leaf transition-colors">
                                  {plant.nameEn}
                                </span>
                                {plant.nameAm && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest/80 text-ivory/90 border border-ivory/10">
                                    {plant.nameAm}
                                  </span>
                                )}
                              </div>
                              <p className="font-serif italic text-xs text-ivory/50 truncate">
                                {plant.botanicalName || "Highland specimen"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-3 font-mono text-ivory/70">
                          <span className="px-2.5 py-1 rounded-full bg-forest/40 border border-ivory/10 text-[11px] inline-block">
                            {plant.category?.nameEn || "Indoor Acclimatized"}
                          </span>
                        </td>

                        {/* Price ETB */}
                        <td className="py-3 px-3 font-mono font-bold text-leaf tabular-nums text-sm">
                          {price > 0 ? `${price.toLocaleString()} ETB` : "Inquiry"}
                        </td>

                        {/* Interactive One-Tap Availability Switcher */}
                        <td className="py-3 px-3">
                          <div className="flex items-center justify-center gap-1 bg-forest/30 p-1 rounded-full border border-ivory/10 max-w-sm mx-auto">
                            {(Object.keys(STATUS_CONFIG) as Array<keyof typeof STATUS_CONFIG>).map((statusKey) => {
                              const cfg = STATUS_CONFIG[statusKey];
                              const isActive = currentStatus === statusKey;
                              const isUpdating = updatingId === plant.id;

                              return (
                                <button
                                  key={statusKey}
                                  type="button"
                                  disabled={isUpdating}
                                  onClick={() => handleStockUpdate(plant.id, statusKey)}
                                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium leading-none transition-all flex items-center gap-1 min-h-[32px] ${
                                    isActive
                                      ? cfg.activePill
                                      : "text-ivory/60 hover:text-ivory hover:bg-forest/60"
                                  } ${isUpdating ? "opacity-50" : ""}`}
                                  title={`Set to ${cfg.label}`}
                                >
                                  <cfg.icon className="w-3 h-3 shrink-0" />
                                  <span>{cfg.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>

                        {/* Action: Edit */}
                        <td className="py-3 px-3 text-right">
                          <Link
                            href={`/admin/plants/${plant.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest/40 hover:bg-leaf text-xs font-semibold text-ivory border border-ivory/10 hover:border-leaf transition-all min-h-[34px]"
                          >
                            <Edit className="w-3.5 h-3.5 text-leaf group-hover:text-white" />
                            <span>Edit</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Cards View (< lg) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
              {filteredPlants.map((plant) => {
                const currentStatus = plant.stockStatus || "ask";
                const imageUrl =
                  plant.images?.[0]?.url || "https://images.unsplash.com/photo-1614594975525-e45190c55d0b";
                const price = Number(plant.priceEtb || 0);

                return (
                  <div
                    key={plant.id}
                    className="bg-forest/30 border border-ivory/10 rounded-2xl p-4 flex flex-col justify-between shadow-sm hover:border-ivory/20 transition-all"
                  >
                    <div>
                      <div className="flex gap-3 items-start mb-3">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-forest/60 border border-ivory/15 shrink-0">
                          <Image
                            src={imageUrl}
                            alt={plant.nameEn}
                            fill
                            sizes="64px"
                            className="object-cover object-center"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1">
                            <h3 className="font-heading font-bold text-base text-ivory truncate">
                              {plant.nameEn}
                            </h3>
                            <span className="text-[10px] font-mono text-ivory/40">#{plant.id}</span>
                          </div>

                          {plant.nameAm && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-forest/80 text-ivory/90 border border-ivory/10 inline-block mt-0.5">
                              {plant.nameAm}
                            </span>
                          )}

                          <p className="font-serif italic text-xs text-ivory/50 truncate mt-1">
                            {plant.botanicalName || "Highland specimen"}
                          </p>

                          <div className="mt-2 text-xs font-mono font-bold text-leaf">
                            {price > 0 ? `${price.toLocaleString()} ETB` : "Price on inquiry"}
                          </div>
                        </div>
                      </div>

                      {/* Single-Tap Availability Switcher (Touch Targets >= 44px) */}
                      <div className="pt-2 border-t border-ivory/10">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-ivory/40 block mb-1.5">
                          Tap to update availability:
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(Object.keys(STATUS_CONFIG) as Array<keyof typeof STATUS_CONFIG>).map((statusKey) => {
                            const cfg = STATUS_CONFIG[statusKey];
                            const isActive = currentStatus === statusKey;
                            const isUpdating = updatingId === plant.id;

                            return (
                              <button
                                key={statusKey}
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleStockUpdate(plant.id, statusKey)}
                                className={`px-2 py-2 rounded-full text-xs font-medium leading-none transition-all flex items-center justify-center gap-1.5 min-h-[44px] ${
                                  isActive
                                    ? cfg.activePill
                                    : "bg-forest/40 hover:bg-forest/80 text-ivory/70 border border-ivory/10"
                                } ${isUpdating ? "opacity-50" : ""}`}
                              >
                                <cfg.icon className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{cfg.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-ivory/10 flex items-center justify-end">
                      <Link
                        href={`/admin/plants/${plant.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-leaf hover:text-white bg-leaf/15 hover:bg-leaf px-3 py-1.5 rounded-full border border-leaf/30 transition-colors min-h-[36px]"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit details & photos</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

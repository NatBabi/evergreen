"use client";

import React, { useRef, useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Upload,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  RefreshCw,
  Sun,
  Droplets,
  HeartHandshake,
  Sparkles,
  X,
} from "lucide-react";

interface VariantForm {
  id?: number;
  nameEn: string;
  nameAm?: string;
  heightRange?: string;
  priceEtb: number;
  stockStatus: "in_stock" | "ask" | "seasonal" | "out";
  isDefault: boolean;
  sortOrder: number;
}

function PlantCreateClient() {
  const router = useRouter();
  const nameEnInputRef = useRef<HTMLInputElement>(null);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<"en" | "am">("en");
  const [nameError, setNameError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form State
  const [nameEn, setNameEn] = useState("");
  const [nameAm, setNameAm] = useState("");
  const [botanicalName, setBotanicalName] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionAm, setDescriptionAm] = useState("");
  const [category, setCategory] = useState("Indoor Plants");
  const [priceEtb, setPriceEtb] = useState<number>(850);
  const [stockStatus, setStockStatus] = useState<"in_stock" | "ask" | "seasonal" | "out">("in_stock");
  const [sizeNote, setSizeNote] = useState("40–60 cm");

  // Botanical Care Guide State
  const [light, setLight] = useState("Bright indirect light");
  const [water, setWater] = useState("Every 7–10 days when top 2 inches dry");
  const [difficulty, setDifficulty] = useState("Beginner friendly");
  const [petSafety, setPetSafety] = useState("Indoor & Home Safe · Highland Acclimatized (2,350M)");

  // Photo Gallery
  const [images, setImages] = useState<Array<{ url: string; altEn?: string }>>([]);

  // Size Variants
  const [variants, setVariants] = useState<VariantForm[]>([
    {
      nameEn: "Tabletop",
      nameAm: "የጠረጴዛ",
      heightRange: "30–45 cm",
      priceEtb: 850,
      stockStatus: "in_stock",
      isDefault: true,
      sortOrder: 1,
    },
    {
      nameEn: "Living Room Floor",
      nameAm: "የሳሎን",
      heightRange: "60–80 cm",
      priceEtb: 1450,
      stockStatus: "in_stock",
      isDefault: false,
      sortOrder: 2,
    },
  ]);

  // Handle Photo Upload (Direct from Phone Camera or File System)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowedTypes.includes(file.type)) {
      setMessage({ type: "error", text: "Please select a JPEG, PNG, WebP, or AVIF photo." });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Photo is larger than 5MB. Please choose a smaller photo." });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setImages((prev) => [...prev, { url: data.url, altEn: nameEn.trim() || "Plant photo" }]);
      setMessage({ type: "success", text: "Photo uploaded and added to gallery!" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        nameEn: "Specimen Tier",
        nameAm: "ልዩ ዝርያ",
        heightRange: "50–70 cm",
        priceEtb: priceEtb || 850,
        stockStatus: "in_stock",
        isDefault: prev.length === 0,
        sortOrder: prev.length + 1,
      },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateVariant = (index: number, field: keyof VariantForm, value: any) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) {
      setNameError("English common name is required.");
      setMessage({ type: "error", text: "Please provide the English common name before creating." });
      if (activeTab !== "en") {
        setActiveTab("en");
      }
      setTimeout(() => nameEnInputRef.current?.focus(), 0);
      return;
    }

    setNameError(null);
    setSaving(true);
    setMessage(null);

    try {
      const payload = {
        nameEn: nameEn.trim(),
        nameAm: nameAm.trim(),
        botanicalName: botanicalName.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionAm: descriptionAm.trim(),
        category,
        priceEtb: Number(priceEtb),
        stockStatus,
        sizeNote: sizeNote.trim(),
        light: light.trim(),
        water: water.trim(),
        difficulty: difficulty.trim(),
        petSafety: petSafety.trim(),
        images,
        variants,
      };

      const res = await fetch("/api/admin/plants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Creation failed");
      }

      setMessage({ type: "success", text: `"${nameEn.trim()}" registered successfully in Bishoftu nursery!` });
      setTimeout(() => {
        router.push("/admin/plants");
        router.refresh();
      }, 1200);
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/plants"
          className="inline-flex items-center gap-2 text-xs font-mono text-ivory/70 hover:text-ivory bg-forest/40 px-4 py-2 min-h-10 rounded-full border border-ivory/10 transition-colors"
        >
          <ArrowLeft className="size-4 text-leaf" aria-hidden="true" />
          <span>Back to plant inventory</span>
        </Link>
        <span className="text-xs font-mono text-leaf bg-leaf/10 border border-leaf/25 px-3 py-1 rounded-full">
          New Highland Specimen
        </span>
      </div>

      <div className="bg-[#0b241b] border border-ivory/15 rounded-3xl p-5 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-ivory/10">
          <div className="min-w-0">
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-ivory text-balance">
              Add New Plant Specimen
            </h1>
            <p className="font-serif italic text-xs text-ivory/60 mt-1 text-pretty">
              {botanicalName || "Register a new botanical specimen for Addis Ababa catalog"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-leaf text-white text-xs font-heading font-bold hover:bg-leaf/90 transition-colors shadow-md disabled:opacity-50 min-h-11 shrink-0"
          >
            {saving ? (
              <>
                <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                <span>Registering...</span>
              </>
            ) : (
              <>
                <Save className="size-4" aria-hidden="true" />
                <span>Create Specimen</span>
              </>
            )}
          </button>
        </div>

        {/* Status Notification Banner */}
        {message && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 p-4 rounded-2xl text-xs flex items-center justify-between gap-3 border ${
              message.type === "success"
                ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-200"
                : "bg-red-950/80 border-red-500/30 text-red-200"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {message.type === "success" ? (
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="size-4 text-red-400 shrink-0" aria-hidden="true" />
              )}
              <span className="font-medium text-pretty">{message.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setMessage(null)}
              className="text-ivory/60 hover:text-ivory p-1.5 rounded-full shrink-0 transition-colors"
              aria-label="Dismiss status message"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <form onSubmit={handleSave} noValidate className="space-y-6">
          {/* Section 1: Specimen Photography (Camera + Upload) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-mono uppercase text-ivory/70">
                Specimen Photography (Tap to snap camera or upload)
              </span>
              <span className="text-[11px] font-mono text-ivory/40 tabular-nums shrink-0">
                {images.length} photo{images.length === 1 ? "" : "s"} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative size-22 rounded-2xl overflow-hidden border border-ivory/20 group bg-forest/60"
                >
                  <Image
                    src={img.url}
                    alt={img.altEn || "Plant photo"}
                    fill
                    sizes="88px"
                    className="object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 text-[9px] font-mono bg-leaf text-white px-1.5 py-0.5 rounded-full font-bold">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1.5 rounded-full bg-black/75 text-red-300 hover:text-red-100 opacity-95 group-hover:opacity-100 transition-opacity"
                    title="Remove photo"
                    aria-label={`Remove photo ${idx + 1}`}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {/* Direct Camera Button (For Mobile/Tablet in Greenhouse) */}
              <label
                htmlFor="specimen-camera-input"
                className={`relative size-22 rounded-2xl border-2 border-dashed border-ivory/25 hover:border-leaf/80 bg-forest/30 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  uploading ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <input
                  id="specimen-camera-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
                {uploading ? (
                  <RefreshCw className="size-5 text-leaf animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <Camera className="size-5 text-leaf mb-1" aria-hidden="true" />
                    <span className="text-[10px] font-mono text-ivory/70 text-center leading-tight">
                      Camera
                    </span>
                  </>
                )}
              </label>

              {/* File Upload Button (Desktop File Picker) */}
              <label
                htmlFor="specimen-upload-input"
                className={`relative size-22 rounded-2xl border-2 border-dashed border-ivory/25 hover:border-leaf/80 bg-forest/30 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  uploading ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                <input
                  id="specimen-upload-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
                <Upload className="size-5 text-leaf mb-1" aria-hidden="true" />
                <span className="text-[10px] font-mono text-ivory/70 text-center leading-tight">
                  Upload
                </span>
              </label>
            </div>
          </div>

          {/* Section 2: Bilingual Copy Tabs (English / Amharic) */}
          <div className="pt-4 border-t border-ivory/10">
            <div role="tablist" aria-label="Specimen language specification" className="flex gap-2 mb-4 border-b border-ivory/10 pb-2">
              <button
                type="button"
                role="tab"
                id="tab-en"
                aria-selected={activeTab === "en"}
                aria-controls="panel-en"
                onClick={() => setActiveTab("en")}
                className={`py-2 px-4 min-h-10 text-xs font-semibold rounded-full transition-colors ${
                  activeTab === "en"
                    ? "bg-leaf/20 text-leaf border border-leaf/40 font-bold"
                    : "text-ivory/60 hover:text-ivory"
                }`}
              >
                English Specification
              </button>
              <button
                type="button"
                role="tab"
                id="tab-am"
                aria-selected={activeTab === "am"}
                aria-controls="panel-am"
                onClick={() => setActiveTab("am")}
                className={`py-2 px-4 min-h-10 text-xs font-semibold rounded-full transition-colors ${
                  activeTab === "am"
                    ? "bg-leaf/20 text-leaf border border-leaf/40 font-bold"
                    : "text-ivory/60 hover:text-ivory"
                }`}
              >
                የአማርኛ መረጃ (Amharic)
              </button>
            </div>

            {activeTab === "en" ? (
              <div id="panel-en" role="tabpanel" aria-labelledby="tab-en" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="plant-name-en" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                      Common Name (English) *
                    </label>
                    <input
                      ref={nameEnInputRef}
                      id="plant-name-en"
                      type="text"
                      aria-required="true"
                      aria-invalid={Boolean(nameError)}
                      aria-describedby={nameError ? "plant-name-en-error" : undefined}
                      placeholder="e.g. Fiddle Leaf Fig"
                      value={nameEn}
                      onChange={(e) => {
                        setNameEn(e.target.value);
                        if (nameError && e.target.value.trim()) {
                          setNameError(null);
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-full bg-forest/40 border text-ivory text-sm focus:outline-none focus:border-leaf min-h-11 ${
                        nameError ? "border-red-400" : "border-ivory/20"
                      }`}
                    />
                    {nameError && (
                      <p id="plant-name-en-error" className="mt-1.5 text-xs text-red-300 flex items-center gap-1.5">
                        <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{nameError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="plant-botanical-name" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                      Botanical / Latin Name (Italian Nomenclature)
                    </label>
                    <input
                      id="plant-botanical-name"
                      type="text"
                      placeholder="e.g. Ficus lyrata"
                      value={botanicalName}
                      onChange={(e) => setBotanicalName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-sm italic focus:outline-none focus:border-leaf min-h-11"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="plant-description-en" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                    Description & Placement Trait (English)
                  </label>
                  <textarea
                    id="plant-description-en"
                    rows={3}
                    placeholder="Describe growth habit, foliage shape, and ideal interior aesthetic..."
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-forest/40 border border-ivory/20 text-ivory text-sm focus:outline-none focus:border-leaf"
                  />
                </div>
              </div>
            ) : (
              <div id="panel-am" role="tabpanel" aria-labelledby="tab-am" className="space-y-4">
                <div>
                  <label htmlFor="plant-name-am" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                    የተክሉ መጠሪያ ስም (Amharic Common Name)
                  </label>
                  <input
                    id="plant-name-am"
                    type="text"
                    placeholder="ለምሳሌ፡ ቅጠለ በለስ"
                    value={nameAm}
                    onChange={(e) => setNameAm(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-sm focus:outline-none focus:border-leaf min-h-11"
                  />
                </div>

                <div>
                  <label htmlFor="plant-description-am" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                    የተክሉ ማብራሪያና አቀማመጥ (Amharic Description)
                  </label>
                  <textarea
                    id="plant-description-am"
                    rows={3}
                    placeholder="ስለ ተክሉ አጭር መግለጫ እና በቤት ውስጥ ስለሚኖረው ውበት እዚህ ያስገቡ..."
                    value={descriptionAm}
                    onChange={(e) => setDescriptionAm(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-forest/40 border border-ivory/20 text-ivory text-sm focus:outline-none focus:border-leaf"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Comprehensive Botanical Care Guide */}
          <div className="pt-4 border-t border-ivory/10 space-y-4">
            <div>
              <span className="text-xs font-mono uppercase text-leaf font-bold block">
                Botanical Care Guide & Characteristics
              </span>
              <span className="text-[11px] font-mono text-ivory/50 text-pretty">
                These care attributes pop up on the customer plant details page
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="plant-light" className="text-xs font-mono text-ivory/70 uppercase mb-1 flex items-center gap-2">
                  <Sun className="size-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>Light Requirements</span>
                </label>
                <input
                  id="plant-light"
                  type="text"
                  placeholder="e.g. Bright indirect light"
                  value={light}
                  onChange={(e) => setLight(e.target.value)}
                  className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-10"
                />
              </div>

              <div>
                <label htmlFor="plant-water" className="text-xs font-mono text-ivory/70 uppercase mb-1 flex items-center gap-2">
                  <Droplets className="size-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>Watering Cadence</span>
                </label>
                <input
                  id="plant-water"
                  type="text"
                  placeholder="e.g. Every 7–10 days when topsoil is dry"
                  value={water}
                  onChange={(e) => setWater(e.target.value)}
                  className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="plant-difficulty" className="text-xs font-mono text-ivory/70 uppercase mb-1 flex items-center gap-2">
                  <HeartHandshake className="size-3.5 text-leaf shrink-0" aria-hidden="true" />
                  <span>Care Difficulty / Level</span>
                </label>
                <input
                  id="plant-difficulty"
                  type="text"
                  placeholder="e.g. Beginner friendly / Easy care"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-10"
                />
              </div>

              <div>
                <label htmlFor="plant-pet-safety" className="text-xs font-mono text-ivory/70 uppercase mb-1 flex items-center gap-2">
                  <Sparkles className="size-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  <span>Safety & Acclimatization Snippet</span>
                </label>
                <input
                  id="plant-pet-safety"
                  type="text"
                  placeholder="e.g. Indoor Safe · Acclimatized to 2,350M Elevation"
                  value={petSafety}
                  onChange={(e) => setPetSafety(e.target.value)}
                  className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-10"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Pricing, Stock Status & Category */}
          <div className="pt-4 border-t border-ivory/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="plant-price-etb" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                Base Starting Price (ETB) *
              </label>
              <input
                id="plant-price-etb"
                type="number"
                min="0"
                step="50"
                required
                value={priceEtb}
                onChange={(e) => setPriceEtb(Number(e.target.value))}
                className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-sm font-mono font-bold text-leaf tabular-nums focus:outline-none focus:border-leaf min-h-11"
              />
            </div>

            <div>
              <label htmlFor="plant-stock-status" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                Stock Availability
              </label>
              <select
                id="plant-stock-status"
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as any)}
                className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-11"
              >
                <option value="in_stock" className="bg-[#071B14] text-ivory">In Stock (በክምችት አለ)</option>
                <option value="ask" className="bg-[#071B14] text-ivory">Ask Nursery (ያረጋግጡ)</option>
                <option value="seasonal" className="bg-[#071B14] text-ivory">Seasonal (ወቅታዊ)</option>
                <option value="out" className="bg-[#071B14] text-ivory">Out of Stock (አልቋል)</option>
              </select>
            </div>

            <div>
              <label htmlFor="plant-category" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                Plant Category
              </label>
              <select
                id="plant-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-11"
              >
                <option value="Indoor Plants" className="bg-[#071B14] text-ivory">Indoor Plants</option>
                <option value="Low Light Plants" className="bg-[#071B14] text-ivory">Low Light Plants</option>
                <option value="Succulents & Cacti" className="bg-[#071B14] text-ivory">Succulents & Cacti</option>
                <option value="Balcony & Outdoor" className="bg-[#071B14] text-ivory">Balcony & Outdoor</option>
                <option value="Flowering Highland" className="bg-[#071B14] text-ivory">Flowering Highland</option>
              </select>
            </div>

            <div>
              <label htmlFor="plant-size-note" className="block text-xs font-mono text-ivory/70 uppercase mb-1">
                Specimen Height / Size
              </label>
              <input
                id="plant-size-note"
                type="text"
                placeholder="e.g. 40–60 cm"
                value={sizeNote}
                onChange={(e) => setSizeNote(e.target.value)}
                className="w-full px-4 py-2 rounded-full bg-forest/40 border border-ivory/20 text-ivory text-xs focus:outline-none focus:border-leaf min-h-11"
              />
            </div>
          </div>

          {/* Section 5: Size & Pot Variants Manager */}
          <div className="pt-4 border-t border-ivory/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="min-w-0">
                <span className="text-xs font-mono uppercase text-ivory/70 block">
                  Size & Pot Variants (Optional)
                </span>
                <span className="text-[11px] font-mono text-ivory/50 text-pretty">
                  Allows customers to choose tabletop, medium, or large floor specimens
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-full bg-forest/60 hover:bg-forest text-leaf text-xs font-semibold border border-ivory/15 transition-colors shrink-0"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>Add size variant</span>
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, i) => (
                <div
                  key={i}
                  className="bg-forest/30 border border-ivory/15 rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1 w-full">
                    <div>
                      <label htmlFor={`variant-${i}-name`} className="block sm:sr-only text-[10px] font-mono text-ivory/50 uppercase mb-1">
                        Tier Name
                      </label>
                      <input
                        id={`variant-${i}-name`}
                        type="text"
                        placeholder="Size name (e.g. Tabletop)"
                        value={v.nameEn}
                        onChange={(e) => handleUpdateVariant(i, "nameEn", e.target.value)}
                        className="w-full px-3 py-2 rounded-full bg-forest/50 border border-ivory/15 text-xs text-ivory min-h-10"
                      />
                    </div>
                    <div>
                      <label htmlFor={`variant-${i}-height`} className="block sm:sr-only text-[10px] font-mono text-ivory/50 uppercase mb-1">
                        Height Range
                      </label>
                      <input
                        id={`variant-${i}-height`}
                        type="text"
                        placeholder="Height (e.g. 30–45 cm)"
                        value={v.heightRange || ""}
                        onChange={(e) => handleUpdateVariant(i, "heightRange", e.target.value)}
                        className="w-full px-3 py-2 rounded-full bg-forest/50 border border-ivory/15 text-xs text-ivory min-h-10"
                      />
                    </div>
                    <div>
                      <label htmlFor={`variant-${i}-price`} className="block sm:sr-only text-[10px] font-mono text-ivory/50 uppercase mb-1">
                        Price (ETB)
                      </label>
                      <input
                        id={`variant-${i}-price`}
                        type="number"
                        placeholder="Price (ETB)"
                        value={v.priceEtb}
                        onChange={(e) => handleUpdateVariant(i, "priceEtb", Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-full bg-forest/50 border border-ivory/15 text-xs font-mono font-semibold text-leaf tabular-nums min-h-10"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveVariant(i)}
                    className="size-10 rounded-full text-red-300 hover:text-red-100 hover:bg-red-950/40 transition-colors self-end sm:self-center flex items-center justify-center shrink-0"
                    title="Remove variant"
                    aria-label={`Remove variant ${v.nameEn || i + 1}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-ivory/10 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <Link
              href="/admin/plants"
              className="px-5 py-2.5 rounded-full border border-ivory/20 text-xs font-semibold text-ivory/70 hover:text-ivory transition-colors min-h-11 flex items-center justify-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-leaf text-white text-xs font-heading font-bold hover:bg-leaf/90 transition-colors shadow-md disabled:opacity-50 min-h-11"
            >
              {saving ? (
                <>
                  <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <Save className="size-4" aria-hidden="true" />
                  <span>Create Specimen</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CreatePlantPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <RefreshCw className="size-8 text-leaf animate-spin" aria-hidden="true" />
          <p className="text-sm font-mono text-ivory/60">Loading new specimen registration...</p>
        </div>
      }
    >
      <PlantCreateClient />
    </Suspense>
  );
}

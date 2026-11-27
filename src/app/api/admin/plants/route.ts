import { NextResponse } from "next/server";
import { adminGetAllPlants, adminCreatePlant } from "@/lib/plants";

export async function GET() {
  try {
    const plants = await adminGetAllPlants();
    return NextResponse.json({ success: true, plants });
  } catch (err: any) {
    if (err.name === "AuthError") {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("Admin plants API error:", err);
    return NextResponse.json({ error: "Failed to fetch plants" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      nameEn,
      nameAm,
      botanicalName,
      priceEtb,
      stockStatus,
      sizeNote,
      category,
      imageUrl,
      images,
      descriptionEn,
      descriptionAm,
      light,
      water,
      difficulty,
      variants,
    } = body;

    if (!nameEn) {
      return NextResponse.json({ error: "English plant name is required" }, { status: 400 });
    }

    const plant = await adminCreatePlant({
      nameEn,
      nameAm: nameAm || null,
      botanicalName: botanicalName || null,
      priceEtb: Number(priceEtb || 0),
      stockStatus: stockStatus || "in_stock",
      sizeNote: sizeNote || "30–50 cm",
      category: category || "Indoor Plants",
      imageUrl: imageUrl || images?.[0]?.url || "https://images.unsplash.com/photo-1614594975525-e45190c55d0b",
      images: images || [],
      descriptionEn: descriptionEn || "",
      descriptionAm: descriptionAm || "",
      light: light || "Bright indirect",
      water: water || "Every 7–10 days",
      difficulty: difficulty || "Easy care",
      variants: variants || [],
    });

    return NextResponse.json({ success: true, plant });
  } catch (err: any) {
    if (err.name === "AuthError") {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("Admin create plant API error:", err);
    return NextResponse.json({ error: err.message || "Failed to create plant" }, { status: 500 });
  }
}

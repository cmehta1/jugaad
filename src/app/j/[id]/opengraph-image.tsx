import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { categoryOf } from "@/lib/categories";

export const alt = "A jugaad from Jugaad.fyi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data } = await supabase
    .from("jugaads")
    .select("title, category, upvotes, submitter_name")
    .eq("id", id)
    .maybeSingle();

  const title = data?.title ?? "Har mushkil ka desi hal";
  const category = categoryOf(data?.category ?? "rozmarra");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: `linear-gradient(135deg, ${category.from}, ${category.to})`,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              background: "#fff",
              color: "#1a1240",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 30,
              fontWeight: 800,
              display: "flex",
            }}
          >
            jugaad.fyi
          </div>
          <div style={{ color: "rgba(255,255,255,.92)", fontSize: 30, fontWeight: 700, display: "flex" }}>
            {category.emoji} {category.label}
          </div>
        </div>

        <div
          style={{
            color: "#fff",
            fontSize: title.length > 55 ? 68 : 86,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: -2,
            display: "flex",
            textShadow: "0 4px 24px rgba(0,0,0,.28)",
          }}
        >
          {title}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 24, color: "#fff", fontSize: 30 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>🔧 {data?.upvotes ?? 0} upvotes</div>
          <div style={{ display: "flex", opacity: 0.85 }}>by {data?.submitter_name ?? "Jugaad.fyi"}</div>
        </div>
      </div>
    ),
    size
  );
}

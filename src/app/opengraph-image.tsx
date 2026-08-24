import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";

export const alt = "Jugaad.fyi — every Indian problem already has a desi fix";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The card people see when they paste jugaad.fyi itself into WhatsApp — which
 * is the link most likely to be shared. Individual jugaads have their own.
 *
 * The count is read live rather than hardcoded, so the card stays honest as
 * the collection grows.
 */
export default async function OgImage() {
  let total = 132;
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data } = await supabase.rpc("count_jugaads", { q: "", cat: null });
    if (data) total = Number(data);
  } catch {
    // A share card must never fail to render; the fallback is close enough.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 68,
          background: "linear-gradient(135deg, #FF7A18 0%, #E0218A 52%, #7B2FF7 100%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* The block-print border from the site's own header. */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 18,
            display: "flex",
            background:
              "repeating-linear-gradient(90deg, #FFB800 0 26px, transparent 26px 44px)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              background: "#fff",
              color: "#1a1240",
              padding: "12px 26px",
              borderRadius: 999,
              fontSize: 34,
              fontWeight: 800,
              display: "flex",
            }}
          >
            jugaad.fyi
          </div>
          <div style={{ color: "rgba(255,255,255,.9)", fontSize: 32, fontWeight: 700, display: "flex" }}>
            हर मुश्किल का देसी हल
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              color: "#fff",
              fontSize: 92,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -3,
              display: "flex",
              textShadow: "0 4px 28px rgba(0,0,0,.3)",
            }}
          >
            What problem are you facing?
          </div>
          <div style={{ color: "rgba(255,255,255,.92)", fontSize: 36, display: "flex" }}>
            {total} jugaads from Indian homes. Free, no signup.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22, color: "#fff", fontSize: 30 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>🔧 power cut</div>
          <div style={{ display: "flex", fontWeight: 700 }}>🚿 leaking tap</div>
          <div style={{ display: "flex", fontWeight: 700 }}>🌦️ garmi</div>
          <div style={{ display: "flex", fontWeight: 700 }}>💰 paisa bachao</div>
        </div>
      </div>
    ),
    size
  );
}

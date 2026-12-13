import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "workcalculator — คำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์อัจฉริยะ";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(
    join(process.cwd(), "public", "logo-light.png")
  );
  const logoDataUri = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background:
            "linear-gradient(135deg, #d8eeff 0%, #f4faff 48%, #c7e6fd 100%)",
          overflow: "hidden",
        }}
      >
        {/* Subtle luminous grid accents matching the brand graphic */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(14, 165, 233, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(14, 165, 233, 0.14) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Top-right & bottom-left soft ocean glow */}
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-80px",
            width: "420px",
            height: "420px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(2,132,199,0.28) 0%, rgba(2,132,199,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-140px",
            left: "-100px",
            width: "460px",
            height: "460px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(3,105,161,0.25) 0%, rgba(3,105,161,0) 70%)",
          }}
        />

        {/* Center crisp luminous card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "56px 76px",
            borderRadius: "36px",
            background: "rgba(255, 255, 255, 0.78)",
            border: "2px solid rgba(255, 255, 255, 0.92)",
            boxShadow: "0 24px 60px rgba(3, 105, 161, 0.16)",
          }}
        >
          <img
            src={logoDataUri}
            alt="workcalculator"
            width={680}
            height={190}
            style={{
              objectFit: "contain",
            }}
          />

          <div
            style={{
              marginTop: "28px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "24px",
              fontWeight: 600,
              color: "#0c3559",
              letterSpacing: "0.01em",
            }}
          >
            <span>Part-Time Hours &amp; Smart Payroll Calculator</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

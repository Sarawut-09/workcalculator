import type { Metadata, Viewport } from "next";
import { Inter, Sarabun } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sarabun",
  display: "swap",
});

export const metadata: Metadata = {
  title: "work calculator | ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ",
  description:
    "เว็บแอปพลิเคชันคำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์อัจฉริยะ รองรับกะข้ามคืน หักเวลาพักอัตโนมัติ OT ส่งออก Excel/CSV และพิมพ์รายงาน PDF",
};

export const viewport: Viewport = {
  themeColor: "#0369a1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${inter.variable} ${sarabun.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f3f7fc] text-[#0f1f38] selection:bg-[#0284c7]/20 selection:text-[#0369a1]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

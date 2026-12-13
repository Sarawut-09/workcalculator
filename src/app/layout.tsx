import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

const APP_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://work-calculator-khaki.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "work calculator | ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ",
  description:
    "เว็บแอปคำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์อัจฉริยะ รองรับกะข้ามคืน หักเวลาพักอัตโนมัติ OT ส่งออก Excel และพิมพ์รายงาน PDF",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/logo.jpg", type: "image/jpeg" },
    ],
    apple: [{ url: "/logo.jpg" }],
  },
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: APP_URL,
    siteName: "work calculator",
    title: "work calculator | ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ",
    description:
      "คำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์แม่นยำระดับนาที รองรับกะข้ามคืน OT ส่งออก Excel และพิมพ์ PDF",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "work calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "work calculator | ระบบบันทึกชั่วโมงและคำนวณรายได้อัจฉริยะ",
    description:
      "คำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์แม่นยำระดับนาที รองรับกะข้ามคืน OT ส่งออก Excel และพิมพ์ PDF",
    images: ["/og-image.jpg"],
  },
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
      className={`${plusJakarta.variable} ${ibmPlexThai.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f3f7fc] text-[#0f1f38] selection:bg-[#0284c7]/20 selection:text-[#0369a1]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

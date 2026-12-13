import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-thai",
  display: "swap",
});

const SITE_URL = "https://work-calculator-khaki.vercel.app";
const SITE_TITLE = "workcalculator — คำนวณชั่วโมงทำงานและรายได้พาร์ทไทม์อัจฉริยะ";
const SITE_DESCRIPTION =
  "บันทึกเวลาเข้า-ออกงาน หักพักอัตโนมัติ คำนวณ OT และสรุปรายได้รายเดือน-รายปีอย่างแม่นยำ ใช้งานลื่นไหลทั้งคอมพิวเตอร์ iPad และมือถือ";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | workcalculator",
  },
  description: SITE_DESCRIPTION,
  applicationName: "workcalculator",
  openGraph: {
    type: "website",
    locale: "th_TH",
    url: SITE_URL,
    siteName: "workcalculator",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#062849",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${plusJakartaSans.variable} ${ibmPlexSansThai.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#eef4fb] text-[#0c1b33] selection:bg-[#0284c7]/20 selection:text-[#0369a1]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

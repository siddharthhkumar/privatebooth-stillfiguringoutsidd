import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "privatebooth · @stillfiguringoutsidd",
  description: "privatebooth — see yourself differently. a personal, filter-free photobooth. no uploads stored · no retouching · just you.",
  openGraph: {
    title: "privatebooth · @stillfiguringoutsidd",
    description: "real moments, no retouching. a private photobooth experience.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "privatebooth · @stillfiguringoutsidd",
    description: "real moments, no retouching.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#faf8f4",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Playfair_Display,
  Pacifico,
  Bebas_Neue,
  Montserrat,
  Dancing_Script,
  Oswald,
  DynaPuff,
} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dynapuff = DynaPuff({
  variable: "--font-dynapuff",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Photobooth",
  description: "Capture four photos, customize your photostrip with filters and stickers, and export as high-quality images.",
  openGraph: {
    title: "Photobooth",
    description: "Capture four photos, customize your photostrip with filters and stickers, and export as high-quality images.",
    type: "website",
    siteName: "Photobooth",
    images: [
      {
        url: "/og-image.png",
        width: 1456,
        height: 838,
        alt: "Photobooth - Capture cosmic moments with playful filters and stickers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Photobooth",
    description: "Capture four photos, customize your photostrip with filters and stickers, and export as high-quality images.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} ${pacifico.variable} ${bebasNeue.variable} ${montserrat.variable} ${dancingScript.variable} ${oswald.variable} ${dynapuff.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

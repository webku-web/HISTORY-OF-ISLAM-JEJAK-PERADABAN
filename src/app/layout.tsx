import type { Metadata, Viewport } from "next";
import { BgmProvider } from "@/components/BgmProvider";
import { FullscreenManager } from "@/components/FullscreenManager";
import { GlobalUiClickSfx } from "@/components/GlobalUiClickSfx";
import { OrientationGuard } from "@/components/OrientationGuard";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "HISTORY OF ISLAM: JEJAK PERADABAN — Game Edukasi SKI MA Kelas XI",
  description:
    "Game edukasi RPG 16-bit Sejarah Kebudayaan Islam (SKI) Kelas XI MA tentang Peradaban Daulah Abbasiyah, Bayt al-Hikmah, Sains, Ilmu Agama, dan Nilai Islam Moderat (Wasathiyah).",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Jejak Peradaban",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#123B32",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-deep-green text-parchment font-sans selection:bg-gold selection:text-deep-green">
        <BgmProvider />
        <GlobalUiClickSfx />
        <FullscreenManager />
        <OrientationGuard />
        {children}
      </body>
    </html>
  );
}

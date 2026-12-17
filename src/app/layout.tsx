import type { Metadata, Viewport } from "next";
import { OrientationGuard } from "@/components/OrientationGuard";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "HISTORY OF ISLAM: JEJAK PERADABAN — Game Edukasi SKI MA Kelas XI",
  description:
    "Game edukasi RPG 16-bit Sejarah Kebudayaan Islam (SKI) Kelas XI MA tentang Peradaban Daulah Abbasiyah, Bayt al-Hikmah, Sains, Ilmu Agama, dan Nilai Islam Moderat (Wasathiyah).",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-deep-green text-parchment font-sans selection:bg-gold selection:text-deep-green">
        <OrientationGuard />
        {children}
      </body>
    </html>
  );
}

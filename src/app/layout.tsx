import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "History of Islam - Jejak Peradaban",
  description:
    "Game edukasi platformer 2D Sejarah Kebudayaan Islam (SKI) MA Kelas XI tentang peradaban dan ilmu pengetahuan Islam masa Daulah Abbasiyah dengan nilai Islam Moderat (Wasathiyah).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-deep-green text-parchment font-sans selection:bg-gold selection:text-deep-green">
        {children}
      </body>
    </html>
  );
}

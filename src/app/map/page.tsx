import { Suspense } from "react";
import { WorldMapView } from "@/components/WorldMapView";

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-[100dvh] w-screen items-center justify-center bg-[#1A130C]">
          <div className="pixel-panel px-6 py-4">
            <p className="font-pixel text-xs text-[#D5A64A]">
              MEMUAT PETA PERJALANAN PERADABAN...
            </p>
          </div>
        </main>
      }
    >
      <WorldMapView />
    </Suspense>
  );
}

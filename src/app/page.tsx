import { BaseLayout } from "@/components/layout/base-layout";
import { PhotoCard } from "@/components/ui/photo-card";

export default function Home() {
  return (
    <BaseLayout>
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-blush-500">Photobooth</h1>
        <p className="text-gray-600">
          Capture moments with Pinterest-style photo cards.
        </p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <PhotoCard
            src="https://placehold.co/300x400/f5e6e8/333333?text=Photo+1"
            alt="Sample photo 1"
            title="Blush Moments"
          />
          <PhotoCard
            src="https://placehold.co/300x400/e8f0e6/333333?text=Photo+2"
            alt="Sample photo 2"
            title="Sage Dreams"
          />
          <PhotoCard
            src="https://placehold.co/300x400/e8e6f5/333333?text=Photo+3"
            alt="Sample photo 3"
            title="Lavender Vibes"
          />
        </div>
      </div>
    </BaseLayout>
  );
}

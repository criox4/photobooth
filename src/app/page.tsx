import { BaseLayout } from "@/components/layout/base-layout";
import { NeonButton } from "@/components/ui/neon-button";
import { KawaiiCharacter } from "@/components/ui/kawaii-character";
import Link from "next/link";

export default function Home() {
  return (
    <BaseLayout>
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
        {/* Kawaii mascot */}
        <KawaiiCharacter expression="excited" size="lg" />

        {/* Main heading with neon glow */}
        <h1
          className="text-6xl md:text-8xl font-bold text-white"
          style={{
            fontFamily: 'var(--font-dynapuff)',
            textShadow: '0 0 20px oklch(0.6 0.25 350 / 0.5), 0 0 40px oklch(0.5 0.2 350 / 0.3)',
          }}
        >
          Photobooth
        </h1>

        {/* Tagline */}
        <p
          className="text-xl md:text-2xl max-w-md"
          style={{ color: 'oklch(0.9 0.02 280 / 0.7)' }}
        >
          Capture cosmic moments with playful filters and stickers
        </p>

        {/* CTA button */}
        <Link href="/capture">
          <NeonButton variant="rainbow" size="lg">
            Start Capturing
          </NeonButton>
        </Link>
      </div>
    </BaseLayout>
  );
}

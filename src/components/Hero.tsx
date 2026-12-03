import { HeroSlideshow } from "@/components/HeroSlideshow";
import { hero } from "@/lib/copy";
import { heroPhotos } from "@/lib/media";

export function Hero() {
  return (
    <section
      id="top"
      className="relative min-h-dvh overflow-hidden bg-ink text-paper"
    >
      <HeroSlideshow
        photos={heroPhotos}
        headline={hero.headline}
        body={hero.body}
      />
    </section>
  );
}

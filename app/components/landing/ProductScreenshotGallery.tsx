import Image from "next/image";
import AmbientBackground from "@/app/components/landing/AmbientBackground";

export type ProductScreenshot = {
  title: string;
  description: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

type ProductScreenshotGalleryProps = {
  eyebrow: string;
  title: string;
  description: string;
  screenshots: ProductScreenshot[];
};

export default function ProductScreenshotGallery({
  eyebrow,
  title,
  description,
  screenshots,
}: ProductScreenshotGalleryProps) {
  return (
    <section className="relative isolate overflow-hidden border-y border-border/30 py-16 md:py-20">
      <AmbientBackground variant="subtle" />
      <div className="container relative z-10 mx-auto px-6">
        <div className="mx-auto mb-8 max-w-2xl text-center md:mb-10">
          <p className="mb-3 text-sm font-medium tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
          <h2 className="mb-4 text-3xl font-display leading-[1.15] md:text-4xl">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {screenshots.map((screenshot) => (
            <article
              key={screenshot.src}
              className="overflow-hidden rounded-2xl border border-border/50 bg-card/70 p-3 shadow-[var(--shadow-card)] md:p-4"
            >
              <div className="overflow-hidden rounded-xl border border-border/30 bg-background/80">
                <Image
                  src={screenshot.src}
                  alt={screenshot.alt}
                  width={screenshot.width}
                  height={screenshot.height}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="h-auto w-full"
                />
              </div>
              <div className="px-1 pb-1 pt-4">
                <h3 className="font-display text-lg font-semibold">
                  {screenshot.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {screenshot.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

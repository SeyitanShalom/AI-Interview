type AmbientBackgroundProps = {
  variant?: "hero" | "section" | "subtle";
};

const variantStyles = {
  hero: "bg-[radial-gradient(ellipse_at_16%_20%,hsl(183_100%_32%/0.14)_0%,transparent_48%),radial-gradient(ellipse_at_86%_76%,hsl(195_85%_55%/0.09)_0%,transparent_42%)]",
  section:
    "bg-[radial-gradient(ellipse_at_12%_26%,hsl(183_100%_32%/0.1)_0%,transparent_42%),radial-gradient(ellipse_at_88%_70%,hsl(195_85%_55%/0.07)_0%,transparent_40%)]",
  subtle:
    "bg-[radial-gradient(ellipse_at_80%_18%,hsl(183_100%_32%/0.07)_0%,transparent_44%),radial-gradient(ellipse_at_16%_82%,hsl(195_85%_55%/0.05)_0%,transparent_40%)]",
};

export default function AmbientBackground({
  variant = "section",
}: AmbientBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${variantStyles[variant]}`}
    />
  );
}

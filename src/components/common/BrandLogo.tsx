import Image from "next/image";

type BrandLogoSize = "sm" | "md" | "lg";
type BrandLogoVariant = "light" | "dark";

interface BrandLogoProps {
  size?: BrandLogoSize;
  variant?: BrandLogoVariant;
  priority?: boolean;
  className?: string;
}

const heightClasses: Record<BrandLogoSize, string> = {
  sm: "h-9",
  md: "h-11",
  lg: "h-12",
};

/**
 * Shared Dfivee Connect brand lockup rendered from the official trimmed logo asset.
 */
export default function BrandLogo({
  size = "md",
  variant = "light",
  priority = false,
  className = "",
}: BrandLogoProps) {
  const image = (
    <Image
      src="/logo/d5-connect-logo.png"
      alt="Dfivee Connect — The Talent Hunter"
      width={1087}
      height={382}
      priority={priority}
      className={`w-auto object-contain ${heightClasses[size]}`}
    />
  );

  if (variant === "dark") {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-3 py-1.5 shadow-sm ${className}`}
      >
        {image}
      </span>
    );
  }

  return (
    <span className={`inline-flex shrink-0 items-center ${className}`}>
      {image}
    </span>
  );
}


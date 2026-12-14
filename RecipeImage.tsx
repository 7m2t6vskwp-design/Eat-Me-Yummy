import { useEffect, useState } from "react";
import { CATEGORY_EMOJI } from "../data/constants";

/** Shows the recipe photo and a soft placeholder if the URL is empty or broken. */
export function RecipeImage({ src, category, alt = "" }: { src: string; category: string; alt?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <span className="image-fallback" role={alt ? "img" : undefined} aria-label={alt || undefined}>
        {CATEGORY_EMOJI[category] ?? "🍽️"}
      </span>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

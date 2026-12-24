import { Star } from "lucide-react";

export default function Stars({ value = 0, size = 16 }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span className="store-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} fill={star <= rating ? "currentColor" : "none"} aria-hidden="true" />
      ))}
    </span>
  );
}

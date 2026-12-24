import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products.data";

export default function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#DCE7F3] bg-white shadow-[0_8px_28px_rgba(15,39,70,0.045)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[#B9D7F5] hover:shadow-[0_18px_38px_rgba(15,39,70,0.1)] motion-reduce:transition-none ${
        compact ? "sm:flex-row sm:items-center" : ""
      }`}
    >
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#ffffff_0%,#f3f8ff_75%)] ${
          compact
            ? "aspect-[16/8] w-full shrink-0 p-4 sm:aspect-square sm:w-36 sm:p-3"
            : "aspect-[1.65/1] w-full p-5 sm:aspect-[1.7/1] sm:p-7"
        }`}
      >
        <Image
          alt={product.images.card.alt}
          className="object-contain transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none"
          fill
          unoptimized={/^https:\/\//i.test(product.images.card.src)}
          sizes={
            compact
              ? "(min-width: 640px) 144px, 100vw"
              : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          }
          src={product.images.card.src}
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/90 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#44617E] shadow-sm sm:left-5 sm:top-5">
          {product.category}
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col p-5 sm:p-6 ${
          compact ? "sm:py-5" : ""
        }`}
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1685E8]">
          {product.tagline}
        </p>
        <h3 className="mb-2 text-xl font-semibold leading-tight tracking-[-0.035em] text-[#111827] sm:text-[22px]">
          {product.name}
        </h3>
        <p
          className={`mb-5 text-sm leading-6 text-[#64748B] ${
            compact ? "line-clamp-2" : "line-clamp-3"
          }`}
        >
          {product.shortDescription}
        </p>
        <Link
          aria-label={`Explore ${product.name}`}
          className="group/link mt-auto inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
          href={`/products/${product.slug}`}
        >
          Explore product
          <svg
            aria-hidden="true"
            className="h-4 w-4 fill-none stroke-current transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none"
            viewBox="0 0 16 16"
          >
            <path
              d="M2.5 8h10m-4.5-4.5L12.5 8 8 12.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}

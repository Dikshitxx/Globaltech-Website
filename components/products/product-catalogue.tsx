"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/products/product-card";
import type { Product } from "@/data/products.data";

const pageSizeOptions = [3, 6];

export default function ProductCatalogue({
  products,
}: {
  products: Product[];
}) {
  const categories = [...new Set(products.map((product) => product.category))];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Products");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);

  const filteredProducts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return products.filter((product) => {
      if (category !== "All Products" && product.category !== category) {
        return false;
      }

      if (!searchTerm) return true;

      const searchableContent = [
        product.name,
        product.category,
        product.tagline,
        product.shortDescription,
        product.description,
        ...product.keywords,
        ...product.features.flatMap((feature) => [
          feature.title,
          feature.description,
          ...feature.details,
        ]),
      ]
        .join(" ")
        .toLowerCase();

      return searchableContent.includes(searchTerm);
    });
  }, [category, products, query]);

  const pageCount = Math.ceil(filteredProducts.length / pageSize);
  const visibleProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );
  const hasActiveFilters = query.trim().length > 0 || category !== "All Products";

  const clearFilters = () => {
    setQuery("");
    setCategory("All Products");
    setPage(1);
  };

  return (
    <section aria-labelledby="product-catalogue-heading" className="scroll-mt-24">
      <div className="mx-auto max-w-[1240px] px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10 lg:pb-24">
        <div className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
              Find your fit
            </p>
            <h2
              className="mb-2 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl"
              id="product-catalogue-heading"
            >
              Explore the product range
            </h2>
            <p className="m-0 max-w-2xl text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
              Search by product, business need, or category to find the right
              place to start.
            </p>
          </div>

          <label className="relative block w-full lg:w-[340px]">
            <span className="sr-only">Search products</span>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 fill-none stroke-[#64748B]"
              viewBox="0 0 24 24"
            >
              <circle cx="10.8" cy="10.8" r="6.8" strokeWidth="1.7" />
              <path d="m16 16 4.5 4.5" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
            <input
              className="min-h-12 w-full rounded-full border border-[#D5E0EC] bg-white pl-12 pr-5 text-sm text-[#0F172A] outline-none transition-[border-color,box-shadow] placeholder:text-[#8797AA] focus:border-[#1685E8] focus:ring-4 focus:ring-[#1685E8]/10"
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              type="search"
              value={query}
            />
          </label>
        </div>

        <div className="mb-6 flex flex-wrap gap-2" aria-label="Product categories">
          {["All Products", ...categories].map((filter) => {
            const active = category === filter;

            return (
              <button
                aria-pressed={active}
                className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] ${
                  active
                    ? "border-[#087BEE] bg-[#087BEE] text-white"
                    : "border-[#DCE5F0] bg-white text-[#52647D] hover:border-[#A9C9EB] hover:text-[#087BEE]"
                }`}
                key={filter}
                onClick={() => {
                  setCategory(filter);
                  setPage(1);
                }}
                type="button"
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EAF2] pb-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#64748B]">
            <p aria-live="polite" className="m-0">
              {filteredProducts.length === 1
                ? "1 product"
                : `${filteredProducts.length} products`}
            </p>
            {category !== "All Products" && (
              <span className="rounded-full bg-[#EAF3FF] px-2.5 py-1 text-xs font-semibold text-[#087BEE]">
                {category}
              </span>
            )}
            {hasActiveFilters && (
              <button
                className="min-h-9 rounded px-2 text-xs font-semibold text-[#087BEE] underline underline-offset-2 hover:text-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                onClick={clearFilters}
                type="button"
              >
                Clear filters
              </button>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
            <span>Show</span>
            <select
              className="min-h-9 rounded-lg border border-[#DCE5F0] bg-white px-2 text-sm text-[#0F172A] outline-none focus:border-[#1685E8] focus:ring-2 focus:ring-[#1685E8]/15"
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              value={pageSize}
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span>per page</span>
          </label>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-[22px] border border-dashed border-[#C7D6E6] bg-white/70 px-6 py-14 text-center">
            <p className="mb-2 text-lg font-semibold tracking-[-0.02em] text-[#111827]">
              No products match that search.
            </p>
            <p className="mb-5 text-sm leading-6 text-[#64748B]">
              Try another product name, keyword, or category.
            </p>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
              onClick={clearFilters}
              type="button"
            >
              Clear search and filters
            </button>
          </div>
        )}

        {pageCount > 1 && (
          <nav
            aria-label="Product catalogue pages"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#DCE5F0] bg-white px-4 text-sm font-semibold text-[#52647D] transition-colors hover:border-[#A9C9EB] hover:text-[#087BEE] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              <span aria-hidden="true">←</span> Previous
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  aria-current={page === pageNumber ? "page" : undefined}
                  aria-label={`Page ${pageNumber}`}
                  className={`grid h-10 w-10 place-items-center rounded-full border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] ${
                    page === pageNumber
                      ? "border-[#087BEE] bg-[#087BEE] text-white"
                      : "border-[#DCE5F0] bg-white text-[#52647D] hover:border-[#A9C9EB] hover:text-[#087BEE]"
                  }`}
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  type="button"
                >
                  {pageNumber}
                </button>
              ),
            )}
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#DCE5F0] bg-white px-4 text-sm font-semibold text-[#52647D] transition-colors hover:border-[#A9C9EB] hover:text-[#087BEE] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={page === pageCount}
              onClick={() =>
                setPage((current) => Math.min(pageCount, current + 1))
              }
              type="button"
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}

import type { Product } from "@/data/products.data";

export function getProductDemoHref(product?: Product) {
  const destination = "/contact";
  return product
    ? `${destination}?product=${encodeURIComponent(product.slug)}#demo`
    : `${destination}#demo`;
}

export default function ProductDemoLink({
  children,
  product,
  className,
}: {
  children: import("react").ReactNode;
  product?: Product;
  className: string;
}) {
  return (
    <a
      className={className}
      href={getProductDemoHref(product)}
    >
      {children}
    </a>
  );
}

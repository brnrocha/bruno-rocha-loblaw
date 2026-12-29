"use client";

import { useProducts } from "@/hooks/useProducts";
import { ProductGrid } from "./ProductGrid";

export function ProductListing() {
  const state = useProducts();

  switch (state.status) {
    case "loading":
      return <p role="status">Loading products…</p>;
    case "error":
      return <p role="alert">Products could not be loaded.</p>;
    case "ready":
      return <ProductGrid products={state.products} />;
  }
}

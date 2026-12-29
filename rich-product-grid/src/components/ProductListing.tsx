"use client";

import { useSearchParams } from "next/navigation";
import { useProducts } from "@/hooks/useProducts";
import { CategoryFilter } from "./CategoryFilter";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { InfiniteProducts } from "./InfiniteProducts";
import { ProductGridSkeleton } from "./ProductGridSkeleton";

function selectCategory(category: string) {
  const params = new URLSearchParams(window.location.search);
  if (category) {
    params.set("category", category);
  } else {
    params.delete("category");
  }
  const query = params.toString();
  // Next.js keeps useSearchParams in sync with pushState.
  window.history.pushState(
    null,
    "",
    query ? `?${query}` : window.location.pathname,
  );
}

/** Matches the loading state, so the page does not shift when it takes over. */
export function ProductListingFallback() {
  return (
    <>
      <CategoryFilter categories={[]} selected="" disabled onChange={() => {}} />
      <ProductGridSkeleton />
    </>
  );
}

export function ProductListing() {
  const state = useProducts();
  const requested = useSearchParams().get("category") ?? "";

  const products = state.status === "ready" ? state.products : [];
  const categories = [...new Set(products.map((product) => product.category))];
  // An unknown category shows all products (FR-012).
  const selected = categories.includes(requested) ? requested : "";
  const matching = selected
    ? products.filter((product) => product.category === selected)
    : products;

  return (
    <>
      <CategoryFilter
        categories={categories}
        selected={selected}
        disabled={state.status !== "ready"}
        onChange={selectCategory}
      />
      {state.status === "loading" && <ProductGridSkeleton />}
      {state.status === "error" && <ErrorState onRetry={state.retry} />}
      {state.status === "ready" && matching.length === 0 && <EmptyState />}
      {state.status === "ready" && matching.length > 0 && (
        // The key resets the list to its first batch when the category changes.
        <InfiniteProducts key={selected} products={matching} />
      )}
    </>
  );
}

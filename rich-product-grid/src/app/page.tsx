import { Suspense } from "react";
import { ProductListing } from "@/components/ProductListing";

export default function Home() {
  return (
    <main>
      <h1>Product Listing Page</h1>
      {/* Required because ProductListing reads the URL with useSearchParams. */}
      <Suspense fallback={<p role="status">Loading products…</p>}>
        <ProductListing />
      </Suspense>
    </main>
  );
}

import { Suspense } from "react";
import {
  ProductListing,
  ProductListingFallback,
} from "@/components/ProductListing";

export default function Home() {
  return (
    <main>
      <h1>Product Listing Page</h1>
      {/* Required because ProductListing reads the URL with useSearchParams. */}
      <Suspense fallback={<ProductListingFallback />}>
        <ProductListing />
      </Suspense>
    </main>
  );
}

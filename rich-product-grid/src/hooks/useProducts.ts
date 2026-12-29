import { useEffect, useState } from "react";
import { fetchProducts, type Product } from "@/lib/products";

type ProductsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: Product[] };

export function useProducts(): ProductsState {
  const [state, setState] = useState<ProductsState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal).then(
      (products) => {
        if (!controller.signal.aborted) setState({ status: "ready", products });
      },
      () => {
        // Aborting on unmount is not an error the user should see.
        if (!controller.signal.aborted) setState({ status: "error" });
      },
    );

    return () => controller.abort();
  }, []);

  return state;
}

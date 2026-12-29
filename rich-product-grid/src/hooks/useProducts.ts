import { useEffect, useState } from "react";
import { fetchProducts, type Product } from "@/lib/products";

type RequestState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: Product[] };

type ProductsState =
  | Exclude<RequestState, { status: "error" }>
  | { status: "error"; retry: () => void };

export function useProducts(): ProductsState {
  const [state, setState] = useState<RequestState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal).then(
      (products) => {
        if (!controller.signal.aborted) setState({ status: "ready", products });
      },
      () => {
        // Aborting on unmount is not an error the user should see. A timeout is.
        if (!controller.signal.aborted) setState({ status: "error" });
      },
    );

    return () => controller.abort();
  }, [attempt]);

  if (state.status !== "error") return state;

  return {
    status: "error",
    retry: () => {
      setState({ status: "loading" });
      setAttempt((current) => current + 1);
    },
  };
}

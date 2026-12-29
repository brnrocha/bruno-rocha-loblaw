export type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
  category: string;
  rating: { rate: number; count: number };
};

const PRODUCTS_URL = "https://fakestoreapi.com/products";
const TIMEOUT_MS = 10_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.price === "number" &&
    typeof value.image === "string" &&
    typeof value.category === "string" &&
    isRecord(value.rating) &&
    typeof value.rating.rate === "number" &&
    typeof value.rating.count === "number"
  );
}

export function parseProducts(data: unknown): Product[] {
  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new Error("Invalid products response");
  }
  return data;
}

export async function fetchProducts(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!response.ok) {
    throw new Error(`Products request failed with status ${response.status}`);
  }
  // An empty body makes json() throw, so it is handled as an error too.
  return parseProducts(await response.json());
}

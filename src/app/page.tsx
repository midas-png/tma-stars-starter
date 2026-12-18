import { PRODUCTS } from "@/entities/product/catalog";
import { ProductList } from "@/features/stars-payments/product-list";

export default function Page() {
  return <ProductList products={PRODUCTS} />;
}

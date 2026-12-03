import { DEMO_PRODUCTS } from "@/data/storeProducts";
import ProductDetailClient from "./ProductDetailClient";

export function generateStaticParams() {
  return DEMO_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function StoreProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient initialSlug={slug} />;
}

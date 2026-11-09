
import ProductCard from "./ProductCard";
import Skeleton from "../common/Skeleton";
import EmptyState from "../common/EmptyState";

export default function ProductGrid({
  products,
  loading,
  columns = 4,
}) {
  // Responsive columns based on requested maximum columns
  const columnClasses = {
    3: "grid-cols-2 md:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  };

  const colClass = columnClasses[columns] || columnClasses[4];

  const gridClass = `grid ${colClass} gap-3 sm:gap-4 lg:gap-5`;

  // Responsive loading skeleton
  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({
          length: Math.max(columns * 2, 6),
        }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-[270px] w-full rounded-lg sm:h-[310px] lg:h-[327px]"
          />
        ))}
      </div>
    );
  }

  // Empty state
  if (!products?.length) {
    return (
      <div className="w-full py-8">
        <EmptyState
          title="No products found"
          description="Try exploring other products and categories."
        />
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {products.map((product, index) => (
        <ProductCard
          key={product._id || product.id || product.slug || index}
          product={product}
        />
      ))}
    </div>
  );
}

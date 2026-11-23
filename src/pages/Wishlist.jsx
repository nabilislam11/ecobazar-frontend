
import { Link } from "react-router-dom";
import { X, ShoppingBag } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import { getImageUrl, getMainImage } from "../utils/imageUtils";

export default function Wishlist() {
  const { items, removeItem } = useWishlist();
  const { addItem } = useCart();

  const handleMoveToCart = (product) => {
    addItem(product);
    removeItem(product._id || product.id);
  };

  if (!items.length) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Your wishlist is empty"
          description="Save products you love to buy them later."
          action={
            <Button as={Link} to="/shop" className="mt-4">
              Browse Products
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">
        Wishlist ({items.length})
      </h1>

      <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">
        {items.map((item) => {
          // Supports both populated wishlist and direct product objects
          const product = item.product || item;

          const productId =
            product._id || product.id || item.productId || item._id || item.id;

          // Get the main image from the backend images array
          const mainImage = getMainImage(
            product.images || item.images || []
          );

          // Supports both old image property and backend images array
          const imageUrl = getImageUrl(
            mainImage || product.image || item.image
          );

          const title = product.title || product.name || "Untitled Product";

          return (
            <div
              key={productId}
              className="flex items-center gap-4 p-4"
            >
              {/* Product Image */}
              <Link
                to={`/product/${product.slug}`}
                className="shrink-0"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={title}
                    className="h-20 w-20 rounded-lg bg-gray-50 object-cover"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                    No Image
                  </div>
                )}
              </Link>

              {/* Product Information */}
              <div className="min-w-0 flex-1">
                <Link
                  to={`/product/${product.slug}`}
                  className="text-sm font-medium text-gray-900 hover:text-success"
                >
                  {title}
                </Link>


              </div>

              {/* Move to Cart */}
              <button
                onClick={() => handleMoveToCart(product)}
                className="flex shrink-0 items-center gap-2 rounded-full bg-success px-4 py-2 text-xs text-white hover:bg-green-700"
              >
                <ShoppingBag size={14} />
                Move to Cart
              </button>

              {/* Remove Wishlist */}
              <button
                onClick={() => removeItem(productId)}
                className="shrink-0 text-gray-400 hover:text-red-500"
                aria-label="Remove from wishlist"
              >
                <X size={18} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

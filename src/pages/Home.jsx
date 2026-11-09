
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Truck,
  Headphones,
  ShieldCheck,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

import { getImageUrl, getMainImage } from "../utils/imageUtils";

import * as productService from "../services/productService";
import * as categoryService from "../services/categoryService";

import ProductGrid from "../components/ecommerce/ProductGrid";
import CategoryCard from "../components/ecommerce/CategoryCard";
import Button from "../components/common/Button";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    desc: "Free shipping on all your order",
  },
  {
    icon: Headphones,
    title: "Customer Support 24/7",
    desc: "Instant access to Support",
  },
  {
    icon: ShieldCheck,
    title: "100% Secure Payment",
    desc: "We ensure your money is safe",
  },
  {
    icon: PackageCheck,
    title: "Money-Back Guarantee",
    desc: "30 Days Money-Back Guarantee",
  },
];

const sectionLabels = {
  todaysDeal: "Today's Deals",
  featuredProducts: "Featured Products",
  populerDeals: "Popular Deals",
  slider: "Slider Products",
};

// Normalize product API response
const getProductItems = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

// Normalize category API response
const getCategoryItems = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [popular, setPopular] = useState([]);
  const [todaysDeal, setTodaysDeal] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [sliderProducts, setSliderProducts] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  // Auto slider
  useEffect(() => {
    if (sliderProducts.length <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliderProducts.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [sliderProducts.length]);

  const activeProduct = sliderProducts[activeSlide];

  // Fetch homepage data
  useEffect(() => {
    let active = true;

    const fetchHomeData = async () => {
      setLoading(true);


      try {
        const results = await Promise.allSettled([
          productService.getProductsByParams({
            page: 1,
            pageSize: 5,
            section: "slider",
          }),

          productService.getProductsByParams({
            page: 1,
            pageSize: 5,
            section: "populerDeals",
          }),

          productService.getProductsByParams({
            page: 1,
            pageSize: 5,
            section: "todaysDeal",
          }),

          productService.getProductsByParams({
            page: 1,
            pageSize: 5,
            section: "featuredProducts",
          }),

          categoryService.getCategories({ page: 1, pageSize: 6 }),

        ]);

        if (!active) return;

        const readResult = (result, fallback = []) => {
          if (result.status === "fulfilled") {
            return result.value;
          }

          console.error("Homepage request failed:", result.reason);
          return fallback;
        };

        const sliderData = readResult(results[0]);
        const popularData = readResult(results[1]);
        const dealsData = readResult(results[2]);
        const featuredData = readResult(results[3]);
        const categoryData = readResult(results[4]);
        console.log("Category API Response:", categoryData),

          console.log("Category Items:", getCategoryItems(categoryData))

        setSliderProducts(getProductItems(sliderData));
        setPopular(getProductItems(popularData));
        setTodaysDeal(getProductItems(dealsData));
        setFeatured(getProductItems(featuredData));

        const activeCategories = getCategoryItems(categoryData)
          .filter((category) => category.status === "active")
          .slice(0, 6);

        setCategories(activeCategories);

        setActiveSlide(0);
      } catch (error) {
        console.error("Homepage data load failed:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-hidden">

      {/* ==============================
          HERO PRODUCT SLIDER
      ============================== */}
      <section className="container-page py-5 sm:py-7 lg:py-8">

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3">

          {/* MAIN SLIDER */}
          <div className="relative min-w-0 overflow-hidden rounded-xl bg-success/10 lg:col-span-2">

            {activeProduct ? (
              <>
                <Link
                  to={`/product/${activeProduct.slug}`}
                  className="grid min-h-[440px] grid-cols-1 items-center gap-4 px-5 pb-14 pt-7 sm:px-8 sm:py-8 md:grid-cols-2 md:gap-6 lg:min-h-[440px] lg:p-10"
                >

                  {/* Product Info */}
                  <div className="z-10 min-w-0">

                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-success-dark sm:text-small">
                      Featured Product
                    </p>

                    <h1 className="mb-3 max-w-md break-words text-2xl font-bold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
                      {activeProduct.title}
                    </h1>

                    <p className="mb-5 line-clamp-3 max-w-sm text-sm leading-relaxed text-gray-700 sm:mb-6 sm:text-small">
                      {activeProduct.shortDescription ||
                        activeProduct.description?.slice(0, 100)}
                    </p>

                    <span className="inline-flex items-center gap-2 rounded-lg bg-success px-5 py-3 text-sm font-semibold text-white transition hover:bg-success-dark sm:px-6">
                      Shop Now
                      <ArrowRight size={16} />
                    </span>

                    <p className="mt-4 text-xl font-bold text-gray-900 sm:text-2xl">
                      ৳{Number(activeProduct.price).toLocaleString()}
                    </p>
                  </div>

                  {/* Product Image */}
                  <div className="flex h-[190px] min-w-0 items-center justify-center sm:h-[240px] md:h-[270px] lg:h-[300px]">

                    {activeProduct.images?.length > 0 ? (
                      <img
                        src={getImageUrl(
                          getMainImage(activeProduct.images)
                        )}
                        alt={activeProduct.title}
                        className="h-full max-h-full w-full object-contain transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="text-sm text-gray-400">
                        No image available
                      </div>
                    )}

                  </div>
                </Link>

                {/* Previous Slide */}
                {sliderProducts.length > 1 && (
                  <button
                    type="button"
                    aria-label="Previous product"
                    onClick={() =>
                      setActiveSlide(
                        (prev) =>
                          (prev - 1 + sliderProducts.length) %
                          sliderProducts.length
                      )
                    }
                    className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:bg-success hover:text-white sm:left-4 sm:h-10 sm:w-10"
                  >
                    <ChevronLeft size={20} />
                  </button>
                )}

                {/* Next Slide */}
                {sliderProducts.length > 1 && (
                  <button
                    type="button"
                    aria-label="Next product"
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev + 1) % sliderProducts.length
                      )
                    }
                    className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:bg-success hover:text-white sm:right-4 sm:h-10 sm:w-10"
                  >
                    <ChevronRight size={20} />
                  </button>
                )}

                {/* Slider Dots */}
                {sliderProducts.length > 1 && (
                  <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
                    {sliderProducts.map((product, index) => (
                      <button
                        key={product._id || index}
                        type="button"
                        aria-label={`Go to slide ${index + 1}`}
                        onClick={() => setActiveSlide(index)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${activeSlide === index
                          ? "w-7 bg-success"
                          : "w-2.5 bg-gray-300"
                          }`}
                      />
                    ))}
                  </div>
                )}

              </>
            ) : (
              <div className="flex min-h-[360px] items-center justify-center px-5 text-center text-sm text-gray-400 sm:min-h-[440px]">
                {loading
                  ? "Loading featured products..."
                  : "No slider products available"}
              </div>
            )}

          </div>

          {/* ADVERTISEMENTS */}
          <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-1 lg:gap-4">

            {/* Advertisement 1 */}
            <Link
              to="/shop"
              className="group flex min-h-[155px] flex-col justify-center overflow-hidden rounded-xl bg-gray-50 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:min-h-[190px] sm:p-6"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-success">
                Fresh & Healthy
              </p>

              <h3 className="text-lg font-bold leading-snug text-gray-900 sm:text-xl">
                Fresh Fruit
                <br />
                Collections
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                Starting from ৳999
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-success">
                Shop Now
                <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </span>
            </Link>

            {/* Advertisement 2 */}
            <Link
              to="/shop"
              className="group flex min-h-[155px] flex-col justify-center overflow-hidden rounded-xl bg-gray-50 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:min-h-[190px] sm:p-6"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-success">
                Special Offer
              </p>

              <h3 className="text-lg font-bold leading-snug text-gray-900 sm:text-xl">
                Cooking
                <br />
                Essentials
              </h3>

              <p className="mt-2 text-xs text-gray-400">
                Discover special offers
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-success">
                Shop Now
                <ArrowRight size={15} className="transition group-hover:translate-x-1" />
              </span>
            </Link>

          </div>

        </div>

        {/* Slider View All */}
        <div className="mt-4 flex justify-center sm:justify-end">
          <ViewAllButton to="/shop?section=slider">
            View All Slider Products
          </ViewAllButton>
        </div>

      </section>

      {/* ==============================
          FEATURES
      ============================== */}
      <section className="border-y border-gray-100 bg-white">

        <div className="container-page grid grid-cols-1 gap-5 py-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">

          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex min-w-0 items-center gap-4"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success/10">
                <Icon className="text-success" size={23} />
              </div>

              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-gray-900 sm:text-small">
                  {title}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                  {desc}
                </p>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* ==============================
          POPULAR CATEGORIES
      ============================== */}
      <section className="container-page py-10 sm:py-12 lg:py-14">

        <SectionHeading title="Popular Categories" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">

          {categories.map((category) => (
            <CategoryCard
              key={category._id || category.id}
              category={category}
            />
          ))}

        </div>

        <ViewAllButton to="/shop?catagories">
          View All category
        </ViewAllButton>
      </section>

      {/* ==============================
          HOT DEALS
      ============================== */}
      <section className="container-page py-7 sm:py-9">

        <SectionHeading title="Hot Deals" />

        <ProductGrid
          products={todaysDeal.slice(0, 5)}
          loading={loading}
          columns={5}
        />

        <ViewAllButton to="/shop?section=todaysDeal">
          View All Today's Deals
        </ViewAllButton>

      </section>

      {/* ==============================
          DISCOUNT BANNER
      ============================== */}
      <section className="container-page py-7 sm:py-9">

        <div className="flex flex-col items-center justify-between gap-6 overflow-hidden rounded-xl bg-success-dark px-5 py-9 text-center sm:flex-row sm:px-8 sm:py-10 sm:text-left lg:px-12">

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/70 sm:text-small">
              Limited Time Offer
            </p>

            <h3 className="max-w-xl text-xl font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
              Get 30% Off Your First Order
            </h3>

            <p className="mt-2 text-sm text-white/70">
              Discover great products and exciting offers.
            </p>
          </div>

          <Button
            as={Link}
            to="/shop"
            variant="border"
            size="lg"
            className="!shrink-0 !border-white !text-white hover:!bg-white hover:!text-success-dark"
          >
            Shop Now
          </Button>

        </div>

      </section>

      {/* ==============================
          POPULAR PRODUCTS
      ============================== */}
      <section className="bg-gray-50 py-10 sm:py-12 lg:py-14">

        <div className="container-page">

          <SectionHeading title="Popular Products" />

          <ProductGrid
            products={popular.slice(0, 10)}
            loading={loading}
            columns={5}
          />

          <ViewAllButton to="/shop?section=populerDeals">
            View All Popular Deals
          </ViewAllButton>

        </div>

      </section>

      {/* ==============================
          FEATURED PRODUCTS
      ============================== */}
      <section className="container-page py-10 sm:py-12 lg:py-14">

        <SectionHeading title="Featured Products" />

        <ProductGrid
          products={featured.slice(0, 10)}
          loading={loading}
          columns={5}
        />

        <ViewAllButton to="/shop?section=featuredProducts">
          View All Featured Products
        </ViewAllButton>

      </section>

      {/* ==============================
          TESTIMONIALS
      ============================== */}
      <section className="bg-gray-50 py-10 sm:py-12 lg:py-14">

        <div className="container-page">

          <SectionHeading title="Client Testimonials" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6"
              >
                <div className="mb-4 flex gap-1 text-yellow-400">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <span key={index}>★</span>
                  ))}
                </div>

                <p className="mb-5 text-sm leading-relaxed text-gray-600">
                  "Fresh produce every time, delivered fast. EcoBazar has become our weekly go-to for groceries."
                </p>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-semibold text-gray-900">
                    Jane Cooper
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Verified Buyer
                  </p>
                </div>

              </div>
            ))}

          </div>

        </div>

      </section>

    </div>
  );
}

// Reusable View All Button
function ViewAllButton({ to, children }) {
  return (
    <div className="mt-7 flex justify-center sm:mt-9">
      <Link
        to={to}
        className="group inline-flex items-center justify-center gap-2 rounded-lg border border-success px-6 py-3 text-sm font-semibold text-success transition duration-300 hover:bg-success hover:text-white focus:outline-none focus:ring-2 focus:ring-success focus:ring-offset-2 sm:px-8"
      >
        {children}

        <ArrowRight
          size={16}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </Link>
    </div>
  );
}

// Reusable Section Heading
function SectionHeading({ title }) {
  return (
    <div className="mb-6 flex items-center justify-between sm:mb-8">
      <h2 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-[26px]">
        {title}
      </h2>
    </div>
  );
}

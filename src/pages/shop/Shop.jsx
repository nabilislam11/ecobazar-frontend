
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import * as productService from "../../services/productService";
import * as categoryService from "../../services/categoryService";

import ProductGrid from "../../components/ecommerce/ProductGrid";
import Pagination from "../../components/common/Pagination";
import Breadcrumb from "../../components/common/Breadcrumb";
import Select from "../../components/common/Select";

const PAGE_SIZE = 12;

const sectionLabels = {
  todaysDeal: "Today's Deals",
  featuredProducts: "Featured Products",
  populerDeals: "Popular Deals",
  slider: "Slider Products",
};

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL filters
  const categoryId = searchParams.get("category") || "";
  const search = searchParams.get("q") || undefined;
  const selectedBrand = searchParams.get("brand") || "";
  const selectedSection = searchParams.get("section") || "";

  // Product data
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sections, setSections] = useState([]);

  // Loading
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Sorting
  const [sort, setSort] = useState("latest");

  // Backend price range
  const [priceRange, setPriceRange] = useState({
    minPrice: 0,
    maxPrice: 0,
  });

  // Selected price filters
  const [selectedMinPrice, setSelectedMinPrice] = useState(null);
  const [selectedMaxPrice, setSelectedMaxPrice] = useState(null);

  // Update URL filters
  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }

    setPage(1);

    setSelectedMinPrice(null);
    setSelectedMaxPrice(null);

    setSearchParams(nextParams);
  };

  // Fetch categories
  useEffect(() => {
    let active = true;

    categoryService
      .getCategories()
      .then((response) => {
        const categoryList = Array.isArray(response)
          ? response
          : response?.data || [];

        if (active) {
          setCategories(categoryList);
        }
      })
      .catch((error) => {
        console.error("Categories fetch error:", error);

        if (active) {
          setCategories([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Fetch products, brands, sections and pagination
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);

        const params = {
          page,
          pageSize: PAGE_SIZE,

          category: categoryId || undefined,
          brand: selectedBrand || undefined,
          section: selectedSection || undefined,

          q: search,

          minPrice: selectedMinPrice ?? undefined,
          maxPrice: selectedMaxPrice ?? undefined,

          sort,
        };

        const response =
          await productService.getProductsByParams(params);

        console.log("SHOP RESPONSE:", response);

        // Products
        const productList = Array.isArray(response?.items)
          ? response.items
          : Array.isArray(response?.data)
            ? response.data
            : [];

        // Pagination
        const pagination = response?.pagination || {};

        // Filter metadata
        const filterData = response?.filters || {};

        if (!active) return;

        setProducts(productList);

        setTotalPages(
          pagination.totalPages ??
          response?.totalPages ??
          1
        );

        setTotalItems(
          pagination.totalItems ??
          response?.totalItems ??
          productList.length
        );

        // Backend returns brands as string array
        setBrands(
          Array.isArray(filterData.brands)
            ? filterData.brands
            : []
        );

        // Backend returns actual section values
        setSections(
          Array.isArray(filterData.sections)
            ? filterData.sections
            : []
        );

        // Dynamic price range
        setPriceRange({
          minPrice: Number(filterData.minPrice ?? 0),
          maxPrice: Number(filterData.maxPrice ?? 0),
        });

      } catch (error) {
        console.error("Shop products error:", error);

        if (active) {
          setProducts([]);
          setTotalPages(1);
          setTotalItems(0);
          setBrands([]);
          setSections([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };

  }, [
    categoryId,
    selectedBrand,
    selectedSection,
    search,
    page,
    sort,
    selectedMinPrice,
    selectedMaxPrice,
  ]);

  // Price range values
  const rangeMin = priceRange.minPrice;
  const rangeMax = priceRange.maxPrice;

  const currentMin = selectedMinPrice ?? rangeMin;
  const currentMax = selectedMaxPrice ?? rangeMax;

  const canFilterPrice = rangeMax > rangeMin;

  // Reset price
  const resetPrice = () => {
    setSelectedMinPrice(null);
    setSelectedMaxPrice(null);
    setPage(1);
  };

  return (
    <div>
      <Breadcrumb items={[{ label: "Shop" }]} />

      <div className="container-page grid grid-cols-1 gap-8 py-10 lg:grid-cols-[260px_1fr]">

        {/* SIDEBAR */}
        <aside className="space-y-8">

          {/* CATEGORY */}
          <div>
            <p className="mb-3 text-small font-semibold text-gray-900">
              Categories
            </p>

            <div className="flex flex-col gap-2 text-small text-gray-700">

              <button
                type="button"
                onClick={() => updateFilter("category", "")}
                className={
                  !categoryId
                    ? "text-success font-medium text-left"
                    : "text-left hover:text-success"
                }
              >
                All Categories
              </button>

              {categories.map((c) => (
                <button
                  type="button"
                  key={c._id}
                  onClick={() => updateFilter("category", c._id)}
                  className={
                    categoryId === c._id
                      ? "text-success font-medium text-left"
                      : "text-left hover:text-success"
                  }
                >
                  {c.name}
                  {typeof c.productCount === "number"
                    ? ` (${c.productCount})`
                    : ""}
                </button>
              ))}

            </div>
          </div>

          {/* BRANDS */}
          <div>
            <p className="mb-3 text-small font-semibold text-gray-900">
              Brands
            </p>

            <div className="flex flex-col gap-2 text-small text-gray-700">

              <button
                type="button"
                onClick={() => updateFilter("brand", "")}
                className={
                  !selectedBrand
                    ? "text-success font-medium text-left"
                    : "text-left hover:text-success"
                }
              >
                All Brands
              </button>

              {brands.map((brandName) => (
                <button
                  type="button"
                  key={brandName}
                  onClick={() => updateFilter("brand", brandName)}
                  className={
                    selectedBrand === brandName
                      ? "text-success font-medium text-left"
                      : "text-left hover:text-success"
                  }
                >
                  {brandName}
                </button>
              ))}

              {!brands.length && (
                <p className="text-xs text-gray-400">
                  No brands available
                </p>
              )}

            </div>
          </div>

          {/* PRODUCT SECTIONS */}
          <div>
            <p className="mb-3 text-small font-semibold text-gray-900">
              Product Sections
            </p>

            <div className="flex flex-col gap-2 text-small text-gray-700">

              <button
                type="button"
                onClick={() => updateFilter("section", "")}
                className={
                  !selectedSection
                    ? "text-success font-medium text-left"
                    : "text-left hover:text-success"
                }
              >
                All Sections
              </button>

              {sections.map((sectionName) => (
                <button
                  type="button"
                  key={sectionName}
                  onClick={() =>
                    updateFilter("section", sectionName)
                  }
                  className={
                    selectedSection === sectionName
                      ? "text-success font-medium text-left"
                      : "text-left hover:text-success"
                  }
                >
                  {sectionLabels[sectionName] || sectionName}
                </button>
              ))}

              {!sections.length && (
                <p className="text-xs text-gray-400">
                  No sections available
                </p>
              )}

            </div>
          </div>

          {/* PRICE RANGE */}
          <div>
            <div className="mb-3 flex items-center justify-between">

              <p className="text-small font-semibold text-gray-900">
                Price Range
              </p>

              {(selectedMinPrice !== null ||
                selectedMaxPrice !== null) && (
                  <button
                    type="button"
                    onClick={resetPrice}
                    className="text-xs text-success"
                  >
                    Reset
                  </button>
                )}

            </div>

            {rangeMax > 0 ? (
              <div className="space-y-4">

                <div className="flex justify-between text-xs text-gray-600">
                  <span>
                    ৳{currentMin.toLocaleString()}
                  </span>

                  <span>
                    ৳{currentMax.toLocaleString()}
                  </span>
                </div>

                {/* Minimum price */}
                <div>
                  <label className="mb-1 block text-xs text-gray-500">
                    Minimum Price
                  </label>

                  <input
                    type="range"
                    min={rangeMin}
                    max={currentMax}
                    step="1"
                    value={currentMin}
                    disabled={!canFilterPrice}
                    onChange={(e) => {
                      const value = Number(e.target.value);

                      setSelectedMinPrice(
                        value === rangeMin ? null : value
                      );

                      setPage(1);
                    }}
                    className="w-full accent-success"
                  />
                </div>

                {/* Maximum price */}
                <div>
                  <label className="mb-1 block text-xs text-gray-500">
                    Maximum Price
                  </label>

                  <input
                    type="range"
                    min={currentMin}
                    max={rangeMax}
                    step="1"
                    value={currentMax}
                    disabled={!canFilterPrice}
                    onChange={(e) => {
                      const value = Number(e.target.value);

                      setSelectedMaxPrice(
                        value === rangeMax ? null : value
                      );

                      setPage(1);
                    }}
                    className="w-full accent-success"
                  />
                </div>

              </div>
            ) : (
              <p className="text-xs text-gray-400">
                Price range unavailable
              </p>
            )}
          </div>

        </aside>

        {/* PRODUCT LIST */}
        <div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <p className="text-small text-gray-500">
              Showing {products.length} of {totalItems} products
            </p>

            <Select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="!py-2 w-48"
            >
              <option value="latest">Latest</option>

              <option value="price-asc">
                Price: Low to High
              </option>

              <option value="price-desc">
                Price: High to Low
              </option>
            </Select>

          </div>

          <ProductGrid
            products={products}
            loading={loading}
            columns={4}
          />

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="mt-10">
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
              />
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

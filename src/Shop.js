
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "./CartContext";
import axios from "axios";
import "./Shop.css";

const API = "http://localhost:5000";

const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

const Shop = () => {

    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState([]);

    const [search, setSearch] = useState(
        searchParams.get("search") || ""
    );

    const [categorySearch, setCategorySearch] = useState("");

    // CATEGORY SELECTION
    const [selectedCategories, setSelectedCategories] = useState(
        searchParams.getAll("c")
    );

    // SORTING
    const [sortBy, setSortBy] = useState("featured");

    // WISHLIST
    const [wishlist, setWishlist] = useState(() => {
        try {
            const savedWishlist = JSON.parse(
                localStorage.getItem("wishlist") || "[]"
            );

            return Array.isArray(savedWishlist)
                ? savedWishlist.map((item) => String(item._id))
                : [];

        } catch (error) {
            console.error("Wishlist loading error:", error);
            return [];
        }
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // SYNC SEARCH AND CATEGORY FROM URL
    useEffect(() => {
        setSearch(searchParams.get("search") || "");
        setSelectedCategories(searchParams.getAll("c"));
    }, [searchParams]);

    // FETCH PRODUCTS
    useEffect(() => {

        const getProducts = async () => {
            try {
                setLoading(true);

                const response = await axios.get(
                    `${API}/getProducts`
                );

                const data = response.data;

                const productList = Array.isArray(data)
                    ? data
                    : data.products || [];

                setProducts(productList);
                setError("");

            } catch (err) {
                console.log("Shop product error:", err);

                setError(
                    "Unable to load products. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        getProducts();

    }, []);

    // GET UNIQUE CATEGORIES
    const categories = useMemo(() => {

        return [
            ...new Set(
                products
                    .map((item) => item.Category)
                    .filter(Boolean)
            )
        ].sort();

    }, [products]);

    // SEARCH CATEGORIES
    const visibleCategories = categories.filter((category) =>
        category.toLowerCase().includes(
            categorySearch.toLowerCase()
        )
    );

    // FILTER AND SORT PRODUCTS
    const filteredProducts = useMemo(() => {

        let result = [...products];

        // PRODUCT SEARCH
        if (search.trim()) {

            const searchValue = search.toLowerCase().trim();

            result = result.filter((item) => {

                const productDetails = `
                    ${item.name || ""}
                    ${item.Category || ""}
                    ${item.description || ""}
                `.toLowerCase();

                return productDetails.includes(searchValue);

            });
        }

        // CATEGORY FILTER
        if (selectedCategories.length > 0) {

            result = result.filter((item) =>

                selectedCategories.some((category) =>

                    slugify(item.Category) === slugify(category)

                )

            );
        }

        // SORTING
        if (sortBy === "low-high") {

            result.sort((a, b) =>
                Number(a.disCounted || a.price) -
                Number(b.disCounted || b.price)
            );

        } else if (sortBy === "high-low") {

            result.sort((a, b) =>
                Number(b.disCounted || b.price) -
                Number(a.disCounted || a.price)
            );

        } else if (sortBy === "name") {

            result.sort((a, b) =>
                String(a.name || "").localeCompare(
                    String(b.name || "")
                )
            );

        } else if (sortBy === "rating") {

            result.sort((a, b) =>
                Number(b.ratings || 0) -
                Number(a.ratings || 0)
            );
        }

        return result;

    }, [
        products,
        search,
        selectedCategories,
        sortBy
    ]);

    // CATEGORY SELECT / DESELECT
    const handleCategoryChange = (category) => {

        const isSelected = selectedCategories.some(
            (item) =>
                slugify(item) === slugify(category)
        );

        const updatedCategories = isSelected
            ? selectedCategories.filter(
                (item) =>
                    slugify(item) !== slugify(category)
            )
            : [...selectedCategories, category];

        const updatedParams = new URLSearchParams(
            searchParams
        );

        updatedParams.delete("c");

        updatedCategories.forEach((item) => {
            updatedParams.append(
                "c",
                slugify(item)
            );
        });

        setSearchParams(updatedParams);
    };

    // WISHLIST ADD / REMOVE
    const handleWishlist = (product) => {

        try {

            const savedWishlist = JSON.parse(
                localStorage.getItem("wishlist") || "[]"
            );

            const alreadyExists = savedWishlist.some(
                (item) => String(item._id) === String(product._id)
            );

            let updatedWishlist;

            if (alreadyExists) {

                updatedWishlist = savedWishlist.filter(
                    (item) => String(item._id) !== String(product._id)
                );

            } else {

                updatedWishlist = [
                    ...savedWishlist,
                    product
                ];
            }

            localStorage.setItem(
                "wishlist",
                JSON.stringify(updatedWishlist)
            );

            setWishlist(
                updatedWishlist.map((item) => String(item._id))
            );

        } catch (error) {

            console.error("Wishlist update error:", error);
            alert("Unable to update wishlist.");

        }
    };

    // ADD TO CART
    const handleAddToCart = (item) => {
        addToCart(item);
        alert(`${item.name} added to cart successfully!`);
    };

    // BUY NOW
    const handleBuyNow = (item) => {

        navigate("/checkout", {
            state: {
                product: item,
                quantity: 1
            }
        });

    };

    // PRODUCT SEARCH SUBMIT
    const handleSearch = (e) => {

        e.preventDefault();

        const updatedParams = new URLSearchParams(
            searchParams
        );

        if (search.trim()) {

            updatedParams.set(
                "search",
                search.trim()
            );

        } else {

            updatedParams.delete("search");

        }

        setSearchParams(updatedParams);
    };

    // CLEAR ALL FILTERS
    const handleClearAll = () => {

        setSearch("");
        setCategorySearch("");
        setSelectedCategories([]);
        setSortBy("featured");

        setSearchParams({});
    };

    return (

        <div className="shopPage">

            {/* FILTER SIDEBAR */}
            <aside className="shopSidebar">

                <div className="filterHeading">

                    <h2>FILTER</h2>

                    <button
                        type="button"
                        onClick={handleClearAll}
                    >
                        Clear all
                    </button>

                </div>

                {/* SELECTED CATEGORY TAGS */}
                {selectedCategories.length > 0 && (

                    <div className="selectedFilters">

                        {selectedCategories.map((category) => (

                            <div
                                className="selectedFilter"
                                key={category}
                            >

                                {categories.find(
                                    (item) =>
                                        slugify(item) === slugify(category)
                                ) || category}

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryChange(category)
                                    }
                                >
                                    ×
                                </button>

                            </div>

                        ))}

                    </div>

                )}

                {/* CATEGORY FILTER ONLY */}
                <section className="filterSection">

                    <h3>CATEGORIES</h3>

                    <input
                        type="text"
                        className="categorySearch"
                        placeholder="⌕ Search categories"
                        value={categorySearch}
                        onChange={(e) =>
                            setCategorySearch(e.target.value)
                        }
                    />

                    <div className="categoryList">

                        {visibleCategories.map((category) => (

                            <label
                                className="filterOption"
                                key={category}
                            >

                                <input
                                    type="checkbox"
                                    checked={selectedCategories.some(
                                        (item) =>
                                            slugify(item) === slugify(category)
                                    )}
                                    onChange={() =>
                                        handleCategoryChange(category)
                                    }
                                />

                                <span>{category}</span>

                            </label>

                        ))}

                        {visibleCategories.length === 0 && (

                            <p className="filterEmpty">
                                No categories found.
                            </p>

                        )}

                    </div>

                </section>

            </aside>

            {/* PRODUCTS AREA */}
            <main className="shopMain">

                {/* TOP TOOLBAR */}
                <div className="shopToolbar">

                    <form
                        className="shopSearch"
                        onSubmit={handleSearch}
                    >

                        <input
                            type="text"
                            placeholder="Search products"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />

                        <button
                            type="submit"
                            aria-label="Search"
                        >
                            ⌕
                        </button>

                    </form>

                    <h3>
                        {filteredProducts.length} Products
                    </h3>

                    <select
                        className="sortSelect"
                        value={sortBy}
                        onChange={(e) =>
                            setSortBy(e.target.value)
                        }
                    >

                        <option value="featured">
                            Featured
                        </option>

                        <option value="low-high">
                            Price: Low to High
                        </option>

                        <option value="high-low">
                            Price: High to Low
                        </option>

                        <option value="name">
                            Name: A to Z
                        </option>

                        <option value="rating">
                            Top Rated
                        </option>

                    </select>

                </div>

                {/* ACTIVE SEARCH */}
                {search && (

                    <p className="activeSearchText">
                        Showing results for: <strong>{search}</strong>
                    </p>

                )}

                {/* LOADING */}
                {loading ? (

                    <div className="shopStatus">

                        <div className="shopLoader"></div>

                        <p>Loading products...</p>

                    </div>

                ) : error ? (

                    <div className="shopStatus">

                        <p>{error}</p>

                        <button
                            onClick={() =>
                                window.location.reload()
                            }
                        >
                            Try Again
                        </button>

                    </div>

                ) : filteredProducts.length === 0 ? (

                    <div className="shopStatus">

                        <h2>No Products Found</h2>

                        <p>
                            Try changing your search or category.
                        </p>

                        <button onClick={handleClearAll}>
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    /* PRODUCT GRID */
                    <div className="shopProductGrid">

                        {filteredProducts.map((item) => (

                            <div
                                className="shopProductCard"
                                key={item._id}
                            >

                                {/* PRODUCT IMAGE */}
                                <div className="shopProductImage">

                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        onError={(e) => {
                                            e.currentTarget.style.visibility =
                                                "hidden";
                                        }}
                                    />

                                    {Number(item.offerPercentage) > 0 && (

                                        <span className="shopOfferBadge">
                                            {item.offerPercentage}% OFF
                                        </span>

                                    )}

                                    {/* WISHLIST HEART */}
                                    <button
                                        type="button"
                                        className={`wishlistButton ${
                                            wishlist.includes(String(item._id))
                                                ? "wishlisted"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            handleWishlist(item)
                                        }
                                        aria-label={
                                            wishlist.includes(String(item._id))
                                                ? "Remove from wishlist"
                                                : "Add to wishlist"
                                        }
                                        title={
                                            wishlist.includes(String(item._id))
                                                ? "Remove from wishlist"
                                                : "Add to wishlist"
                                        }
                                    >

                                        {wishlist.includes(String(item._id))
                                            ? "♥"
                                            : "♡"}

                                    </button>

                                </div>

                                {/* PRODUCT DETAILS */}
                                <div className="shopProductInfo">

                                    <p className="shopProductCategory">
                                        {item.Category}
                                    </p>

                                    <h3 title={item.name}>
                                        {item.name}
                                    </h3>

                                    {/* PRODUCT PRICE DISPLAY */}
                                    <div className="shopProductPrices">

                                        <strong>
                                            ₹{Number(
                                                item.disCounted || item.price
                                            ).toLocaleString("en-IN")}
                                        </strong>

                                        {Number(item.disCounted) > 0 &&
                                            Number(item.price) >
                                            Number(item.disCounted) && (

                                                <del>
                                                    ₹{Number(
                                                        item.price
                                                    ).toLocaleString("en-IN")}
                                                </del>

                                            )}

                                    </div>

                                    {/* RATING */}
                                    <p className="shopProductRating">

                                        ⭐ {item.ratings || 0} / 5

                                        <span>
                                            ({item.ratingUsers || 0} reviews)
                                        </span>

                                    </p>

                                    {/* ADD TO CART */}
                                    <button
                                        type="button"
                                        className="addToCartButton"
                                        disabled={Number(item.stock) <= 0}
                                        onClick={() => handleAddToCart(item)}
                                    >
                                        🛒 Add to Cart
                                    </button>

                                    {/* BUY NOW */}
                                    <button
                                        type="button"
                                        className="buyNowButton"
                                        disabled={Number(item.stock) <= 0}
                                        onClick={() => handleBuyNow(item)}
                                    >
                                        {Number(item.stock) > 0
                                            ? "Buy Now"
                                            : "Out of Stock"}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>

        </div>

    );
};

export default Shop;

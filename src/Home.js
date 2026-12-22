
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import axios from "axios";
import "./Home.css";
const API = "http://localhost:5000";
const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [visibleCount, setVisibleCount] = useState(8);
    const getProducts = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await axios.get(`${API}/getProducts`);
            const data = response.data;
            const productList = Array.isArray(data)
                ? data
                : Array.isArray(data.products)
                    ? data.products
                    : [];
            setProducts(productList);
        } catch (err) {
            console.log("Fetching products error:", err);
            setError("Unable to load products. Please try again later.");
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        getProducts();
    }, []);
    const categories = products.reduce((result, product) => {
        const categoryName = product.Category?.trim();
        if (categoryName) {
            const alreadyExists = result.some(
                item => item.name.toLowerCase() === categoryName.toLowerCase()
            );
            if (!alreadyExists) {
                result.push({
                    name: categoryName,
                    image: product.image
                });
            }
        }
        return result;
    }, []).slice(0, 8);
    const getCategoryUrl = (category) => {
        const slug = category
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-");

        return `/shop?c=${encodeURIComponent(slug)}`;
    };
    const handleLoadMore = () => {
        setVisibleCount(previous => previous + 8);
    };
    const displayedProducts = products.slice(0, visibleCount);
    return (
        <div className="homePage">
            <section className="trendingSection">
                <div className="sectionHeader">
                    <div>
                        <span className="sectionTag">
                            EXPLORE COLLECTIONS
                        </span>
                        <Typography variant="h4" className="sectionTitle">
                            Trending Categories
                        </Typography>
                        <p>
                            Explore our most popular product categories.
                        </p>
                    </div>
                    <Link to="/category" className="viewAllLink">
                        View All Categories →
                    </Link>
                </div>
                {loading ? (
                    <p className="loadingText">
                        Loading categories...
                    </p>
                ) : categories.length === 0 ? (
                    <p className="emptyText">
                        No categories available.
                    </p>
                ) : (
                    <div className="categoryGrid">
                        {categories.map((category, index) => (
                            <Link
                                to={getCategoryUrl(category.name)}
                                className="categoryCard"
                                key={category.name}
                            >
                                <div className="categoryImageBox">
                                    <img
                                        src={category.image}
                                        alt={category.name}
                                    />
                                </div>
                                <h3>{category.name}</h3>
                                <span>Explore Collection →</span>
                            </Link>
                        ))}
                    </div>
                )}
                <div className="categoryButtonContainer">
                    <Link to="/category" className="viewCategoryButton">
                        View All Categories
                    </Link>
                </div>
            </section>
            <section className="allProductsSection">
                <div className="sectionHeader">
                    <div>
                        <span className="sectionTag">
                            OUR COLLECTION
                        </span>
                        <Typography variant="h4" className="sectionTitle">
                            All Products
                        </Typography>
                        <p>
                            Find the perfect products for your needs.
                        </p>
                    </div>
                    <span className="totalProductCount">
                        {products.length} Products
                    </span>
                </div>
                {loading ? (
                    <p className="loadingText">
                        Loading products...
                    </p>
                ) : error ? (
                    <p className="errorText">
                        {error}
                    </p>
                ) : products.length === 0 ? (
                    <div className="emptyProducts">
                        <h3>No Products Available</h3>
                        <p>Products will appear here once they are added.</p>
                    </div>
                ) : (
                    <>
                        <div className="homeProductGrid">
                            {displayedProducts.map((item) => (
                                <div className="homeProductCard" key={item._id}>
                                    <div className="homeProductImageBox">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                        />
                                        {Number(item.offerPercentage) > 0 && (
                                            <span className="homeOfferBadge">
                                                {item.offerPercentage}% OFF
                                            </span>
                                        )}
                                    </div>
                                    <div className="homeProductDetails">
                                        <span className="homeProductCategory">
                                            {item.Category}
                                        </span>
                                        <h3>{item.name}</h3>
                                        <div className="homeProductRating">
                                            ⭐ {item.ratings || 0} / 5
                                            <span>
                                                ({item.ratingUsers || 0})
                                            </span>
                                        </div>
                                        <div className="homeProductPrice">
                                            <strong>
                                                ₹{item.disCounted}
                                            </strong>
                                            <del>
                                                ₹{item.price}
                                            </del>
                                        </div>
                                        <p className={
                                            Number(item.stock) > 0
                                                ? "homeInStock"
                                                : "homeOutStock"
                                        }>
                                            {Number(item.stock) > 0
                                                ? "In Stock"
                                                : "Out of Stock"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {visibleCount < products.length && (
                            <div className="loadMoreContainer">
                                <Button
                                    variant="contained"
                                    onClick={handleLoadMore}
                                    className="loadMoreButton"
                                >
                                    Load More Products
                                </Button>
                                <p>
                                    Showing {displayedProducts.length} of {products.length} products
                                </p>
                            </div>
                        )}
                        {visibleCount >= products.length && products.length > 8 && (
                            <p className="allProductsLoaded">
                                You have viewed all products!
                            </p>
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default Home;

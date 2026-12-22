
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Category.css";
const API = "http://localhost:5000";
const slugify = (value) =>
    String(value || "")
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

const Category = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        const getProducts = async () => {
            try {
                const response = await axios.get(`${API}/getProducts`);
                const data = response.data;
                const productList = Array.isArray(data)
                    ? data
                    : data.products || [];
                setProducts(productList);
                setError("");
            } catch (err) {
                console.log("Category error:", err);
                setError("Unable to load categories.");
            } finally {
                setLoading(false);
            }
        };
        getProducts();
    }, []);
    const categories = Object.values(
        products.reduce((result, item) => {
            if (!item.Category) return result;
            const categoryName = String(item.Category).trim();
            const key = slugify(categoryName);
            if (!result[key]) {
                result[key] = {
                    name: categoryName,
                    image: item.image || "",
                    count: 0
                };

            }
            result[key].count++;
            if (!result[key].image && item.image) {
                result[key].image = item.image;
            }
            return result;
        }, {})
    ).sort((a, b) => a.name.localeCompare(b.name));
    const handleCategoryClick = (category) => {
        navigate(`/shop?c=${encodeURIComponent(slugify(category))}`);

    };
    return (
        <div className="categoryPage">
            <div className="categoryHeader">
                <h1>Shop By Category</h1>
                <p>
                    Explore our collections and find your favourite products.
                </p>
            </div>
            {loading ? (
                <div className="categoryStatus">
                    <div className="categoryLoader"></div>
                    <p>Loading categories...</p>
                </div>
            ) : error ? (
                <div className="categoryStatus">
                    <h3>{error}</h3>
                    <button onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            ) : categories.length === 0 ? (
                <div className="categoryStatus">
                    <h3>No Categories Available</h3>
                    <p>Add products with categories from the admin panel.</p>
                </div>
            ) : (
                <div className="categoryGrid">
                    {categories.map((category) => (
                        <div
                            className="categoryCard"
                            key={slugify(category.name)}
                            onClick={() =>
                                handleCategoryClick(category.name)
                            }
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    handleCategoryClick(category.name);
                                }
                            }}
                        >
                     <div className="categoryImage">
             {category.image ? (
                 <img
                    src={category.image}
                   alt={category.name}
                     onError={(e) => {
                         e.currentTarget.style.display = "none";
                         }}   />
                                ) : (
                                    <div className="categoryImagePlaceholder">
                                        <span>
                                            {category.name.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <div className="categoryOverlay"></div>
                                <div className="categoryImageText">
                                    <h2>{category.name}</h2>
                                    <p>
                                        {category.count} Products
                                    </p>
                                    <span className="categoryExplore">
                                        EXPLORE NOW →
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Category;

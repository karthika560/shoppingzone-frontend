
import { useState, useEffect, useMemo } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import axios from "axios";
import "./AddProduct.css";

const API = "http://localhost:5000";

const emptyProduct = {
    productId: "",
    name: "",
    Category: "",
    price: "",
    disCounted: "",
    offerPercentage: "",
    ratings: "",
    ratingUsers: "",
    image: "",
    description: "",
    stock: ""
};

const AddProduct = () => {
    const [product, setProduct] = useState({ ...emptyProduct });
    const [products, setProducts] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [editId, setEditId] = useState(null);
    const [productSearch, setProductSearch] = useState("");
   const getProducts = async () => {
        try {
            const response = await axios.get(`${API}/getProducts`);
            const data = response.data;
               setProducts(
          Array.isArray(data) ? data : data.products || []
            );
        } catch (err) {
            console.log("Product fetching error:", err);
            setError("Unable to load products. Check your backend API.");
        }
    };
    useEffect(() => {
        getProducts();
    }, []);
    const filteredProducts = useMemo(() => {
        const searchValue = productSearch.trim().toLowerCase();
        if (!searchValue) return products;
        return products.filter(
            (item) =>
                String(item.productId || "").toLowerCase() === searchValue
        );
    }, [products, productSearch]);
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct((previous) => ({
            ...previous,
            [name]: value
        }));
    };
    const handleClear = () => {
        setProduct({ ...emptyProduct });
        setEditId(null);
        setMessage("");
        setError("");
    };
    const handleEdit = (item) => {
        setProduct({
            productId: item.productId || "",
            name: item.name || "",
            Category: item.Category || "",
    price: item.price ?? "",
        disCounted: item.disCounted ?? "",
            offerPercentage: item.offerPercentage ?? "",
    ratings: item.ratings ?? "",
            ratingUsers: item.ratingUsers ?? "",
          image: item.image || "",
         description: item.description || "",
            stock: item.stock ?? ""
        });
        setEditId(item._id);
        setMessage("");
        setError("");
        window.scrollTo({
        top: 0,
        behavior: "smooth"
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        if (
            !product.productId ||
            !product.name ||
            !product.Category ||
            product.price === "" ||
            product.disCounted === "" ||
            !product.image ||
            !product.description ||
            product.stock === ""
        ) {
            setError("Please fill all required fields.");
            return;
        }
        const duplicateId = products.some(
            (item) =>
                String(item.productId).toLowerCase() ===
                    product.productId.trim().toLowerCase() &&
                item._id !== editId
        );
        if (duplicateId) {
            setError(
       "This Product ID already exists. Please enter a different ID." );
            return;
        }
        const originalPrice = Number(product.price);
        const discountedPrice = Number(product.disCounted);
        const stockValue = Number(product.stock);
        if (
            !Number.isFinite(originalPrice) ||
            !Number.isFinite(discountedPrice) ||
            originalPrice <= 0 ||
            discountedPrice <= 0 ||
            discountedPrice > originalPrice
        ) {
         setError(
         "Original price must be greater than zero, and discounted price must not exceed original price."
            );
            return;
        }
        if (!Number.isInteger(stockValue) || stockValue < 0) {
            setError("Stock must be a non-negative whole number.");
            return;
        }

        const productData = {
            ...product,
            productId: product.productId.trim(),
            price: originalPrice,
            disCounted: discountedPrice,
            offerPercentage: Number(product.offerPercentage || 0),
            ratings: Number(product.ratings || 0),
            ratingUsers: Number(product.ratingUsers || 0),
            stock: stockValue
        };
        try {
     setLoading(true);
            if (editId) {
                const response = await axios.put(
                    `${API}/updateProduct/${editId}`,
                    productData
                );
                setMessage(
                    response.data.message || "Product updated successfully!"
                );
            } else {
             const response = await axios.post(
                    `${API}/addProducts`,
                    productData
                );
                setMessage(
                    response.data.message || "Product added successfully!"
                );
            }
            setProduct({ ...emptyProduct });
            setEditId(null);
            await getProducts();
        } catch (err) {
            console.log("Product save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save product."
            );
        } finally {
            setLoading(false);
        }
    };
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );
        if (!confirmDelete) return;
   try {
   await axios.delete(`${API}/deleteProduct/${id}`);
 setMessage("Product deleted successfully!");
     setError("");
  if (editId === id) {
   setProduct({ ...emptyProduct });
     setEditId(null);
            }
            await getProducts();
        } catch (err) {
         setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };
    return (
        <div className="addProductPage">
            <Paper className="addProductContainer" elevation={3}>
    <Typography variant="h4" className="pageTitle">
      {editId ? "Update Product" : "Add New Product"}
       </Typography>
     <Typography className="pageSubtitle">
                    {editId
                        ? "Edit the product details in your Shopping Zone store"
                        : "Add products to your Shopping Zone store"} </Typography>
                {message && (
       <Alert severity="success" sx={{ mb: 2 }}>
       {message}
                    </Alert>
                )}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                <form onSubmit={handleSubmit}>
                    <div className="textField">
                        <TextField
                            label="Product ID"
                            name="productId"
                            value={product.productId}
                            onChange={handleChange}
                            fullWidth
                            required
                            placeholder="Example: SZ001"
                        />
                        <TextField
                            label="Product Name"
                            name="name"
                            value={product.name}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
             <TextField
                label="Category"
                            name="Category"
                            value={product.Category}
                            onChange={handleChange}
                            fullWidth
                            required />
                        <TextField
                            label="Original Price"
                            name="price"
                            type="number"
                            value={product.price}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                        <TextField
                            label="Discounted Price"
                            name="disCounted"
                            type="number"
                            value={product.disCounted}
                            onChange={handleChange}
                            fullWidth
                            required
                        />
                        <TextField
                            label="Offer Percentage"
                            name="offerPercentage"
                            type="number"
                            value={product.offerPercentage}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Rating"
                            name="ratings"
                            type="number"
                            value={product.ratings}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Rating Users"
                            name="ratingUsers"
                            type="number"
                            value={product.ratingUsers}
                            onChange={handleChange}
                            fullWidth/>
                        <TextField
                            label="Image URL"
                            name="image"
                            value={product.image}
                            onChange={handleChange}
                            fullWidth
                            required/>
                        <TextField
                            label="Stock"
                            name="stock"
                            type="number"
                            value={product.stock}
                            onChange={handleChange}
                            fullWidth
                            required />
                        <TextField
                            label="Description"
                            name="description"
                            value={product.description}
                            onChange={handleChange}
                            fullWidth
                            multiline
                            rows={3}
                            required
                        />

                    </div>

                    {product.image && (
                        <div className="formImagePreview">
                            <img
                                src={product.image}
                                alt="Product Preview"
                            />
                        </div>
                    )}

                    <div className="buttontextField">
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={loading} >
                            {loading
                                ? "Please wait..."
                                : editId
                                    ? "Update Product"
                                    : "Add Product"}
                        </Button>
                        <Button
                            type="button"
                            variant="outlined"
                            onClick={handleClear}
                        >
                            {editId ? "Cancel Edit" : "Clear"}
                        </Button>
                    </div>
                </form>
            </Paper>

            <div className="productDisplay">
                <div className="productDisplayHeader">
                    <div>
                        <Typography variant="h4">
                            All Products
                        </Typography>
                        <span className="productCount">
                            {filteredProducts.length} / {products.length} Products
                        </span>
                    </div>
                    <div className="productSearchBox">
                        <TextField
                            label="Search by Product ID"
                            placeholder="Enter exact Product ID"
                            value={productSearch}
                            onChange={(e) =>
                                setProductSearch(e.target.value)
                            }
                            size="small"
                            fullWidth
                        />
                        <Button
                            variant="outlined"
                            onClick={() => setProductSearch("")}
                        >
                            Clear
                        </Button>
                    </div>
                </div>
                {filteredProducts.length === 0 ? (
                    <div className="emptyProducts">
                        <h3>
                            {products.length === 0
                                ? "No Products Available"
                                : "No Matching Products Found"}
                        </h3>
                        <p>
                            {products.length === 0
                                ? "Add your first product using the form above."
                                : "Enter an exact Product ID to find a product."}
                        </p>
                    </div>

                ) : (

                    <div className="productTableWrapper">

                        <table className="productTable">

                            <thead>
                                <tr>
                                    <th>Product ID</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Original Price</th>
                                    <th>Discounted Price</th>
                                    <th>Edit</th>
                                    <th>Delete</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredProducts.map((item) => (

                                    <tr key={item._id}>
                                        <td className="tableProductId">
                                            {item.productId || "N/A"}
                                        </td>
                                        <td className="tableProductName">
                                            {item.name}
                                        </td>
                                        <td>
                                            <span className="categoryBadge">
                                                {item.Category}
                                            </span>
                                        </td>
                                        <td className="tableOriginal">
                                            ₹{item.price}
                                        </td>
                                        <td className="tablePrice">
                                            ₹{item.disCounted}
                                        </td>
                                        <td>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                size="small"
                                                onClick={() => handleEdit(item)}
                                            >
                                                Edit
                                            </Button>
                                        </td>
                                        <td>
                                            <Button
                                                variant="contained"
                                                color="error"
                                                size="small"
                                                onClick={() => handleDelete(item._id)}
                                            >
                                                Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
               </table>
             </div>
      )}
   </div>
 </div>
    );
};
export default AddProduct;

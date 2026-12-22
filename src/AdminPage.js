
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FiPackage,
  FiShoppingBag,
  FiTruck,
  FiCheckCircle,
  FiRefreshCw,
  FiTrash2,
  FiSearch,
  FiX
} from "react-icons/fi";
import "./AdminPage.css";

const API = "http://localhost:5000";
const ORDER_API = `${API}/api/orders`;
const deliveryStatuses = [
  "Order Placed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled"
];
const paymentStatuses = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded"
];
function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("orders");
  const [searchOrderId, setSearchOrderId] = useState("");
  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError("");
      const [orderResponse, productResponse] = await Promise.all([
        axios.get(`${ORDER_API}/allOrders`),
        axios.get(`${API}/getProducts`)
      ]);
      const orderData = orderResponse.data;
      const productData = productResponse.data;
      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.orders || []
      );
      setProducts(
        Array.isArray(productData)
          ? productData
          : productData.products || []
      );

    } catch (err) {
      console.error("Admin data error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load admin data. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAdminData();
  }, []);
  const filteredOrders = orders.filter((order) => {
    const searchValue = searchOrderId.trim().toLowerCase();
    if (!searchValue) return true;
    const customOrderId = String(order.orderId || "").toLowerCase();
    const mongoOrderId = String(order._id || "").toLowerCase();
    return (
      customOrderId.includes(searchValue) ||
      mongoOrderId.includes(searchValue)
    );
  });
  const updateDeliveryStatus = async (orderId, orderStatus) => {
    try {
      const response = await axios.put(
        `${ORDER_API}/updateStatus/${orderId}`,
        { orderStatus }
      );
      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update delivery status."
      );
    }
  };
  const updatePaymentStatus = async (orderId, paymentStatus) => {
    try {
      const response = await axios.put(
        `${ORDER_API}/updatePayment/${orderId}`,
        { paymentStatus }
      );
      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update payment status."
      );
    }
  };
  const deleteProduct = async (product) => {
    const productId = product._id;
    if (!window.confirm(`Delete "${product.name}"?`)) {
      return;
    }
    try {
      await axios.delete(`${API}/deleteProduct/${productId}`);
      setProducts((previous) =>
        previous.filter((item) => item._id !== productId)
      );
      alert("Product deleted successfully.");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete product."
      );
    }
  };
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const pendingOrders = orders.filter(
    (order) =>
      !["Delivered", "Cancelled"].includes(order.orderStatus)
  ).length;
  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-IN");
  };
  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };
  if (loading) {
    return (
      <div className="adminLoading">
        <FiRefreshCw className="loadingIcon" />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }
  return (
    <div className="adminPage">
      <header className="adminPageHeader">
        <div>
          <h1>ShoppingZone Admin</h1>
          <p>Manage customer orders and products</p>
        </div>
        <button
          className="refreshButton"
          onClick={fetchAdminData} >
          <FiRefreshCw /> Refresh
        </button>
      </header>
      {error && (
        <div className="adminError">{error}</div>
      )}
      <section className="adminStats">
        <div className="adminStatCard">
          <div className="statIcon blue">
            <FiShoppingBag />
          </div>
          <div>
            <p>Total Orders</p>
            <h2>{totalOrders}</h2>
          </div>
        </div>
        <div className="adminStatCard">
          <div className="statIcon purple">
            <FiPackage />
          </div>
          <div>
            <p>Total Products</p>
            <h2>{totalProducts}</h2>
          </div>
        </div>
        <div className="adminStatCard">
          <div className="statIcon orange">
            <FiTruck />
          </div>
          <div>
            <p>Pending Orders</p>
            <h2>{pendingOrders}</h2>
          </div>
        </div>
        <div className="adminStatCard">
          <div className="statIcon green">
            <FiCheckCircle />
          </div>
          <div>
            <p>Delivered Orders</p>
            <h2>{deliveredOrders}</h2>
          </div>
        </div>

      </section>
      <div className="adminTabs">
        <button
          className={activeTab === "orders" ? "active" : ""}
          onClick={() => setActiveTab("orders")} >
          <FiShoppingBag />
          Customer Orders ({totalOrders})
        </button>
        <button
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          <FiPackage />
          All Products ({totalProducts})
        </button>
      </div>
      {activeTab === "orders" && (
        <section className="adminSection">
          <div className="adminSectionHeading">
            <div>
              <h2>Customer Orders</h2>
              <p>
                View customer information and manage order status.
              </p>
            </div>
          </div>
          <div className="orderSearchContainer">
            <div className="orderSearchBox">
              <FiSearch className="orderSearchIcon" />
              <input
                type="text"
                placeholder="Paste Order ID here..."
                value={searchOrderId}
                onChange={(e) =>
                  setSearchOrderId(e.target.value)
                } />
              {searchOrderId && (
                <button
                  type="button"
                  className="clearSearchButton"
                  onClick={() => setSearchOrderId("")}
                  title="Clear search" >
                  <FiX />
                </button>
              )}
            </div>
            <span className="searchResultCount">
              {filteredOrders.length} order(s) found
            </span>
          </div>
    
          {filteredOrders.length === 0 ? (
            <div className="adminEmpty">
              <FiShoppingBag />
              <h3>
                {searchOrderId
                  ? "No matching order found"
                  : "No orders found"}
              </h3>
              <p>
                {searchOrderId
                  ? "Please check the Order ID and try again."
                  : "Customer orders will appear here after checkout."}
              </p>
            </div>
          ) : (
            <div className="adminTableWrapper">
              <table className="adminTable ordersTable">
                <thead>
                  <tr>
                    <th>Order Details</th>
                    <th>Customer Details</th>
                    <th>Products</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Delivery Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <strong>
                          {order.orderId || order._id}
                        </strong>
                        <small>
                          {formatDate(order.createdAt)}
                        </small>
                      </td>
                      <td>
                        <strong>{order.customerName}</strong>
                        <small>{order.userPhone}</small>
                        <small>
                          {order.customerEmail || "No email"}
                        </small>
                        <div className="customerAddress">
                          {order.address}
                        </div>
                      </td>
                      <td>
                        <div className="orderedProducts">
                          {(order.products || []).map((item, index) => (
                            <div
                              className="orderedProduct"
                              key={`${item.productId}-${index}`}
                            >
                              {item.productImage && (
                                <img
                                  src={item.productImage}
                                  alt={item.productName}
                                />
                              )}
                              <div>
                                <strong>{item.productName}</strong>
                                <small>
                                  ID: {item.productId}
                                </small>
                                <small>
                                  Qty: {item.quantity} ×{" "}
                                  {formatPrice(item.price)}
                                </small>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td>
                        <strong className="orderAmount">
                          {formatPrice(order.totalAmount)}
                        </strong>

                        <small>{order.paymentMethod}</small>
                      </td>
                      <td>
<span
    className={`statusBadge payment-${String(
                            order.paymentStatus || "Pending"
                          ).toLowerCase()}`}
                        >
                          {order.paymentStatus || "Pending"}
                        </span>

                        <select
                          className="statusSelect"
                          value={order.paymentStatus || "Pending"}
                          onChange={(event) =>
                            updatePaymentStatus(
                              order._id,
                              event.target.value
                            )
                          }
                        >

                          {paymentStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}

                        </select>

                      </td>
                      <td>
                        <span className="statusBadge deliveryStatusBadge">
                          {order.orderStatus || "Order Placed"}
                        </span>
                        <select
                          className="statusSelect"
                          value={order.orderStatus || "Order Placed"}
                          onChange={(event) =>
                            updateDeliveryStatus(
                              order._id,
                              event.target.value
                            )
                          } >
     {deliveryStatuses.map((status) => (
       <option key={status} value={status}>
        {status}
       </option>
        ))}
    </select>
           </td>
     </tr>
       ))}
      </tbody>
     </table>
   </div>
          )}
        </section>
      )}

      {activeTab === "products" && (
        <section className="adminSection">
          <div className="adminSectionHeading">
            <div>
              <h2>All Products</h2>
              <p>Products currently available in your store.</p>
            </div>
          </div>

          {products.length === 0 ? (

            <div className="adminEmpty">
              <FiPackage />
              <h3>No products found</h3>
              <p>Add products from your Add Product page.</p>
            </div>
          ) : (
            <div className="adminTableWrapper">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Image</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <strong>
                          {product.productId || "-"}
                        </strong>
                      </td>
                      <td>
                        {product.image ? (
                          <img
                            className="adminProductImage"
                            src={product.image}
                            alt={product.name}
                          />
                        ) : (
                          <span className="noProductImage">
                            No image
                          </span>
                        )}
                      </td>
                      <td>
                        <strong>{product.name}</strong>
                      </td>
                      <td>{product.Category || "-"}</td>
                      <td>
                        <strong className="orderAmount">
                          {formatPrice(
                            product.disCounted || product.price
                          )}
                        </strong>
                      </td>
                      <td>{product.stock ?? 0}</td>
                      <td>
                        <button
                          className="deleteProductButton"
                          onClick={() => deleteProduct(product)}
                        >
                          <FiTrash2 /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

    </div>
  );
}

export default AdminPage;

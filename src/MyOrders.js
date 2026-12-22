
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiUser,
  FiPackage,
  FiHeart,
  FiLogOut,
  FiCalendar,
  FiMapPin,
  FiCreditCard,
  FiXCircle,
  FiTruck,
  FiShoppingBag,
  FiRefreshCw
} from "react-icons/fi";

import "./MyOrders.css";
const API = "http://localhost:5000/api/orders";
const normalizePhone = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "")
  return digits.length >= 10
    ? digits.slice(-10)
    : digits;
};
const MyOrders = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const fetchOrders = async (phone) => {
    try {
      setLoading(true);
      setError("");
      const cleanPhone = normalizePhone(phone);
      const response = await axios.get(
        `${API}/myOrders/${encodeURIComponent(cleanPhone)}`
      );
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error(
        "Error fetching orders:",
        error.response?.data || error
      );
      setError(
        error.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const savedUser = localStorage.getItem("loggedInUser");
    if (!savedUser) {
      setLoading(false);
      navigate("/login");
      return;
    }
    try {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      const phone = normalizePhone(parsedUser.phone);
      if (phone.length !== 10) {
        setError(
          "Your account phone number is invalid. Please log in again."
        );
        setLoading(false);
        return;
      }
      fetchOrders(phone);
    } catch (error) {
      console.error("Invalid user data:", error);
      setLoading(false);
      navigate("/login");
    }
  }, [navigate]);
  const handleCancelOrder = async (order) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to cancel order ${
        order.orderId || order._id
      }?`
    );
    if (!confirmCancel) return;
    try {
      setCancellingId(order._id);
      const cleanPhone = normalizePhone(user.phone);
      const response = await axios.put(
        `${API}/cancelOrder/${order._id}`,
        {
          userPhone: cleanPhone
        }
      );
      alert(response.data.message || "Order cancelled successfully.");
      await fetchOrders(cleanPhone);
    } catch (error) {
      console.error("Cancel order error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to cancel order."
      );
    } finally {
      setCancellingId(null);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("loggedInUser")
    window.dispatchEvent(new Event("userLogout"));
    navigate("/");
  };
  const handleTrackOrder = (order) => {
    navigate(`/track-order/${order._id}`);
  };
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN");
  };
  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };
  if (!user) return null;
  return (
    <div className="account-page">
      <aside className="account-sidebar">
        <div className="account-user">
          <div className="account-avatar">
            <FiUser />
          </div>
          <h3>{user.name || "User"}</h3>
          <p>{user.email || user.phone}</p>
        </div>
        <div className="account-menu">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              isActive
                ? "account-menu-item active"
                : "account-menu-item"
            }
          >
            <FiUser />
            <span>My Profile</span>
          </NavLink>
          <NavLink
            to="/my-orders"
            className={({ isActive }) =>
              isActive
                ? "account-menu-item active"
                : "account-menu-item"
           } >
            <FiPackage />
            <span>My Orders</span>
          </NavLink>
          <NavLink
            to="/wishlist"
            className={({ isActive }) =>
              isActive
                ? "account-menu-item active"
                : "account-menu-item"
            } >
            <FiHeart />
            <span>My Wishlist</span>
          </NavLink>
          <button
            type="button"
            className="account-menu-item account-logout"
            onClick={handleLogout}
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="account-content">
        <div className="orders-heading">
          <div>
            <h2>My Orders</h2>
            <p>Track and manage your ShoppingZone purchases.</p>
          </div>
          <div className="orders-count">
            <FiPackage />
            {orders.length} Orders
          </div>
        </div>
        {!loading && !error && orders.length > 0 && (
          <button
            type="button"
            className="orders-refresh-btn"
            onClick={() => fetchOrders(user.phone)}
          >
            <FiRefreshCw />
            Refresh Orders
          </button>
        )}
        {loading ? (
          <div className="orders-message">
            <FiPackage />
            <p>Loading your orders...</p>
          </div>
        ) : error ? (  
          <div className="orders-message">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => fetchOrders(user.phone)}
            >
              TRY AGAIN
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-orders">

            <FiShoppingBag className="empty-orders-icon" />

            <h3>No Orders Yet!</h3>

            <p>
              You haven't placed any orders.
              Start shopping to see your orders here.
            </p>

            <button onClick={() => navigate("/shop")}>
              START SHOPPING
            </button>

          </div>

        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const products = order.products?.length
                ? order.products
                : [
                    {
                      productId: order.productId,
                      productName: order.productName,
                      productImage: order.productImage,
                      quantity: order.quantity,
                      price: order.price,
                      total: order.totalAmount
                    }
                  ];
              const status = order.orderStatus || "Order Placed";
              const isCancelled =
                status.toLowerCase() === "cancelled";
              const canCancel = [
                "Order Placed",
                "Processing"
              ].includes(status);
              return (
                <div className="order-card" key={order._id}>
                  <div className="order-card-header">
                    <div>
                      <span>ORDER ID</span>
                      <h4>
                        {order.orderId || order._id}
                      </h4>
                      <p className="order-date">
                        Ordered on {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`order-status ${
                        status.toLowerCase().replace(/\s+/g, "-")
                      }`} >
                      {status}
                    </span>
                  </div>
                  <div className="order-products-list">
                    {products.map((product, index) => (
                      <div
                        className="order-product"
                        key={product.productId || index}
                      >
                        <img
                          src={
                            product.productImage ||
                            "https://placehold.co/120x120?text=Product"
                          }
                          alt={product.productName || "Product"}
                        />
                        <div className="order-product-info">
                          <h3>
                            {product.productName || "Product"}
                          </h3>
                          <p>
                            Product ID: {product.productId || "N/A"}
                          </p>
                          <p>
                            Quantity: {product.quantity || 1}
                          </p>
                          <p>
                            Price: ₹{formatPrice(product.price)}
                          </p>
                          <h4>
                            ₹
                            {formatPrice(
                              product.total ??
                              (
                                Number(product.price || 0) *
                                Number(product.quantity || 1)
                              )
                            )}
                          </h4>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="order-total">
                    <span>Total Amount</span>
                    <strong>
                      ₹{formatPrice(order.totalAmount)}
                    </strong>
                  </div>
                  <div className="order-information">
                    <div>
                      <FiCalendar />
                      <span>
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <FiCreditCard />
                      <span>
                        {order.paymentMethod || "Cash on Delivery"}
                      </span>
                    </div>
                    <div>
                      <FiMapPin />
                      <span>
                        {order.address || "Address not available"}
                      </span>
                    </div>
                  </div>

                  <div className="order-card-footer">
                    <div className="payment-info">
                      <span>Payment Status</span>
                      <strong>
                        {order.paymentStatus || "Pending"}
                      </strong>
                    </div>
                    <div className="order-action-buttons">
                      <button
                        type="button"
                        className="track-order-btn"
                        onClick={() => handleTrackOrder(order)}
                      >
                        <FiTruck />
                        Track Order
                      </button>
                      {canCancel && !isCancelled && ( <button
                          type="button"
                          className="cancel-order-btn"
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancelOrder(order)}
                        >
                          <FiXCircle />
                          {cancellingId === order._id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyOrders;


import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  FiArrowLeft,
  FiPackage,
  FiCheckCircle,
  FiTruck,
  FiMapPin,
  FiClock,
  FiShoppingBag
} from "react-icons/fi";

import "./OrderTracking.css";

const API = "http://localhost:5000/api/orders";

const normalizePhone = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const trackingSteps = [
  {
    status: "Order Placed",
    title: "Order Confirmed",
    description: "Your order has been successfully placed.",
    icon: FiCheckCircle
  },
  {
    status: "Processing",
    title: "Preparing Your Order",
    description: "Your items are being prepared.",
    icon: FiPackage
  },
  {
    status: "Shipped",
    title: "Order Shipped",
    description: "Your package is on its way.",
    icon: FiTruck
  },
  {
    status: "Out for Delivery",
    title: "Out for Delivery",
    description: "Your package is reaching you soon.",
    icon: FiMapPin
  },
  {
    status: "Delivered",
    title: "Delivered Successfully",
    description: "Your order has been delivered.",
    icon: FiCheckCircle
  }
];
const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const savedUser = localStorage.getItem("loggedInUser");
        if (!savedUser) {
          navigate("/login");
          return;
        }
        const user = JSON.parse(savedUser);
        const phone = normalizePhone(user.phone);
        if (phone.length !== 10) {
          setError("Invalid account phone number. Please log in again.");
          return;
        }
        const response = await axios.get(
          `${API}/myOrders/${encodeURIComponent(phone)}`
        );
        const orders = response.data.orders || [];
        const selectedOrder = orders.find(
          (item) =>
            String(item._id) === String(orderId) ||
            String(item.orderId) === String(orderId)
        );
        if (!selectedOrder) {
          setError("Order not found.");
          return;
        }
        setOrder(selectedOrder);
      } catch (err) {
        console.error("Tracking error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load order tracking details."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId, navigate]);

  if (loading) {
    return (
      <div className="tracking-message">
        <FiPackage />
        <h3>Loading order tracking...</h3>
      </div>
    );
  }
  if (error || !order) {
    return (
      <div className="tracking-message">
        <FiPackage />
        <h3>{error || "Order not found"}</h3>
        <button onClick={() => navigate("/my-orders")}>
          Back to My Orders
        </button>
      </div>
    );
  }
  const currentStatus = order.orderStatus || "Order Placed";
  const currentStep = trackingSteps.findIndex(
    (step) => step.status.toLowerCase() === currentStatus.toLowerCase()
  )
  const isCancelled = currentStatus.toLowerCase() === "cancelled";
  const products = order.products?.length
    ? order.products
    : [{
        productId: order.productId,
        productName: order.productName,
        productImage: order.productImage,
        quantity: order.quantity,
        price: order.price
      }];
  return (
    <div className="tracking-page">
      <button
        className="tracking-back"
        onClick={() => navigate("/my-orders")}
      >
        <FiArrowLeft /> Back to My Orders
      </button>
      <div className="tracking-heading">
        <div className="tracking-logo">
          <FiTruck />
        </div>
        <div>
          <h1>Track Your Order</h1>
          <p>Follow your ShoppingZone order delivery.</p>
        </div>
      </div>
      <div className="tracking-card">
        <div className="tracking-card-header">
          <div>
            <span>ORDER ID</span>
            <h3>{order.orderId || order._id}</h3>
          </div>
          <span className={`tracking-status ${
            isCancelled ? "cancelled" : "active"
          }`}>
            {currentStatus}
          </span>
        </div>
        <div className="tracking-products">
          {products.map((product, index) => (
            <div className="tracking-product" key={product.productId || index}>

              <img
                src={
                  product.productImage ||
                  "https://placehold.co/120x120?text=Product"
                }
                alt={product.productName || "Product"}
              />
              <div>
                <h3>{product.productName || "Product"}</h3>
                <p>Product ID: {product.productId || "N/A"}</p>
                <p>Quantity: {product.quantity || 1}</p>
                <strong>
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </strong>
              </div>

            </div>
          ))}
        </div>
        <div className="tracking-total">
          <span>Total Amount</span>
          <strong>
            ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
          </strong>
        </div>
      </div>
      <div className="tracking-card">
        <h2>Delivery Status</h2>
        {isCancelled ? (
          <div className="cancelled-message">
            <FiPackage />
            <h3>Your order has been cancelled</h3>
            <p>Please contact customer support if you need assistance.</p>
          </div>
        ) : (
          <div className="tracking-timeline">
            {trackingSteps.map((step, index) => {
              const completed = currentStep >= index;
              const Icon = step.icon;
              return (
                <div
                  className={`tracking-step ${
                    completed ? "completed" : ""
                  }`}
                  key={step.status}
                >
                  <div className="tracking-step-icon">
                    <Icon />
                  </div>
                  <div className="tracking-step-content">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>

                    {index === currentStep && (
                      <span className="current-tracking">
                        Current Status
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="tracking-card">

        <h2>Delivery Information</h2>
        <div className="delivery-info">
          <FiMapPin />
          <div>
            <h4>Delivery Address</h4>
            <p>{order.address || "Address not available"}</p>
          </div>
        </div>
        <div className="delivery-info">
          <FiClock />

          <div>
            <h4>Order Date</h4>
            <p>
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString("en-IN")
                : "N/A"}
            </p>
          </div>
        </div>
        <div className="delivery-info">
          <FiShoppingBag />
          <div>
            <h4>Payment Method</h4>
            <p>{order.paymentMethod || "Cash on Delivery"}</p>
          </div>
        </div>
        <div className="delivery-info">
          <FiCheckCircle />
          <div>
            <h4>Payment Status</h4>
            <p>{order.paymentStatus || "Pending"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default OrderTracking;

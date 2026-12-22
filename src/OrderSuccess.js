
import React from "react";
import { useNavigate } from "react-router-dom";
import "./OrderSuccess.css";
const OrderSuccess = () => {
  const navigate = useNavigate();
  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">
          ✓
        </div>
        <h1>Order Placed Successfully!</h1>
        <p className="success-message">
          Thank you for your purchase. Your order has been
          received and is being processed. We'll keep you
          updated on its status.
        </p>
        <div className="success-buttons">
          <button
            className="view-orders-btn"
            onClick={() => navigate("/my-orders")}
          >
            View Orders
          </button>
          <button
            className="continue-shopping-btn"
            onClick={() => navigate("/shop")}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;

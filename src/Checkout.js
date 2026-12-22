
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiChevronRight,
  FiTrash2,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiCreditCard,
  FiTruck
} from "react-icons/fi";

import "./Checkout.css";
const API = "http://localhost:5000/api/orders";
const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const cartProducts = location.state?.cart || [];
  const product = location.state?.product || null;

  const [products, setProducts] = useState(() => {
    if (cartProducts.length > 0) {
      return cartProducts.map(item => ({
        ...item,
        quantity: Number(item.quantity) || 1
      }));
    }
    if (product?._id) {
      return [{
        ...product,
        quantity: Number(location.state?.quantity) || 1
      }];
    }
    return [];
  });
  const [showCoupon, setShowCoupon] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(
    "Cash on Delivery"
  );
  const [form, setForm] = useState({
    phone: "",
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    apartment: "",
    pincode: "",
    city: "",
    state: ""
  });
  useEffect(() => {
    try {
      const savedUser = JSON.parse(
        localStorage.getItem("loggedInUser") || "null"
      );

      if (savedUser) {
        const nameParts = String(savedUser.name || "").split(" ");
        setForm(previous => ({
          ...previous,
          phone: savedUser.phone || "",
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
          email: savedUser.email || ""
        }));
      }
    } catch (err) {
      console.error("Unable to load user details:", err);
    }
  }, []);

  useEffect(() => {
    if (products.length === 0) {
      navigate("/shop", { replace: true });
    }
  }, [products.length, navigate]);
  const cartTotal = products.reduce((total, item) => {
    return (
      total +
      Number(item.disCounted ?? item.price ?? 0) *
      Number(item.quantity || 1)
    );
  }, 0);
  const totalQuantity = products.reduce((total, item) => {
    return total + Number(item.quantity || 1);
  }, 0)
  const shippingCharge = 0;
  const codCharge = 0;

  const totalAmount =
    cartTotal + shippingCharge + codCharge;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };
  const increaseQuantity = (id) => {
    setProducts(previous =>
      previous.map(item => {
        if (item._id !== id) return item;
        const currentQuantity = Number(item.quantity) || 1;
        const stock = Number(item.stock);
        if (
          Number.isFinite(stock) &&
          stock >= 0 &&
          currentQuantity >= stock
        ) {
          alert("Maximum available stock reached.");
          return item;
        }

        return {
          ...item,
          quantity: currentQuantity + 1
        };
      })
    );
  };
  const decreaseQuantity = (id) => {
    setProducts(previous =>
      previous.map(item =>
        item._id === id
          ? {
              ...item,
              quantity: Math.max(
                1,
                Number(item.quantity || 1) - 1
              )
            }
          : item
      )
    );
  };
  const removeProduct = (id) => {
    if (window.confirm("Remove this product from checkout?")) {
      setProducts(previous =>
        previous.filter(item => item._id !== id)
      );
    }
  };
  const handleCoupon = () => {
    if (!coupon.trim()) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }
    setCouponMessage(
      "Coupon validation is not configured yet."
    );
  };
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    if (loading) return;
    if (products.length === 0) {
      setError("Your cart is empty.");
      return;
    }
   
    if (
      !form.phone.trim() ||
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.address.trim() ||
      !form.pincode.trim() ||
      !form.city.trim() ||
      !form.state.trim()
    ) {
      setError("Please fill all required fields.");
      return;
    }
    const cleanPhone = String(form.phone)
      .replace(/\D/g, "")
      .slice(-10);
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }
    if (!/^[0-9]{6}$/.test(form.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }
    for (const item of products) {
      const quantity = Number(item.quantity);
      const price = Number(
        item.disCounted ?? item.price ?? 0
      );
      const stock = Number(item.stock);
      if (
        !item._id ||
        !item.name ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        (Number.isFinite(stock) && quantity > stock) ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        setError(
          `Please check the details or stock for ${
            item.name || "a product"
          }.`
        );
        return;
      }
    }
    const customerName =
      `${form.firstName} ${form.lastName}`.trim();
    const fullAddress = [
      form.address,
      form.apartment,
      form.city,
      form.state,
      form.pincode
    ]
      .filter(Boolean)
      .join(", ");
    const orderData = {
      userPhone: cleanPhone,
      customerName,
      customerEmail: form.email,
      products: products.map(item => ({
        productId: String(item._id),
        productName: item.name,
        productImage: item.image || "",
        quantity: Number(item.quantity),
        price: Number(
          item.disCounted ?? item.price ?? 0
        )
      })),
      paymentMethod: paymentMethod,

      address: fullAddress
    };

    try {
      setLoading(true);
      console.log("ORDER DATA:", orderData);
      const response = await axios.post(
        `${API}/createOrder`,
        orderData
      );
      if (response.data?.success && response.data?.order) {
        navigate("/order-success", {
          replace: true,
          state: {
            order: response.data.order
          }
        });
      } else {
        setError(
          response.data?.message ||
          "Unable to confirm your order."
        );
      }

    } catch (err) {
      console.error(
        "Place order error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        "Unable to place order. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };
  if (products.length === 0) return null;
  return (
    <div className="checkoutPage">
      <div className="checkoutLeft">
        <h1 className="checkoutTitle">
          CHECKOUT
        </h1>
        <form
          className="checkoutForm"
          onSubmit={handlePlaceOrder}
        >
          <section className="checkoutSection">
            <h3>Contact Information</h3>
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={form.phone}
              onChange={handleChange}
              maxLength="10"
              required
            />
          </section>
          <section className="checkoutSection">
            <h3>Shipping Address</h3>
            <div className="checkoutTwoColumns">
              <input
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                required
              />
              <input
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />
            <textarea
              name="address"
              placeholder="House number, street, area"
              value={form.address}
              onChange={handleChange}
              rows="4"
              required
            />
            <input
              name="apartment"
              placeholder="Apartment (Optional)"
              value={form.apartment}
              onChange={handleChange}
            />
            <div className="checkoutThreeColumns">
           <input
                name="pincode"
                placeholder="PIN Code"
                value={form.pincode}
                onChange={handleChange}
                maxLength="6"
                required
              />
              <input
                name="city"
                placeholder="City"
                value={form.city}
                onChange={handleChange}
                required
              />
              <input
                name="state"
                placeholder="State"
                value={form.state}
                onChange={handleChange}
                required
              />
            </div>
          </section>
          <section className="checkoutPayment">
            <h3>Payment Method</h3>
            <label
              className={`paymentOption ${
                paymentMethod === "Cash on Delivery"
                  ? "paymentSelected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="payment"
                value="Cash on Delivery"
                checked={
                  paymentMethod === "Cash on Delivery"
                }
                onChange={e =>
                  setPaymentMethod(e.target.value)
                }
              />
              <div className="paymentMethodIcon codIcon">
                <FiTruck />
              </div>
              <div className="paymentMethodInfo">
                <strong>Cash on Delivery</strong>
                <small>
                  Pay when your order arrives
                </small>
              </div>
              <span className="paymentCheck">
                {paymentMethod === "Cash on Delivery"
                  ? "✓"
                  : ""}
              </span>
            </label>
            <label
              className={`paymentOption ${
                paymentMethod === "UPI Online"
                  ? "paymentSelected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="payment"
                value="UPI Online"
                checked={
                  paymentMethod === "UPI Online"
                }
                onChange={e =>
                  setPaymentMethod(e.target.value)
                }
              />
              <div className="paymentMethodIcon upiIcon">
                <FiCreditCard />
              </div>
              <div className="paymentMethodInfo">
                <strong>UPI Online</strong>
                <small>
                  Pay using your preferred UPI app
                </small>
                <div className="upiLogos">
                  <span>GPay</span>
                  <span>PhonePe</span>
                  <span>Paytm</span>
                </div>
              </div>
              <span className="paymentCheck">
                {paymentMethod === "UPI Online"
                  ? "✓"
                  : ""}
              </span>
            </label>
            {paymentMethod === "UPI Online" && (
              <div className="upiNotice">
                <FiCreditCard />
                <span>
                  UPI payment gateway integration is required
                  to complete online payment.
                </span>
              </div>
            )}
          </section>
          {error && (
            <div className="checkoutError">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="placeOrderButton"
            disabled={loading}
          >
            {loading
              ? "PLACING ORDER..."
              : `PLACE ORDER · ₹${totalAmount.toLocaleString(
                  "en-IN"
                )}`}
          </button>
          <button
            type="button"
            className="continueShopping"
            onClick={() => navigate("/shop")}
          >
            Continue Shopping
          </button>
        </form>
      </div>
      <aside className="checkoutRight">
        <div className="checkoutSummary">
          <h3>Order Summary</h3>
          {products.map(item => {
            const itemPrice = Number(
              item.disCounted ?? item.price ?? 0
            );
            return (
              <div
                className="checkoutProduct"
                key={item._id}
              >
                <img
                  src={
                    item.image ||
                    "https://placehold.co/120x120?text=Product"
                  }
                  alt={item.name}
                />
                <div className="checkoutProductInfo">
                  <h3>{item.name}</h3>
                  <p>
                    QUANTITY: {item.quantity}
                  </p>
                  <div className="checkoutQuantity">
                    <button
                      type="button"
                      onClick={() =>
                        decreaseQuantity(item._id)
                      }
                    >
                      <FiMinus />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        increaseQuantity(item._id)
                      }  >
                      <FiPlus />
                    </button>
                  </div>
                </div>
                <div className="checkoutProductPrice">
                  <strong>
                    ₹{(
                      itemPrice * item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    onClick={() =>
                      removeProduct(item._id)
                    } >
                    <FiTrash2 /> REMOVE
                  </button>
                </div>
              </div>
            );
          })}
          <div className="checkoutTotals">
            <div className="totalRow">
              <span>ITEMS</span>
              <strong>{totalQuantity}</strong>
            </div>
            <div className="totalRow">
              <span>CART TOTAL</span>
              <strong>
                ₹{cartTotal.toFixed(2)}
              </strong>
            </div>
            <div className="totalRow">
              <span>SHIPPING CHARGE</span>
              <strong>FREE</strong>
            </div>
            <div className="totalRow">
              <span>COD CHARGE</span>
              <strong>FREE</strong>
            </div>
            <div className="totalRow grandTotal">
              <span>TOTAL</span>
              <strong>
                ₹{totalAmount.toFixed(2)}
              </strong>
            </div>
          </div>
          <div className="selectedPaymentSummary">
            <span>Selected Payment</span>
            <strong>{paymentMethod}</strong>
          </div>
          <div className="checkoutSecure">
            <FiShoppingBag />
            <span>Secure Checkout</span>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Checkout;

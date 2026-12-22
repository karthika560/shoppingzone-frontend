
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiX,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiShoppingBag
} from "react-icons/fi";
import { useCart } from "./CartContext";
import "./CartSidebar.css";
const CartSidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    totalProducts,
    subtotal
  } = useCart();
  const handlePlaceOrder = () => {
    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty. Please add products first.");
      return;
    }
    const checkoutData = {
      cart: cartItems,
      quantity: totalProducts
    };
    onClose();
    navigate("/checkout", {
      state: checkoutData
    });
  };
  return (
    <>
      {open && (
        <div
          className="cartOverlay"
          onClick={onClose}
        />
      )}
      <aside className={`cartSidebar ${open ? "cartOpen" : ""}`}>
        <div className="cartHeader">
          <div>
            <h2>SHOPPING CART</h2>
            <p>{totalProducts} Products</p>
          </div>
          <button
            type="button"
            className="cartClose"
            onClick={onClose}
          >
            <FiX />
          </button>
        </div>
        {cartItems.length === 0 ? (
          <div className="emptyCart">
            <FiShoppingBag />
            <h3>Your Cart is Empty</h3>
            <p>Add products to start shopping.</p>
            <button
              onClick={() => {
                onClose();
                navigate("/shop");
              }} >
              CONTINUE SHOPPING
            </button>
          </div>
        ):(
          <>
            <div className="cartProducts">
              {cartItems.map((item) => {
                const price = Number(
                  item.disCounted || item.price || 0
                );
                return (
                  <div
                    className="cartProduct"
                    key={item._id}
                  >
                    <img
                      src={
                        item.image ||
                        "https://placehold.co/100x100?text=Product"
                      }
                      alt={item.name}
                    />
                    <div className="cartProductDetails">
                      <h3>{item.name}</h3>
                      <p className="cartProductPrice">
                        ₹{price.toLocaleString("en-IN")}
                      </p>
                      <div className="cartQuantity">
                        <button
                          onClick={() => decreaseQuantity(item._id)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <FiMinus />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => increaseQuantity(item._id)}
                          disabled={
                            item.quantity >= Number(item.stock)
                          }
                          aria-label="Increase quantity"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>
                    <div className="cartProductRight">
                      <strong>
                        ₹{(price * item.quantity).toLocaleString("en-IN")}
                      </strong>
                      <button
                        className="cartRemove"
                        onClick={() => removeFromCart(item._id)}
                        aria-label="Remove product"
                      >
                        <FiTrash2 />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="cartFooter">
              <div className="cartTotalRow">
                <span>Total Products</span>
                <strong>{totalProducts}</strong>
              </div>
              <div className="cartTotalRow">
                <span>Subtotal</span>
                <strong>
                  ₹{subtotal.toLocaleString("en-IN")}
                </strong>
              </div>
              <p className="cartShippingText">
                Shipping charges calculated at checkout.
              </p>
              <button
                type="button"
                className="cartPlaceOrder"
                onClick={handlePlaceOrder}
              >
                PLACE ORDER
              </button>
              <button
                type="button"
                className="cartContinue"
                onClick={() => {
                  onClose();
                  navigate("/shop");
                }}
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
export default CartSidebar;

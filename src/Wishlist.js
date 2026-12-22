
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiTrash2,
  FiShoppingCart,
  FiArrowLeft
} from "react-icons/fi";

import "./Wishlist.css";

const Wishlist = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  // LOAD SAVED WISHLIST
  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("wishlist") || "[]"
    );

    setProducts(saved);
  }, []);

  // REMOVE PRODUCT
  const handleRemove = (id) => {
    const updated = products.filter(
      (item) => item._id !== id
    );

    setProducts(updated);

    localStorage.setItem(
      "wishlist",
      JSON.stringify(updated)
    );
  };

  // BUY NOW
  const handleBuyNow = (product) => {
    navigate("/checkout", {
      state: {
        product: product,
        quantity: 1
      }
    });
  };

  return (
    <div className="wishlistPage">

      <div className="wishlistHeader">
        <div>
          <h2><FiHeart /> My Wishlist</h2>
          <p>All your favourite products in one place.</p>
        </div>

        <span>{products.length} Items</span>
      </div>

      {products.length === 0 ? (

        <div className="wishlistEmpty">
          <FiHeart className="emptyHeart" />

          <h2>Your Wishlist is Empty!</h2>

          <p>
            Save your favourite products by clicking the
            heart icon in the Shop.
          </p>

          <button onClick={() => navigate("/shop")}>
            <FiArrowLeft /> Continue Shopping
          </button>
        </div>

      ) : (

        <div className="wishlistGrid">

          {products.map((item) => (

            <div className="wishlistCard" key={item._id}>

              <div className="wishlistImage">
                <img
                  src={
                    item.image ||
                    "https://placehold.co/300x300?text=Product"
                  }
                  alt={item.name}
                />

                <button
                  className="wishlistRemove"
                  onClick={() => handleRemove(item._id)}
                  title="Remove"
                >
                  <FiTrash2 />
                </button>
              </div>

              <div className="wishlistDetails">

                <p>{item.Category}</p>

                <h3>{item.name}</h3>

                <div className="wishlistPrice">
                  <strong>
                    ₹{Number(
                      item.disCounted || item.price
                    ).toLocaleString("en-IN")}
                  </strong>

                  {Number(item.disCounted) > 0 &&
                    Number(item.price) > Number(item.disCounted) && (
                      <del>
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </del>
                    )}
                </div>

                <p className="wishlistRating">
                  ⭐ {item.ratings || 0} / 5
                </p>

                <button
                  className="wishlistBuy"
                  disabled={Number(item.stock) <= 0}
                  onClick={() => handleBuyNow(item)}
                >
                  <FiShoppingCart />
                  {Number(item.stock) > 0
                    ? "Buy Now"
                    : "Out of Stock"}
                </button>

                <button
                  className="wishlistRemoveText"
                  onClick={() => handleRemove(item._id)}
                >
                  Remove from Wishlist
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
};

export default Wishlist;

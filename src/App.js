
import React from 'react';
import Header from './Header';
import { Routes, Route } from "react-router-dom";

import Home from './Home';
import Shop from './Shop';
import Category from './Category';
import AddProduct from './AddProduct';
import Footer from './Footer';
import Login from "./Login";
import Profile from "./Profile";
import MyOrders from "./MyOrders";
import Wishlist from "./Wishlist";
import OrderSuccess from "./OrderSuccess";
import OrderTracking from "./OrderTracking";
import Checkout from './Checkout';
import AdminPage from './AdminPage';

import { CartProvider } from "./CartContext";

const App = () => {
    return (
        <CartProvider>

            <Header />

            <Routes>
 
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/category" element={<Category />} />
                <Route path="/add-product" element={<AddProduct />} />
                <Route path="/login" element={<Login />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/my-orders" element={<MyOrders />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route
                    path="/track-order/:orderId"
                    element={<OrderTracking />}
                />
            </Routes>
            <Footer />
        </CartProvider>
    );
};

export default App;

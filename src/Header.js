
import React, { useEffect, useState, useRef } from 'react';

import {
  FiSearch,
  FiUser,
  FiHeart,
  FiShoppingBag,
  FiX,
  FiPackage,
  FiLogOut,
   FiShield
} from 'react-icons/fi';

import { useCart } from "./CartContext";
import CartSidebar from "./CartSidebar";
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
const Header = () => {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { totalProducts } = useCart();
  const profileRef = useRef(null);
  useEffect(() => {
    const loadUser = () => {
      const savedUser = localStorage.getItem('loggedInUser');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (error) {
          console.error('Invalid user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);

      }

    };
    loadUser();
    window.addEventListener('userLogin', loadUser);
    window.addEventListener('userLogout', loadUser);
    return () => {
      window.removeEventListener('userLogin', loadUser);
      window.removeEventListener('userLogout', loadUser);
    };
  }, []);
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);
  const handleSearch = (e) => {
    e.preventDefault();
    const searchValue = searchText.trim();
    if (searchValue === '') return;
    navigate(`/shop?search=${encodeURIComponent(searchValue)}`);
    setShowSearch(false);
  };
  const handleProfileClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowProfile((previous) => !previous);
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setUser(null);
    setShowProfile(false);
    window.dispatchEvent(new Event('userLogout'));
    navigate('/');

  };

  const handleCartClick = () => {
    setShowProfile(false);
    setCartOpen(true);

  };
  return (
    <>
      <div className="scroll-container">
<marquee>
          Free shipping. Easy Exchange Available. 200/- Advance required for confirmation
        </marquee>
      </div>
      <div className="header-container">
        <div className="logo">
          <img
            height="80px"
            src="https://cdn.cartpe.in/images/store_logo_sm/69906fd20664a.jpeg"
            alt="shopping logo"
          />
        </div>
        <div>
          <div className="menu">
            <Link to="/">HOME</Link>
            <Link to="/shop">SHOP</Link>
            <Link to="/category">CATEGORY</Link>
          </div>
        </div>

        <div className="icons">
          <button
            type="button"
            className="header-icon-button"
            onClick={() => setShowSearch(!showSearch)}
            aria-label="Search products"
          >
            {showSearch ? <FiX /> : <FiSearch />}
          </button>
          <div
            className="profile-dropdown-container"
            ref={profileRef}
          >
            <button
              type="button"
              className="header-icon-button profile-icon"
              aria-label="User account"
              onClick={handleProfileClick}
            >
              <FiUser />
              {user && (
                <span className="login-indicator"></span>
              )}
            </button>
            {showProfile && user && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-header">
                <strong>
                    Hello, {user.name || 'User'}
                  </strong>
                  <span>{user.phone}</span>
                </div>
                <div className="profile-dropdown-divider"></div>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/profile');
                    setShowProfile(false);
                  }}
                >
                  <FiUser />
                  My Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/my-orders');
                    setShowProfile(false);
                  }}
                >
                  <FiPackage />
                  My Orders
                </button>
                <div className="profile-dropdown-divider"></div>
                <button
                  type="button"
                  className="logout-option"
                  onClick={handleLogout}
                >
                  <FiLogOut />
                  Logout
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            className="header-icon-button"
            aria-label="Wishlist"
            onClick={() => navigate('/wishlist')}
          >
            <FiHeart />
          </button>
          <button
            type="button"
            className="header-icon-button cartIconButton"
            aria-label="Shopping cart"
            onClick={handleCartClick}
          >
            <FiShoppingBag />
            {totalProducts > 0 && (
              <span className="cartBadge">
                {totalProducts}
              </span>

            )}
          </button>
<button
  type="button"
  className="header-icon-button admin-icon-button"
  aria-label="Admin Dashboard"
  title="Admin Dashboard"
  onClick={() => navigate('/admin')}
>
  <FiShield />
</button>
          <Link
            style={{
              color: 'white',
              textDecoration: 'none',
              fontSize: '17px',
              fontWeight: 900
            }}
            to="/add-product"
          >
            +
          </Link>
        </div>
      </div>
      {showSearch && (
        <div className="header-search-panel">
  <form
            onSubmit={handleSearch}
            className="header-search-form"
          >
            <FiSearch className="search-input-icon" />
            <input
              type="text"
              placeholder="Search for products..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              autoFocus
            />
            <button type="submit">
              SEARCH
            </button>
          </form>
        </div>
      )}
      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
      />
    </>
  );
};
export default Header;

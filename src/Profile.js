
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiPackage,
  FiHeart,
  FiLogOut,
  FiMail,
  FiPhone,
  FiEdit,
  FiSave,
  FiX
} from "react-icons/fi";
import "./Profile.css";
const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: ""
  });
  useEffect(() => {
    const savedUser = localStorage.getItem("loggedInUser");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setFormData({
          name: parsedUser.name || "",
          email: parsedUser.email || ""
        });
      } catch (error) {
        console.error("Invalid user data", error);
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };
  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Please enter your full name");
      return;
    }
    if (!formData.email.trim()) {
      alert("Please enter your email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      alert("Please enter a valid email address");
      return;
    }
    const updatedUser = {
      ...user,
      name: formData.name.trim(),
      email: formData.email.trim()
    };
    localStorage.setItem(
      "loggedInUser",
      JSON.stringify(updatedUser)
    );
    setUser(updatedUser);
    setEditMode(false);
    window.dispatchEvent(new Event("userProfileUpdated"));
    alert("Profile updated successfully!");
  };
  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || ""
    });
    setEditMode(false);
  };
  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    window.dispatchEvent(new Event("userLogout"));
    navigate("/");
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
          <p>{user.email || user.phone || ""}</p>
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
            }
          >
            <FiPackage />
            <span>My Orders</span>
          </NavLink>

          <NavLink
            to="/wishlist"
            className={({ isActive }) =>
              isActive
                ? "account-menu-item active"
                : "account-menu-item"
            }
          >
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

        <div className="profile-heading">
          <div>
            <h2>My Profile</h2>
            <p>Manage your personal information</p>
          </div>
          <FiUser className="profile-heading-icon" />
        </div>
        <div className="profile-details-card">
          <div className="profile-details-title">
            <div>
              <h3>Personal Information</h3>
              <span>Account Details</span>
            </div>
            {!editMode && (
              <button
                className="edit-profile-btn"
                onClick={() => setEditMode(true)}
              >
                <FiEdit />
                Edit Profile
              </button>
            )}
          </div>
          <form onSubmit={handleSave}>
            <div className="profile-field">

              <div className="profile-field-icon">
                <FiUser />
              </div>
              <div className="profile-field-content">
                <label>Full Name</label>
                {editMode ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                ) : (
                  <h4>{user.name || "Not provided"}</h4>
                )}
              </div>
            </div>
            <div className="profile-field">
              <div className="profile-field-icon">
                <FiMail />
              </div>
              <div className="profile-field-content">
                <label>Email Address</label>
                {editMode ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                ) : (
                  <h4>{user.email || "Not provided"}</h4>
                )}
              </div>
            </div>
            <div className="profile-field">
              <div className="profile-field-icon">
                <FiPhone />
              </div>
              <div className="profile-field-content">
                <label>Phone Number</label>
                <h4>{user.phone || "Not provided"}</h4>
              </div>
            </div>
            {editMode && (
              <div className="profile-edit-actions">
                <button
                  type="submit"
                  className="save-profile-btn"
                >
                  <FiSave />
                  Save Changes
                </button>
                <button
                  type="button"
                  className="cancel-profile-btn"
                  onClick={handleCancel}
                >
                  <FiX />
                  Cancel
                </button>
              </div>
            )}
          </form>
        </div>
        <div className="profile-info-note">
          <FiEdit />
          <p>
            You can update your name and email address
            whenever required.
          </p>
        </div>

      </main>
    </div>
  );
};
export default Profile;

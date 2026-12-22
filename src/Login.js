
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPhone, FiLock, FiArrowLeft } from "react-icons/fi";
import "./Login.css";
const Login = () => {
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [error, setError] = useState("");
  const handleContinue = (e) => {
    e.preventDefault();
    if (mobileNumber.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    setShowOtp(true);
    alert("Demo OTP is 123456");
  };
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (otp !== "123456") {
      setError("Invalid OTP. Please enter 123456");
      return;
    }
    const loggedInUser = {
      name: "",
      phone: "+91" + mobileNumber,
      email: "",
      address: ""
    };
    localStorage.setItem(
      "loggedInUser",
      JSON.stringify(loggedInUser)
    );
    window.dispatchEvent(new Event("userLogin"));
    navigate("/");
  };
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <FiPhone />
        </div>
        <h2>Welcome Back!</h2>
        <p className="login-subtitle">
          Login to continue shopping with us
        </p>
        {!showOtp ? (
          <form onSubmit={handleContinue}>
            <label>Mobile Number</label>
            <div className="login-input-box">
              <span>+91</span>
              <input
                type="tel"
                placeholder="Enter 10 digit mobile number"
                value={mobileNumber}
                maxLength="10"
                onChange={(e) => {
                  setMobileNumber(
                    e.target.value.replace(/\D/g, "")
                  );
                  setError("");
                }}
              />
            </div>
            {error && (
              <p className="login-error">{error}</p>
            )}
            <button type="submit" className="login-button">
              Continue
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="otp-heading">
              <FiLock />
              <h3>Verify OTP</h3>
            </div>
            <p className="otp-description">
              Enter the demo OTP for +91 {mobileNumber}
            </p>
            <label>Enter OTP</label>
            <input
              type="text"
              className="otp-input"
              placeholder="Enter 6 digit OTP"
              value={otp}
              maxLength="6"
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ""));
                setError("");
              }}
            />
            {error && (
              <p className="login-error">{error}</p>
            )}
            <button type="submit" className="login-button">
              Verify & Login
            </button>
            <button
              type="button"
              className="back-button"
              onClick={() => {
                setShowOtp(false);
                setOtp("");
                setError("");
              }}
            >
              <FiArrowLeft /> Change Mobile Number
            </button>
          </form>
        )}

        <p className="login-footer">
          Secure shopping experience
        </p>
      </div>
    </div>
  );
};

export default Login;

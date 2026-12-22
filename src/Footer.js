
import React from "react";
import Typography from "@mui/material/Typography";
import "./Footer.css";
const Footer = () => {
    return (
        <footer className="footer">
            <div className="footerContainer">
                <div className="footerSection">
                    <Typography variant="h6" className="footerHeading">
                        Customer Care
                    </Typography>
                    <p className="footerLabel">Store Hours</p>
                    <p>11:00 AM - 8:00 PM</p>
                    <p>Monday - Saturday</p>
                    <p className="footerLabel">Call Us</p>
                    <a href="tel:9825390920">
                        9825390920
                    </a>
                    <p className="footerLabel">Email Us</p>
                    <a href="mailto:shoppingzone980@gmail.com">
                        shoppingzone980@gmail.com
                    </a>
                </div>
                <div className="footerSection">
                    <Typography variant="h6" className="footerHeading">
                        Help & Information
                    </Typography>
  <a > Terms & Conditions </a>
   <a > Privacy Policy </a>
    <a > Frequently Asked Questions</a>
   <a > Support </a>
 <a>Contact Us </a>
      </div>
  <div className="footerSection">
     <Typography variant="h6" className="footerHeading">
      Stay Connected </Typography>
      <p> Follow us on social media and stay up to date. </p>
                    <div className="socialLinks">
                        <a href="https://www.instagram.com/"
                            target="_blank" rel="noreferrer">
                            Instagram
                        </a>
                        <a href="https://www.facebook.com/"
                            target="_blank" rel="noreferrer">
                            Facebook
                        </a>
                        <a href="https://www.youtube.com/"
                            target="_blank" rel="noreferrer">
                            YouTube
                        </a>
                </div>
                </div>
            </div>
            <div className="footerBottom">
                <p>
                    © {new Date().getFullYear()} Shopping Zone.
                    All Rights Reserved.
                </p>
            </div>
        </footer>
    );
};
export default Footer;

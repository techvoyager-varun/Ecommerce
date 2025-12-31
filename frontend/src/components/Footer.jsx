import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold text-primary mb-4">Shop<span className="text-white">Verse</span></h3>
            <p className="text-gray-400 text-sm">
              Your one-stop shop for all things trendy and affordable. We bring the best quality products directly to your doorstep.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/" className="hover:text-primary transition">Home</Link></li>
              <li><Link to="/shop" className="hover:text-primary transition">Shop</Link></li>
              <li><Link to="/about" className="hover:text-primary transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition">Contact Us</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link to="/faq" className="hover:text-primary transition">FAQ</Link></li>
              <li><Link to="/shipping" className="hover:text-primary transition">Shipping & Returns</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Stay Connected</h4>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="text-gray-400 hover:text-primary transition"><FaFacebook size={20} /></a>
              <a href="#" className="text-gray-400 hover:text-primary transition"><FaTwitter size={20} /></a>
              <a href="#" className="text-gray-400 hover:text-primary transition"><FaInstagram size={20} /></a>
              <a href="#" className="text-gray-400 hover:text-primary transition"><FaLinkedin size={20} /></a>
            </div>
            <form className="flex flex-col space-y-2">
                <input type="email" placeholder="Enter your email" className="bg-gray-800 text-white px-4 py-2 rounded focus:outline-none focus:ring-1 focus:ring-primary" />
                <button className="bg-primary text-white px-4 py-2 rounded hover:bg-red-600 transition">Subscribe</button>
            </form>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} ShopVerse. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaCcVisa, FaCcMastercard, FaCcPaypal, FaCcAmex, FaShieldAlt, FaTruck, FaHeadset, FaUndo } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-secondary text-white">
      {/* Trust bar */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <FaTruck className="text-primary text-lg" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Free Delivery</h4>
                <p className="text-xs text-gray-400">On orders over $50</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <FaUndo className="text-primary text-lg" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Easy Returns</h4>
                <p className="text-xs text-gray-400">30 days return policy</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <FaShieldAlt className="text-primary text-lg" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Secure Payment</h4>
                <p className="text-xs text-gray-400">100% protected</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <FaHeadset className="text-primary text-lg" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">24/7 Support</h4>
                <p className="text-xs text-gray-400">Dedicated support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-4">
              <h3 className="text-2xl font-extrabold">Shop<span className="text-primary">Verse</span></h3>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-5 max-w-sm">
              Your one-stop destination for all things trendy and affordable. We bring the best quality products directly to your doorstep with love.
            </p>
            <div className="flex space-x-3">
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                <FaFacebook size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                <FaTwitter size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                <FaInstagram size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300">
                <FaLinkedin size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Home</Link></li>
              <li><Link to="/shop" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Shop</Link></li>
              <li><Link to="/about" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">About Us</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Contact Us</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-white">Help & Info</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/faq" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">FAQ</Link></li>
              <li><Link to="/shipping" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Shipping & Returns</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-primary hover:translate-x-1 transition-all duration-200 inline-block">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 text-white">Newsletter</h4>
            <p className="text-gray-400 text-sm mb-4">Subscribe to get special offers and updates.</p>
            <form className="space-y-2.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm border border-white/10 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
              <button className="w-full bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors btn-press">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0">
            <p className="text-gray-500 text-xs">
              &copy; {new Date().getFullYear()} ShopVerse. All rights reserved.
            </p>
            <div className="flex items-center space-x-3">
              <span className="text-gray-500 text-xs mr-2">We accept:</span>
              <FaCcVisa className="text-2xl text-gray-400 hover:text-white transition-colors" />
              <FaCcMastercard className="text-2xl text-gray-400 hover:text-white transition-colors" />
              <FaCcPaypal className="text-2xl text-gray-400 hover:text-white transition-colors" />
              <FaCcAmex className="text-2xl text-gray-400 hover:text-white transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

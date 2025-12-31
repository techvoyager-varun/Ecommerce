import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaUser, FaBars, FaTimes, FaSearch, FaSignOutAlt } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';

const fetchCart = async () => {
  try {
    const { data } = await api.get('/cart');
    return data;
  } catch (error) {
    return null;
  }
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
    enabled: isAuthenticated, // Only fetch if logged in
  });

  // Calculate cart item count using a simple loop instead of reduce
  let cartItemCount = 0;
  if (cart && cart.cartItems) {
    cart.cartItems.forEach(item => {
      cartItemCount += item.quantity;
    });
  }

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      dispatch(logout());
      setIsProfileOpen(false);
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      console.error(error);
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/shop?keyword=${keyword}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-primary">
          Shop<span className="text-secondary">Verse</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-gray-600 hover:text-primary font-medium transition">Home</Link>
          <Link to="/shop" className="text-gray-600 hover:text-primary font-medium transition">Shop</Link>
          <Link to="/about" className="text-gray-600 hover:text-primary font-medium transition">About</Link>
          <Link to="/contact" className="text-gray-600 hover:text-primary font-medium transition">Contact</Link>
        </div>

        {/* Icons */}
        <div className="hidden md:flex items-center space-x-6">
          <form onSubmit={submitHandler} className="relative">
            <input
              type="text"
              placeholder="Search..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="border border-gray-300 rounded-full py-1 px-4 text-sm focus:outline-none focus:border-primary"
            />
            <button type="submit" className="absolute right-3 top-2 text-gray-400 hover:text-primary transition">
              <FaSearch className="text-sm" />
            </button>
          </form>
          <Link to="/cart" className="relative text-gray-600 hover:text-primary transition">
            <FaShoppingCart size={20} />
            <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{cartItemCount}</span>
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2 text-gray-600 hover:text-primary transition focus:outline-none"
              >
                <FaUser size={20} />
                <span className="text-sm font-medium">{user?.name}</span>
              </button>
              {/* Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg py-1 z-50 border border-gray-100 animate-in fade-in zoom-in duration-200">
                  <Link
                    to="/profile"
                    onClick={() => setIsProfileOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Profile
                  </Link>
                  {user?.isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setIsProfileOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="text-gray-600 hover:text-primary transition">
              <FaUser size={20} />
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden text-gray-600 focus:outline-none" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 py-4">
          <div className="flex flex-col space-y-4 px-4">
            <Link to="/" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Home</Link>
            <Link to="/shop" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Shop</Link>
            <Link to="/about" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>About</Link>
            <Link to="/contact" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Contact</Link>
            {isAuthenticated && user?.isAdmin && (
              <>
                <Link to="/admin/dashboard" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Dashboard</Link>
                <Link to="/admin/productlist" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Product Management</Link>
                <Link to="/admin/orderlist" className="text-gray-600 hover:text-primary font-medium" onClick={() => setIsOpen(false)}>Order Management</Link>
              </>
            )}
            {isAuthenticated ? (
              <div className="flex flex-col space-y-4 pt-4 border-t border-gray-100">
                <Link to="/profile" className="flex items-center text-gray-600 hover:text-primary" onClick={() => setIsOpen(false)}>
                  <FaUser className="mr-2" /> Profile
                </Link>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="flex items-center text-gray-600 hover:text-primary">
                  <FaSignOutAlt className="mr-2" /> Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="flex items-center text-gray-600 hover:text-primary" onClick={() => setIsOpen(false)}>
                <FaUser className="mr-2" /> Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

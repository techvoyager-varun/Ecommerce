import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaUser, FaBars, FaTimes, FaSearch, FaSignOutAlt, FaChevronDown, FaHeart, FaBoxOpen } from 'react-icons/fa';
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
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const profileRef = useRef(null);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');

  // Scroll detection for shadow effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    enabled: isAuthenticated,
  });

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
    <>
      {/* Top announcement bar */}
      <div className="bg-secondary text-white text-xs py-1.5 text-center tracking-wide">
        <span className="opacity-90">🚚 Free shipping on orders over $50 | </span>
        <Link to="/shop" className="underline underline-offset-2 hover:text-primary transition font-medium">Shop Now</Link>
      </div>

      {/* Main Navbar */}
      <nav className={`bg-white sticky top-0 z-50 transition-shadow duration-300 ${isScrolled ? 'shadow-lg' : 'shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          {/* Top section: Logo + Search + Icons */}
          <div className="flex items-center justify-between py-3 gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-1 shrink-0">
              <span className="text-2xl font-extrabold tracking-tight text-secondary">Shop<span className="text-primary">Verse</span></span>
            </Link>

            {/* Search bar — Desktop */}
            <form
              onSubmit={submitHandler}
              className={`hidden md:flex flex-1 max-w-2xl mx-8 transition-all duration-300 ${isSearchFocused ? 'scale-[1.02]' : ''}`}
            >
              <div className={`flex w-full rounded-lg overflow-hidden border-2 transition-colors duration-200 ${isSearchFocused ? 'border-primary shadow-md shadow-primary/10' : 'border-border'}`}>
                <input
                  type="text"
                  placeholder="Search for products, brands and more..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="flex-1 px-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none bg-surface-alt"
                />
                <button type="submit" className="bg-primary hover:bg-primary-dark text-white px-5 transition-colors duration-200 btn-press">
                  <FaSearch className="text-sm" />
                </button>
              </div>
            </form>

            {/* Right icons */}
            <div className="hidden md:flex items-center space-x-1">
              {/* Account */}
              {isAuthenticated ? (
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center space-x-1.5 px-3 py-2 rounded-lg hover:bg-surface-alt transition-colors text-text-secondary hover:text-text-primary"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="text-left hidden lg:block">
                      <p className="text-[10px] text-text-muted leading-tight">Hello, {user?.name?.split(' ')[0]}</p>
                      <p className="text-sm font-semibold text-text-primary leading-tight flex items-center">
                        Account <FaChevronDown className="ml-1 text-[8px]" />
                      </p>
                    </div>
                  </button>

                  {/* Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-border py-2 z-50 animate-scale-in">
                      <div className="px-4 py-3 border-b border-border">
                        <p className="text-sm font-semibold text-text-primary">{user?.name}</p>
                        <p className="text-xs text-text-muted truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-text-secondary hover:bg-surface-alt hover:text-primary transition-colors"
                      >
                        <FaUser className="text-xs" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-text-secondary hover:bg-surface-alt hover:text-primary transition-colors"
                      >
                        <FaBoxOpen className="text-xs" />
                        <span>My Orders</span>
                      </Link>
                      {user?.isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center space-x-3 px-4 py-2.5 text-sm text-text-secondary hover:bg-surface-alt hover:text-primary transition-colors"
                        >
                          <span className="text-xs">⚙️</span>
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                      <div className="border-t border-border mt-1 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-3 px-4 py-2.5 text-sm text-danger hover:bg-red-50 transition-colors w-full text-left"
                        >
                          <FaSignOutAlt className="text-xs" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="flex items-center space-x-1.5 px-3 py-2 rounded-lg hover:bg-surface-alt transition-colors text-text-secondary hover:text-text-primary">
                  <FaUser className="text-lg" />
                  <div className="text-left hidden lg:block">
                    <p className="text-[10px] text-text-muted leading-tight">Hello, Sign in</p>
                    <p className="text-sm font-semibold text-text-primary leading-tight">Account</p>
                  </div>
                </Link>
              )}

              {/* Wishlist */}
              <Link to="/shop" className="flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-surface-alt transition-colors text-text-secondary hover:text-text-primary">
                <FaHeart className="text-lg" />
                <span className="text-sm font-medium hidden lg:inline">Wishlist</span>
              </Link>

              {/* Cart */}
              <Link to="/cart" className="relative flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-surface-alt transition-colors text-text-secondary hover:text-text-primary">
                <div className="relative">
                  <FaShoppingCart className="text-xl" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2.5 bg-primary text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {cartItemCount}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium hidden lg:inline">Cart</span>
              </Link>
            </div>

            {/* Mobile: Cart + Menu button */}
            <div className="flex md:hidden items-center space-x-3">
              <Link to="/cart" className="relative text-text-secondary">
                <FaShoppingCart size={20} />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-0.5">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              <button className="text-text-secondary focus:outline-none p-1" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
              </button>
            </div>
          </div>

          {/* Bottom nav links — Desktop */}
          <div className="hidden md:flex items-center space-x-1 pb-2 -mt-1">
            <Link to="/" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Home</Link>
            <Link to="/shop" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Shop</Link>
            <Link to="/shop?category=Electronics" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Electronics</Link>
            <Link to="/shop?category=Fashion" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Fashion</Link>
            <Link to="/shop?category=Home" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Home & Living</Link>
            <Link to="/about" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">About</Link>
            <Link to="/contact" className="text-sm font-medium text-text-secondary hover:text-primary px-3 py-1.5 rounded-md hover:bg-surface-alt transition-colors">Contact</Link>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-border animate-slide-in-left">
            {/* Mobile search */}
            <form onSubmit={submitHandler} className="p-4">
              <div className="flex rounded-lg overflow-hidden border-2 border-border">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="flex-1 px-4 py-2.5 text-sm bg-surface-alt focus:outline-none"
                />
                <button type="submit" className="bg-primary text-white px-4">
                  <FaSearch />
                </button>
              </div>
            </form>

            <div className="flex flex-col px-4 pb-4 space-y-1">
              <Link to="/" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Home</Link>
              <Link to="/shop" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Shop</Link>
              <Link to="/shop?category=Electronics" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Electronics</Link>
              <Link to="/shop?category=Fashion" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Fashion</Link>
              <Link to="/about" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>About</Link>
              <Link to="/contact" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>Contact</Link>

              {isAuthenticated && user?.isAdmin && (
                <div className="border-t border-border pt-2 mt-2">
                  <Link to="/admin/dashboard" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors block" onClick={() => setIsOpen(false)}>Admin Dashboard</Link>
                  <Link to="/admin/productlist" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors block" onClick={() => setIsOpen(false)}>Products</Link>
                  <Link to="/admin/orderlist" className="text-text-secondary hover:text-primary hover:bg-surface-alt font-medium py-2.5 px-3 rounded-lg transition-colors block" onClick={() => setIsOpen(false)}>Orders</Link>
                </div>
              )}

              <div className="border-t border-border pt-3 mt-2">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="flex items-center text-text-secondary hover:text-primary py-2.5 px-3 rounded-lg transition-colors" onClick={() => setIsOpen(false)}>
                      <FaUser className="mr-3" /> My Profile
                    </Link>
                    <button onClick={() => { handleLogout(); setIsOpen(false); }} className="flex items-center text-danger hover:bg-red-50 py-2.5 px-3 rounded-lg transition-colors w-full">
                      <FaSignOutAlt className="mr-3" /> Sign Out
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="flex items-center justify-center bg-primary text-white py-2.5 px-4 rounded-lg font-semibold hover:bg-primary-dark transition-colors" onClick={() => setIsOpen(false)}>
                    <FaUser className="mr-2" /> Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;

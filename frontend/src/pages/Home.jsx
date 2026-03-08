import React from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import { FaShippingFast, FaHeadset, FaMoneyBillWave, FaLock, FaArrowRight, FaLaptop, FaTshirt, FaHome as FaHomeCat, FaFootballBall } from 'react-icons/fa';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return data;
};

const Home = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="loading-spinner mx-auto mb-4"></div>
        <p className="text-text-muted text-sm">Loading amazing products...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="text-center py-20">
      <p className="text-danger text-lg font-medium">Oops! Something went wrong.</p>
      <p className="text-text-muted text-sm mt-2">Please try refreshing the page.</p>
    </div>
  );

  const products = data?.products || [];
  const featuredProducts = products.slice(0, 4);
  const topSellingProducts = products.slice(4, 8);

  const categories = [
    { name: 'Electronics', icon: FaLaptop, color: 'from-blue-500 to-blue-700', link: '/shop?category=Electronics' },
    { name: 'Fashion', icon: FaTshirt, color: 'from-pink-500 to-rose-600', link: '/shop?category=Fashion' },
    { name: 'Home & Living', icon: FaHomeCat, color: 'from-emerald-500 to-teal-600', link: '/shop?category=Home' },
    { name: 'Sports', icon: FaFootballBall, color: 'from-orange-500 to-amber-600', link: '/shop?category=Sports' },
  ];

  return (
    <div>
      <HeroCarousel />

      {/* Categories Section */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-text-primary">Shop by Category</h2>
          <Link to="/shop" className="text-sm font-medium text-accent hover:text-accent-light flex items-center gap-1 transition-colors">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={cat.link}
              className="category-pill group relative overflow-hidden rounded-2xl p-6 md:p-8 text-center bg-white border border-border hover:border-transparent"
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <cat.icon className="text-white text-2xl" />
              </div>
              <h3 className="font-semibold text-text-primary text-sm">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Featured Products</h2>
            <p className="text-text-muted text-sm mt-1">Hand-picked products just for you</p>
          </div>
          <Link to="/shop" className="text-sm font-medium text-accent hover:text-accent-light flex items-center gap-1 transition-colors">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>

      {/* Special Deals Banner */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="relative h-[240px] md:h-[280px] rounded-2xl overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop" alt="Fashion" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-center p-8">
              <span className="text-primary text-xs font-bold uppercase tracking-widest mb-2">New Season</span>
              <h3 className="text-white text-2xl md:text-3xl font-bold mb-2">Fashion Trends</h3>
              <p className="text-white/70 text-sm mb-5 max-w-xs">Discover the latest styles with up to 40% off.</p>
              <Link to="/shop?category=Fashion" className="inline-flex items-center bg-white text-text-primary px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary hover:text-white transition-colors w-fit btn-press group/btn">
                Shop Now <FaArrowRight className="ml-2 text-xs group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
          <div className="relative h-[240px] md:h-[280px] rounded-2xl overflow-hidden group">
            <img src="https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=2070&auto=format&fit=crop" alt="Electronics" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-center p-8">
              <span className="text-primary text-xs font-bold uppercase tracking-widest mb-2">Best Deals</span>
              <h3 className="text-white text-2xl md:text-3xl font-bold mb-2">Latest Electronics</h3>
              <p className="text-white/70 text-sm mb-5 max-w-xs">Upgrade your tech game at unbeatable prices.</p>
              <Link to="/shop?category=Electronics" className="inline-flex items-center bg-white text-text-primary px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary hover:text-white transition-colors w-fit btn-press group/btn">
                Discover <FaArrowRight className="ml-2 text-xs group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Top Selling</h2>
            <p className="text-text-muted text-sm mt-1">Most popular products loved by customers</p>
          </div>
          <Link to="/shop" className="text-sm font-medium text-accent hover:text-accent-light flex items-center gap-1 transition-colors">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {topSellingProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>

      {/* Newsletter section */}
      <div className="bg-secondary">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">Stay in the Loop</h2>
            <p className="text-gray-400 mb-7 text-sm">Subscribe to our newsletter for exclusive deals, new arrivals, and more.</p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 bg-white/10 text-white placeholder-gray-500 px-5 py-3 rounded-lg border border-white/10 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
              />
              <button className="bg-primary hover:bg-primary-dark text-white px-7 py-3 rounded-lg font-semibold text-sm transition-colors btn-press whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

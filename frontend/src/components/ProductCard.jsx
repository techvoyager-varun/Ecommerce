import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar, FaShoppingCart, FaEye } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const ProductCard = ({ product }) => {
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: (data) => api.post('/cart', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Added to cart!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart. Please login.');
    },
  });

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCartMutation.mutate({ productId: product._id || product.id, quantity: 1 });
  };

  // Better star rendering with half-stars
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<FaStar key={i} className="text-star" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<FaStarHalfAlt key={i} className="text-star" />);
      } else {
        stars.push(<FaRegStar key={i} className="text-gray-300" />);
      }
    }
    return stars;
  };

  const discountPrice = product.oldPrice
    ? ((1 - product.price / product.oldPrice) * 100).toFixed(0)
    : product.discount;

  return (
    <Link
      to={`/product/${product._id || product.id}`}
      className="group bg-white rounded-xl border border-border hover:border-primary/30 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Image container */}
      <div className="relative overflow-hidden aspect-square bg-surface-alt">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        {/* Discount badge */}
        {discountPrice && (
          <span className="absolute top-3 left-3 bg-danger text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
            {discountPrice}% OFF
          </span>
        )}
        {/* Hover overlay actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-end justify-center pb-4">
          <div className="flex space-x-2 translate-y-4 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <button
              onClick={handleAddToCart}
              className="bg-white hover:bg-primary hover:text-white text-text-primary p-2.5 rounded-lg shadow-lg transition-colors duration-200 btn-press"
              title="Add to Cart"
            >
              <FaShoppingCart size={14} />
            </button>
            <span className="bg-white hover:bg-primary hover:text-white text-text-primary p-2.5 rounded-lg shadow-lg transition-colors duration-200" title="Quick View">
              <FaEye size={14} />
            </span>
          </div>
        </div>
      </div>

      {/* Info section */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category tag */}
        {product.category && (
          <span className="text-[11px] font-medium text-accent uppercase tracking-wider mb-1.5">
            {product.category}
          </span>
        )}
        <h3 className="font-semibold text-text-primary text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors duration-200">
          {product.name}
        </h3>
        {/* Stars */}
        <div className="flex items-center mb-3">
          <div className="flex text-xs space-x-0.5">{renderStars(product.rating)}</div>
          <span className="text-xs text-text-muted ml-1.5">({product.numReviews || 0})</span>
        </div>
        {/* Price */}
        <div className="flex items-baseline space-x-2 mt-auto">
          <span className="text-lg font-bold text-text-primary">${product.price}</span>
          {product.oldPrice && (
            <span className="text-sm text-text-muted line-through">${product.oldPrice}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

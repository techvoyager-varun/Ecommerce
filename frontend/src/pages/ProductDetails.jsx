import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaStar, FaStarHalfAlt, FaRegStar, FaShoppingCart, FaHeart, FaChevronRight, FaShieldAlt, FaTruck, FaUndo, FaCheck } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

const ProductDetails = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  const { rating, comment } = reviewForm;

  const queryClient = useQueryClient();
  const { user } = useSelector((state) => state.auth);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id),
  });

  const handleReviewChange = (e) => {
    setReviewForm({ ...reviewForm, [e.target.name]: e.target.value });
  };

  const addToCartMutation = useMutation({
    mutationFn: (data) => api.post('/cart', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success(`Added ${quantity} ${product.name} to cart!`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add to cart. Please login.');
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (reviewData) => api.post(`/products/${id}/reviews`, reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries(['product', id]);
      toast.success('Review submitted successfully');
      setReviewForm({ rating: 5, comment: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Review submission failed');
    },
  });

  const { data: relatedData } = useQuery({
    queryKey: ['relatedProducts', product?.category],
    queryFn: async () => {
      const { data } = await api.get(`/products?category=${product?.category}`);
      return data;
    },
    enabled: !!product?.category,
  });

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="loading-spinner"></div>
    </div>
  );
  if (error || !product) return (
    <div className="text-center py-20">
      <div className="text-5xl mb-4">😕</div>
      <h2 className="text-xl font-bold text-text-primary mb-2">Product not found</h2>
      <Link to="/shop" className="text-primary font-medium hover:underline">Back to Shop</Link>
    </div>
  );

  const relatedProducts = relatedData?.products
    ? relatedData.products.filter(p => p._id !== product._id).slice(0, 4)
    : [];

  const findVariant = () => {
    if (!selectedSize || !selectedColor || !product.variants || product.variants.length === 0) {
      return null;
    }
    let foundVariant = null;
    for (let i = 0; i < product.variants.length; i++) {
      if (product.variants[i].size === selectedSize && product.variants[i].color === selectedColor) {
        foundVariant = product.variants[i];
        break;
      }
    }
    return foundVariant;
  };

  const currentVariant = findVariant();
  const currentPrice = currentVariant ? currentVariant.price : product.price;
  const currentStock = currentVariant ? currentVariant.stock : product.countInStock;
  const maxQuantity = currentStock > 0 ? currentStock : 1;

  const handleAddToCart = () => {
    if (product.variants && product.variants.length > 0 && (!selectedSize || !selectedColor)) {
      toast.error('Please select size and color');
      return;
    }
    if (quantity > currentStock) {
      toast.error(`Only ${currentStock} items available in stock`);
      return;
    }
    addToCartMutation.mutate({
      productId: product._id || product.id,
      quantity,
      size: selectedSize,
      color: selectedColor,
      price: currentPrice
    });
  };

  const submitHandler = (e) => {
    e.preventDefault();
    reviewMutation.mutate({ rating, comment });
  };

  const renderStars = (r) => {
    const stars = [];
    const fullStars = Math.floor(r);
    const hasHalf = r - fullStars >= 0.5;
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

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <Link to="/shop" className="hover:text-primary transition-colors">Shop</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        {product.category && (
          <>
            <Link to={`/shop?category=${product.category}`} className="hover:text-primary transition-colors">{product.category}</Link>
            <FaChevronRight className="text-[10px] mx-2" />
          </>
        )}
        <span className="text-text-primary font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="bg-white rounded-xl border border-border overflow-hidden mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="p-6 md:p-8 bg-surface-alt flex items-center justify-center border-r border-border">
            <div className="aspect-square w-full max-w-md overflow-hidden rounded-lg">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
          </div>

          {/* Product Info */}
          <div className="p-6 md:p-8">
            {product.category && (
              <span className="text-xs font-semibold text-accent uppercase tracking-wider">{product.category}</span>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary mt-2 mb-3">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center mb-5">
              <div className="flex text-sm space-x-0.5 mr-2">
                {renderStars(product.rating)}
              </div>
              <span className="text-sm text-accent font-medium">{product.rating?.toFixed(1)}</span>
              <span className="text-text-muted text-sm ml-2">({product.numReviews || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline space-x-3 mb-5">
              <span className="text-3xl font-bold text-text-primary">${currentPrice.toFixed(2)}</span>
              {product.oldPrice && (
                <span className="text-lg text-text-muted line-through">${product.oldPrice}</span>
              )}
              {product.discount && (
                <span className="bg-success/10 text-success px-2.5 py-1 rounded-md text-sm font-bold">
                  {product.discount}% OFF
                </span>
              )}
            </div>

            {/* Stock status */}
            <div className="mb-5">
              {currentStock > 0 ? (
                <span className="inline-flex items-center text-sm font-medium text-success">
                  <FaCheck className="mr-1.5 text-xs" /> In Stock ({currentStock} available)
                </span>
              ) : (
                <span className="text-sm font-medium text-danger">Out of Stock</span>
              )}
            </div>

            <p className="text-text-secondary text-sm leading-relaxed mb-6 line-clamp-3">
              {product.description}
            </p>

            {/* Variants */}
            <div className="space-y-5 mb-6">
              {product.availableColors && product.availableColors.length > 0 && (
                <div>
                  <span className="text-sm font-semibold text-text-primary block mb-2">
                    Color: {selectedColor && <span className="font-normal text-text-muted">{selectedColor}</span>}
                  </span>
                  <div className="flex space-x-2 flex-wrap gap-y-2">
                    {product.availableColors.map((color) => {
                      const isAvailable = !selectedSize || product.variants.some(v => v.size === selectedSize && v.color === color && v.stock > 0);
                      const colorMap = {
                        'Black': 'bg-black', 'White': 'bg-white border-gray-300', 'Blue': 'bg-blue-600',
                        'Red': 'bg-red-500', 'Green': 'bg-green-500', 'Yellow': 'bg-yellow-400',
                        'Gray': 'bg-gray-500', 'Pink': 'bg-pink-500', 'Purple': 'bg-purple-500', 'Orange': 'bg-orange-500',
                      };
                      return (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          disabled={!isAvailable}
                          className={`w-9 h-9 rounded-full ${colorMap[color] || 'bg-gray-300'} border-2 transition-all duration-200 ${selectedColor === color ? 'ring-2 ring-primary ring-offset-2 border-primary' : 'border-white ring-1 ring-gray-200'
                            } ${!isAvailable ? 'opacity-20 cursor-not-allowed' : 'hover:scale-110 cursor-pointer'}`}
                          title={isAvailable ? color : `${color} (Not available)`}
                        ></button>
                      );
                    })}
                  </div>
                </div>
              )}
              {product.availableSizes && product.availableSizes.length > 0 && (
                <div>
                  <span className="text-sm font-semibold text-text-primary block mb-2">Size:</span>
                  <div className="flex space-x-2 flex-wrap gap-y-2">
                    {product.availableSizes.map((size) => {
                      const isAvailable = !selectedColor || product.variants.some(v => v.color === selectedColor && v.size === size && v.stock > 0);
                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          disabled={!isAvailable}
                          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${selectedSize === size
                              ? 'border-primary text-primary bg-primary/10 shadow-sm'
                              : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                            } ${!isAvailable ? 'opacity-30 cursor-not-allowed' : ''}`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center space-x-3 mb-6">
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  className="px-3.5 py-2.5 text-text-secondary hover:bg-surface-alt transition-colors text-lg"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >−</button>
                <span className="px-4 py-2.5 font-semibold text-text-primary text-sm min-w-[40px] text-center">{quantity}</span>
                <button
                  className="px-3.5 py-2.5 text-text-secondary hover:bg-surface-alt transition-colors text-lg"
                  onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                  disabled={quantity >= maxQuantity}
                >+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={currentStock === 0}
                className={`flex-1 ${currentStock === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary hover:bg-primary-dark'} text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 btn-press shadow-md hover:shadow-lg`}
              >
                <FaShoppingCart />
                <span>{currentStock === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>
              <button className="p-3 border border-border rounded-lg hover:border-danger hover:text-danger text-text-muted transition-colors">
                <FaHeart size={18} />
              </button>
            </div>

            {/* Trust indicators */}
            <div className="grid grid-cols-3 gap-3 pt-5 border-t border-border">
              <div className="flex items-center space-x-2 text-text-muted">
                <FaTruck className="text-primary text-sm" />
                <span className="text-xs">Free Delivery</span>
              </div>
              <div className="flex items-center space-x-2 text-text-muted">
                <FaUndo className="text-primary text-sm" />
                <span className="text-xs">30-Day Returns</span>
              </div>
              <div className="flex items-center space-x-2 text-text-muted">
                <FaShieldAlt className="text-primary text-sm" />
                <span className="text-xs">Secure Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabbed Section: Description / Reviews */}
      <div className="bg-white rounded-xl border border-border overflow-hidden mb-10">
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('description')}
            className={`px-6 py-4 text-sm font-semibold transition-colors relative ${activeTab === 'description' ? 'text-primary' : 'text-text-muted hover:text-text-primary'
              }`}
          >
            Description
            {activeTab === 'description' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></span>}
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-4 text-sm font-semibold transition-colors relative ${activeTab === 'reviews' ? 'text-primary' : 'text-text-muted hover:text-text-primary'
              }`}
          >
            Reviews ({product.numReviews || 0})
            {activeTab === 'reviews' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></span>}
          </button>
        </div>

        <div className="p-6 md:p-8">
          {activeTab === 'description' ? (
            <div className="prose prose-sm max-w-none text-text-secondary leading-relaxed">
              <p>{product.description}</p>
              <div className="mt-4 text-sm">
                <p><span className="font-semibold text-text-primary">Category:</span> {product.category}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Reviews List */}
              <div>
                <h3 className="text-lg font-bold text-text-primary mb-5">Customer Reviews</h3>
                {(!product.reviews || product.reviews.length === 0) ? (
                  <div className="bg-surface-alt rounded-lg p-6 text-center">
                    <p className="text-text-muted text-sm">No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {product.reviews.map((review) => (
                      <div key={review._id} className="bg-surface-alt rounded-lg p-5">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-xs font-bold">
                              {review.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div>
                              <strong className="text-sm text-text-primary">{review.name}</strong>
                              <p className="text-xs text-text-muted">{review.createdAt ? review.createdAt.substring(0, 10) : ''}</p>
                            </div>
                          </div>
                          <div className="flex text-xs space-x-0.5">{renderStars(review.rating)}</div>
                        </div>
                        <p className="text-sm text-text-secondary mt-2">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Write Review */}
              <div>
                <h3 className="text-lg font-bold text-text-primary mb-5">Write a Review</h3>
                {user ? (
                  <form onSubmit={submitHandler} className="bg-surface-alt rounded-lg p-5 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1.5">Rating</label>
                      <select
                        value={rating}
                        name="rating"
                        onChange={handleReviewChange}
                        className="w-full border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                      >
                        <option value="">Select...</option>
                        <option value="1">1 — Poor</option>
                        <option value="2">2 — Fair</option>
                        <option value="3">3 — Good</option>
                        <option value="4">4 — Very Good</option>
                        <option value="5">5 — Excellent</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1.5">Your Review</label>
                      <textarea
                        value={comment}
                        name="comment"
                        onChange={handleReviewChange}
                        className="w-full border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 h-28 resize-none"
                        placeholder="Share your experience with this product..."
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors btn-press"
                    >
                      Submit Review
                    </button>
                  </form>
                ) : (
                  <div className="bg-surface-alt rounded-lg p-6 text-center">
                    <p className="text-text-muted text-sm">
                      Please <Link to="/login" className="text-primary font-semibold hover:underline">sign in</Link> to write a review
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-text-primary mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;

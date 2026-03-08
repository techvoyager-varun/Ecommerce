import React from 'react';
import { Link } from 'react-router-dom';
import { FaTrash, FaArrowLeft, FaChevronRight, FaShieldAlt, FaTruck, FaTag } from 'react-icons/fa';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';

const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data;
};

const Cart = () => {
  const queryClient = useQueryClient();

  const { data: cart, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });

  const removeFromCartMutation = useMutation({
    mutationFn: (itemId) => api.delete(`/cart/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Item removed from cart');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to remove item');
    }
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({ itemId, quantity }) => api.put(`/cart/${itemId}`, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  });

  const clearCartMutation = useMutation({
    mutationFn: () => api.delete('/cart'),
    onSuccess: () => {
      queryClient.invalidateQueries(['cart']);
      toast.success('Cart cleared');
    },
  });

  const handleUpdateQuantity = (itemId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty > 0) {
      updateQuantityMutation.mutate({ itemId, quantity: newQty });
    }
  };

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="loading-spinner"></div>
    </div>
  );
  if (error) return (
    <div className="text-center py-20">
      <div className="text-5xl mb-4">🛒</div>
      <h2 className="text-xl font-bold text-text-primary mb-2">Unable to load cart</h2>
      <p className="text-text-muted text-sm">Please <Link to="/login" className="text-primary font-semibold hover:underline">sign in</Link> to view your cart.</p>
    </div>
  );

  const cartItems = cart?.cartItems || [];

  let subtotal = 0;
  cartItems.forEach(item => {
    subtotal += item.price * item.quantity;
  });

  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;
  const savings = shipping === 0 ? 10 : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Shopping Cart</span>
      </nav>

      <h1 className="text-2xl font-bold text-text-primary mb-6">
        Shopping Cart {cartItems.length > 0 && <span className="text-text-muted font-normal text-lg">({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>}
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-border">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Your cart is empty</h2>
          <p className="text-text-muted text-sm mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/shop" className="inline-flex items-center bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors btn-press">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Cart Items */}
          <div className="flex-1">
            <div className="bg-white rounded-xl border border-border overflow-hidden">
              {/* Desktop Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-surface-alt border-b border-border text-xs font-semibold text-text-muted uppercase tracking-wider">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-center">Total</div>
                <div className="col-span-1"></div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-border">
                {cartItems.map((item) => (
                  <div key={item._id} className="grid grid-cols-12 gap-4 items-center px-6 py-5">
                    {/* Product info */}
                    <div className="col-span-12 md:col-span-5">
                      <div className="flex items-center space-x-4">
                        <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg border border-border shrink-0" />
                        <div>
                          <Link to={`/product/${item.product}`} className="font-semibold text-text-primary text-sm hover:text-primary transition-colors line-clamp-2">
                            {item.name}
                          </Link>
                          {item.size && <p className="text-xs text-text-muted mt-1">Size: {item.size}</p>}
                          {item.color && <p className="text-xs text-text-muted">Color: {item.color}</p>}
                        </div>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="col-span-4 md:col-span-2 text-center">
                      <span className="text-sm font-medium text-text-secondary">${item.price.toFixed(2)}</span>
                    </div>

                    {/* Quantity */}
                    <div className="col-span-4 md:col-span-2 flex justify-center">
                      <div className="flex items-center border border-border rounded-lg overflow-hidden">
                        <button
                          onClick={() => handleUpdateQuantity(item._id, item.quantity, -1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-surface-alt transition-colors text-text-secondary"
                        >−</button>
                        <span className="w-8 text-center text-sm font-semibold text-text-primary">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item._id, item.quantity, 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-surface-alt transition-colors text-text-secondary"
                        >+</button>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="col-span-3 md:col-span-2 text-center">
                      <span className="text-sm font-bold text-text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>

                    {/* Remove */}
                    <div className="col-span-1 text-center">
                      <button
                        onClick={() => removeFromCartMutation.mutate(item._id)}
                        className="text-text-muted hover:text-danger transition-colors p-1.5 hover:bg-red-50 rounded-lg"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
              <Link to="/shop" className="inline-flex items-center text-sm text-accent hover:text-accent-light font-medium transition-colors">
                <FaArrowLeft className="mr-2 text-xs" /> Continue Shopping
              </Link>
              <button
                onClick={() => clearCartMutation.mutate()}
                className="text-sm text-danger hover:bg-red-50 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-[340px] shrink-0">
            <div className="bg-white rounded-xl border border-border p-6 sticky top-28 space-y-5">
              <h2 className="text-lg font-bold text-text-primary">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Shipping</span>
                  <span className={`font-medium ${shipping === 0 ? 'text-success' : ''}`}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-success text-sm">
                    <span className="flex items-center"><FaTag className="mr-1.5 text-xs" /> You save</span>
                    <span className="font-medium">$10.00</span>
                  </div>
                )}
                <div className="border-t border-border pt-3 flex justify-between text-text-primary">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg">${total.toFixed(2)}</span>
                </div>
              </div>

              {subtotal < 50 && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-center">
                  <p className="text-xs text-text-secondary">
                    Add <span className="font-bold text-primary">${(50 - subtotal).toFixed(2)}</span> more for <span className="font-bold text-success">FREE shipping</span>
                  </p>
                  <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / 50) * 100)}%` }}></div>
                  </div>
                </div>
              )}

              <Link
                to="/checkout"
                className="block w-full bg-primary text-white text-center py-3.5 rounded-lg font-bold hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg btn-press"
              >
                Proceed to Checkout
              </Link>

              <div className="flex items-center justify-center space-x-4 text-text-muted pt-2">
                <div className="flex items-center space-x-1 text-xs">
                  <FaShieldAlt className="text-success" />
                  <span>Secure</span>
                </div>
                <div className="flex items-center space-x-1 text-xs">
                  <FaTruck className="text-primary" />
                  <span>Fast Delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;

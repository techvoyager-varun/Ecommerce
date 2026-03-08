import React, { useState } from 'react';
import { FaCreditCard, FaPaypal, FaChevronRight, FaCheck, FaLock } from 'react-icons/fa';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';

const fetchCart = async () => {
  const { data } = await api.get('/cart');
  return data;
};

const Checkout = () => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCart,
  });

  const createOrderMutation = useMutation({
    mutationFn: (orderData) => api.post('/orders', orderData),
    onSuccess: () => {
      toast.success('Order placed successfully!');
      api.delete('/cart').then(() => {
        queryClient.invalidateQueries(['cart']);
        navigate('/');
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to place order');
    },
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cart || cart.cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    let itemsPrice = 0;
    cart.cartItems.forEach(item => {
      itemsPrice += item.price * item.quantity;
    });

    const shippingPrice = itemsPrice > 50 ? 0 : 10;
    const taxPrice = 0;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    createOrderMutation.mutate({
      orderItems: cart.cartItems,
      shippingAddress: formData,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });
  };

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="loading-spinner"></div>
    </div>
  );

  const cartItems = cart?.cartItems || [];

  let subtotal = 0;
  cartItems.forEach(item => {
    subtotal += item.price * item.quantity;
  });

  const shipping = subtotal > 50 ? 0 : 10;
  const total = subtotal + shipping;

  // Steps
  const steps = [
    { label: 'Cart', done: true },
    { label: 'Shipping', done: false, active: true },
    { label: 'Payment', done: false },
    { label: 'Confirm', done: false },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <Link to="/cart" className="hover:text-primary transition-colors">Cart</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Checkout</span>
      </nav>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-10">
        {steps.map((step, idx) => (
          <React.Fragment key={step.label}>
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step.done ? 'bg-success text-white' : step.active ? 'bg-primary text-white' : 'bg-border text-text-muted'
                }`}>
                {step.done ? <FaCheck /> : idx + 1}
              </div>
              <span className={`ml-2 text-sm font-medium ${step.active ? 'text-primary' : step.done ? 'text-success' : 'text-text-muted'}`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`w-12 md:w-20 h-0.5 mx-2 ${step.done ? 'bg-success' : 'bg-border'}`}></div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto">
        {/* Shipping Details */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-border p-6 md:p-8">
            <h2 className="text-lg font-bold text-text-primary mb-6">Shipping Details</h2>
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Street Address</label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                  placeholder="House number and street name"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">Postcode / ZIP</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                    placeholder="ZIP Code"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Country</label>
                <input
                  type="text"
                  name="country"
                  required
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors"
                  placeholder="Country"
                />
              </div>
            </form>
          </div>
        </div>

        {/* Order Summary & Payment */}
        <div className="w-full lg:w-[380px] shrink-0">
          <div className="bg-white rounded-xl border border-border p-6 md:p-8 sticky top-28 space-y-6">
            <h2 className="text-lg font-bold text-text-primary">Your Order</h2>

            {/* Items */}
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.product} className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover border border-border" />
                    <div>
                      <p className="text-sm font-medium text-text-primary line-clamp-1">{item.name}</p>
                      <p className="text-xs text-text-muted">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Shipping</span>
                <span className={`font-medium ${shipping === 0 ? 'text-success' : ''}`}>
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="text-lg font-bold text-text-primary">Total</span>
                <span className="text-lg font-bold text-text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h3 className="text-sm font-bold text-text-primary mb-3">Payment Method</h3>
              <div className="space-y-2">
                <label className={`flex items-center p-3.5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'card' ? 'border-primary bg-primary/5 shadow-sm' : 'border-border hover:border-primary/30'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="mr-3"
                  />
                  <FaCreditCard className="text-text-muted mr-2" />
                  <span className="text-sm font-medium text-text-primary">Credit Card</span>
                </label>
                <label className={`flex items-center p-3.5 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'paypal' ? 'border-primary bg-primary/5 shadow-sm' : 'border-border hover:border-primary/30'}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="paypal"
                    checked={paymentMethod === 'paypal'}
                    onChange={() => setPaymentMethod('paypal')}
                    className="mr-3"
                  />
                  <FaPaypal className="text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-text-primary">PayPal</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={createOrderMutation.isPending}
              className="w-full bg-primary text-white py-3.5 rounded-lg font-bold hover:bg-primary-dark transition-colors shadow-md hover:shadow-lg btn-press flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <FaLock className="text-xs" />
              <span>{createOrderMutation.isPending ? 'Processing...' : 'Place Order'}</span>
            </button>

            <p className="text-xs text-text-muted text-center">
              Your payment information is encrypted and secure.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

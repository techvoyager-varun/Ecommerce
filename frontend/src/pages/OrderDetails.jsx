import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaChevronRight, FaCheck, FaTruck, FaCreditCard, FaBox } from 'react-icons/fa';

const OrderDetails = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const queryClient = useQueryClient();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await api.get(`/orders/${id}`);
      return data;
    },
  });

  const deliverOrderMutation = useMutation({
    mutationFn: () => api.put(`/orders/${id}/deliver`),
    onSuccess: () => {
      queryClient.invalidateQueries(['order', id]);
      toast.success('Order marked as delivered');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const payOrderMutation = useMutation({
    mutationFn: () => api.put(`/orders/${id}/pay`),
    onSuccess: () => {
      queryClient.invalidateQueries(['order', id]);
      toast.success('Order marked as paid');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="loading-spinner"></div>
    </div>
  );
  if (error) return (
    <div className="text-center py-20">
      <div className="text-5xl mb-4">📋</div>
      <h2 className="text-xl font-bold text-text-primary mb-2">Order not found</h2>
      <Link to="/profile" className="text-primary font-medium hover:underline">Back to Profile</Link>
    </div>
  );

  // Order progress steps
  const orderSteps = [
    { label: 'Ordered', done: true, icon: FaBox },
    { label: 'Paid', done: order.isPaid, icon: FaCreditCard },
    { label: 'Shipped', done: order.isDelivered, icon: FaTruck },
    { label: 'Delivered', done: order.isDelivered, icon: FaCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <Link to={user?.isAdmin ? "/admin/orderlist" : "/profile"} className="hover:text-primary transition-colors">
          {user?.isAdmin ? "Orders" : "Profile"}
        </Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Order Details</span>
      </nav>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Order Details</h1>
          <p className="text-sm text-text-muted font-mono mt-1">#{order._id}</p>
        </div>
        <Link
          to={user?.isAdmin ? "/admin/orderlist" : "/profile"}
          className="inline-flex items-center text-sm text-accent hover:text-accent-light font-medium transition-colors"
        >
          <FaArrowLeft className="mr-1.5 text-xs" /> Back
        </Link>
      </div>

      {/* Order Progress */}
      <div className="bg-white rounded-xl border border-border p-6 mb-6">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {orderSteps.map((step, idx) => (
            <React.Fragment key={step.label}>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${step.done ? 'bg-success text-white' : 'bg-border text-text-muted'
                  }`}>
                  <step.icon className="text-sm" />
                </div>
                <span className={`text-xs font-medium ${step.done ? 'text-success' : 'text-text-muted'}`}>
                  {step.label}
                </span>
              </div>
              {idx < orderSteps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 mb-6 ${step.done ? 'bg-success' : 'bg-border'}`}></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-base font-bold text-text-primary mb-4">Shipping Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <p className="text-text-muted text-xs mb-0.5">Customer</p>
                <p className="font-medium text-text-primary">{order.user.name}</p>
              </div>
              <div>
                <p className="text-text-muted text-xs mb-0.5">Email</p>
                <a href={`mailto:${order.user.email}`} className="font-medium text-primary hover:underline">{order.user.email}</a>
              </div>
              <div className="sm:col-span-2">
                <p className="text-text-muted text-xs mb-0.5">Address</p>
                <p className="font-medium text-text-primary">
                  {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}
                </p>
              </div>
            </div>
            <div className={`px-4 py-2.5 rounded-lg text-sm font-medium ${order.isDelivered ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
              }`}>
              {order.isDelivered ? `✓ Delivered on ${order.deliveredAt?.substring(0, 10)}` : '⏳ Not Delivered Yet'}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-base font-bold text-text-primary mb-4">Payment</h2>
            <p className="text-sm text-text-secondary mb-3">
              <span className="text-text-muted">Method:</span> <span className="font-medium text-text-primary">{order.paymentMethod}</span>
            </p>
            <div className={`px-4 py-2.5 rounded-lg text-sm font-medium ${order.isPaid ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
              }`}>
              {order.isPaid ? `✓ Paid on ${order.paidAt?.substring(0, 10)}` : '✗ Not Paid'}
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-base font-bold text-text-primary mb-4">Order Items</h2>
            {order.orderItems.length === 0 ? (
              <p className="text-text-muted text-sm">Order is empty</p>
            ) : (
              <div className="divide-y divide-border">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-lg border border-border" />
                      <div>
                        <Link to={`/product/${item.product}`} className="text-sm font-medium text-text-primary hover:text-primary transition-colors">
                          {item.name}
                        </Link>
                      </div>
                    </div>
                    <div className="text-sm text-text-secondary text-right">
                      <span>{item.qty} × ${item.price}</span>
                      <p className="font-semibold text-text-primary">${(item.qty * item.price).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-border p-6 sticky top-28 space-y-4">
            <h2 className="text-base font-bold text-text-primary">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-text-secondary">
                <span>Items</span>
                <span className="font-medium">${order.itemsPrice?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Shipping</span>
                <span className="font-medium">${order.shippingPrice?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-text-secondary">
                <span>Tax</span>
                <span className="font-medium">${order.taxPrice?.toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between">
                <span className="font-bold text-text-primary text-lg">Total</span>
                <span className="font-bold text-text-primary text-lg">${order.totalPrice?.toFixed(2)}</span>
              </div>
            </div>

            {/* Admin Actions */}
            {user && user.isAdmin && !order.isPaid && (
              <button
                onClick={() => payOrderMutation.mutate()}
                className="w-full bg-success text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors btn-press shadow-md"
              >
                Mark As Paid
              </button>
            )}

            {user && user.isAdmin && order.isPaid && !order.isDelivered && (
              <button
                onClick={() => deliverOrderMutation.mutate()}
                className="w-full bg-primary text-white py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors btn-press shadow-md"
              >
                Mark As Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;

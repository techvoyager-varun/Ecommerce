import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { updateProfileSuccess } from '../redux/authSlice';
import toast from 'react-hot-toast';
import { FaUser, FaBoxOpen, FaMapMarkerAlt, FaChevronRight, FaEdit } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });

  const { name, email, password, confirmPassword, address, city, postalCode, country } = formData;

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
        address: user.address || '',
        city: user.city || '',
        postalCode: user.postalCode || '',
        country: user.country || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (userData) => {
      const { data } = await api.put('/auth/profile', userData);
      return data;
    },
    onSuccess: (data) => {
      dispatch(updateProfileSuccess(data));
      toast.success('Profile updated successfully');
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Update failed');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    updateProfileMutation.mutate({
      name,
      email,
      password,
      address,
      city,
      postalCode,
      country,
    });
  };

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const { data } = await api.get('/orders/myorders');
      return data;
    },
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FaUser },
    { id: 'orders', label: 'My Orders', icon: FaBoxOpen },
    { id: 'address', label: 'Address', icon: FaMapMarkerAlt },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">My Account</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <div className="bg-white rounded-xl border border-border p-6 sticky top-28">
            {/* User info */}
            <div className="text-center mb-6 pb-6 border-b border-border">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <h3 className="font-bold text-text-primary">{user?.name}</h3>
              <p className="text-xs text-text-muted">{user?.email}</p>
            </div>

            {/* Tab Navigation */}
            <div className="space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-text-secondary hover:bg-surface-alt hover:text-primary'
                    }`}
                >
                  <tab.icon className="text-xs" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-xl border border-border p-6 md:p-8">
              <h2 className="text-lg font-bold text-text-primary mb-6">Personal Information</h2>
              <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">Full Name</label>
                  <input
                    type="text"
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    value={name}
                    name="name"
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    value={email}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">New Password</label>
                    <input
                      type="password"
                      name="password"
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                      placeholder="Leave blank to keep"
                      value={password}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors btn-press"
                >
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-xl border border-border p-6 md:p-8">
              <h2 className="text-lg font-bold text-text-primary mb-6">Order History</h2>
              {loadingOrders ? (
                <div className="flex justify-center py-12"><div className="loading-spinner"></div></div>
              ) : orders && orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="border border-border rounded-lg p-5 hover:border-primary/30 hover:shadow-sm transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                        <div>
                          <p className="text-xs text-text-muted">Order ID</p>
                          <p className="text-sm font-mono font-medium text-text-primary">{order._id.substring(0, 16)}...</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {order.isPaid ? (
                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-success/10 text-success">Paid</span>
                          ) : (
                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-danger/10 text-danger">Unpaid</span>
                          )}
                          {order.isDelivered ? (
                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-success/10 text-success">Delivered</span>
                          ) : (
                            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-warning/10 text-warning">Pending</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-text-muted">
                          <span>{order.createdAt.substring(0, 10)}</span>
                          <span className="font-semibold text-text-primary">${order.totalPrice}</span>
                        </div>
                        <Link to={`/order/${order._id}`} className="text-sm font-medium text-primary hover:text-primary-dark transition-colors">
                          View Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-5xl mb-4">📦</div>
                  <p className="text-text-muted text-sm">You haven't placed any orders yet.</p>
                  <Link to="/shop" className="text-primary font-medium text-sm hover:underline mt-2 inline-block">Start Shopping</Link>
                </div>
              )}
            </div>
          )}

          {/* Address Tab */}
          {activeTab === 'address' && (
            <div className="bg-white rounded-xl border border-border p-6 md:p-8">
              <h2 className="text-lg font-bold text-text-primary mb-6">Shipping Address</h2>
              <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">Street Address</label>
                  <input
                    type="text"
                    name="address"
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    value={address}
                    onChange={handleChange}
                    placeholder="123 Main St"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">City</label>
                    <input
                      type="text"
                      name="city"
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                      value={city}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">Postal Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                      value={postalCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-1.5">Country</label>
                  <input
                    type="text"
                    name="country"
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
                    value={country}
                    onChange={handleChange}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors btn-press"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
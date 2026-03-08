import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaGoogle, FaFacebook, FaEye, FaEyeSlash, FaCheck } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { registerStart, registerSuccess, registerFailure } from '../redux/authSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const { name, email, password, confirmPassword } = formData;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    dispatch(registerStart());
    try {
      const response = await api.post('/auth/register', { name, email, password });
      dispatch(registerSuccess(response.data));
      toast.success('Registered successfully!');
      navigate('/');
    } catch (error) {
      dispatch(registerFailure(error.response?.data?.message || 'Registration failed'));
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  // Password strength
  const getPasswordStrength = (pw) => {
    if (!pw) return { level: 0, text: '', color: '' };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 2) return { level: score, text: 'Weak', color: 'bg-danger' };
    if (score <= 3) return { level: score, text: 'Fair', color: 'bg-warning' };
    return { level: score, text: 'Strong', color: 'bg-success' };
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-border p-8 md:p-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <h1 className="text-2xl font-extrabold text-secondary">Shop<span className="text-primary">Verse</span></h1>
            </Link>
            <h2 className="mt-4 text-xl font-bold text-text-primary">Create an account</h2>
            <p className="mt-1 text-sm text-text-muted">
              Join ShopVerse and start shopping
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text-primary mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors placeholder-text-muted"
                placeholder="John Doe"
                value={name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors placeholder-text-muted"
                placeholder="you@example.com"
                value={email}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  className="w-full border border-border rounded-lg px-4 py-3 pr-10 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-colors placeholder-text-muted"
                  placeholder="Create a password"
                  value={password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
              {/* Password strength */}
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full ${i <= strength.level ? strength.color : 'bg-border'} transition-colors`}></div>
                    ))}
                  </div>
                  <p className={`text-xs ${strength.level <= 2 ? 'text-danger' : strength.level <= 3 ? 'text-warning' : 'text-success'}`}>
                    {strength.text} password
                  </p>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-text-primary mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none transition-colors placeholder-text-muted ${confirmPassword && password === confirmPassword
                      ? 'border-success focus:border-success focus:ring-1 focus:ring-success/30'
                      : confirmPassword && password !== confirmPassword
                        ? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger/30'
                        : 'border-border focus:border-primary focus:ring-1 focus:ring-primary/30'
                    }`}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={handleChange}
                />
                {confirmPassword && password === confirmPassword && (
                  <FaCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-success text-sm" />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-semibold transition-colors btn-press shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-white text-sm text-text-muted">or sign up with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 py-2.5 border border-border rounded-lg text-sm font-medium text-text-secondary hover:bg-surface-alt hover:border-primary/30 transition-colors">
              <FaFacebook className="text-blue-600" />
              Facebook
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 border border-border rounded-lg text-sm font-medium text-text-secondary hover:bg-surface-alt hover:border-primary/30 transition-colors">
              <FaGoogle className="text-red-500" />
              Google
            </button>
          </div>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:text-primary-dark transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

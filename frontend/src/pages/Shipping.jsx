import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight, FaTruck, FaBox, FaGlobe, FaUndo, FaShieldAlt } from 'react-icons/fa';

const Shipping = () => {
  const shippingOptions = [
    {
      icon: FaTruck,
      title: 'Standard Shipping',
      time: '5-7 Business Days',
      price: 'Free on orders over $50',
      desc: 'Our most popular option for everyday orders.',
    },
    {
      icon: FaBox,
      title: 'Express Shipping',
      time: '2-3 Business Days',
      price: 'Starting at $9.99',
      desc: 'For when you need it faster.',
    },
    {
      icon: FaGlobe,
      title: 'International Shipping',
      time: '10-14 Business Days',
      price: 'Varies by destination',
      desc: 'We ship to 100+ countries worldwide.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6">
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Shipping & Returns</span>
      </nav>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-text-primary mb-3">Shipping & Returns</h1>
        <p className="text-text-muted text-sm max-w-lg mx-auto">
          Everything you need to know about our shipping options and return policy.
        </p>
      </div>

      {/* Shipping Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {shippingOptions.map((option, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-border p-6 text-center hover:border-primary/30 hover:shadow-md transition-all duration-300">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <option.icon className="text-primary text-xl" />
            </div>
            <h3 className="font-bold text-text-primary mb-1">{option.title}</h3>
            <p className="text-primary font-semibold text-sm mb-1">{option.time}</p>
            <p className="text-xs text-text-muted mb-2">{option.price}</p>
            <p className="text-xs text-text-secondary">{option.desc}</p>
          </div>
        ))}
      </div>

      {/* Return Policy */}
      <div className="bg-white rounded-xl border border-border p-6 md:p-10 mb-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
            <FaUndo className="text-success" />
          </div>
          <h2 className="text-xl font-bold text-text-primary">Return Policy</h2>
        </div>

        <div className="space-y-6 text-sm text-text-secondary leading-relaxed">
          <div>
            <h3 className="font-semibold text-text-primary mb-2">30-Day Money-Back Guarantee</h3>
            <p>We want you to be completely satisfied with your purchase. If you're not happy with your order, you can return it within 30 days of delivery for a full refund.</p>
          </div>
          <div>
            <h3 className="font-semibold text-text-primary mb-2">Return Conditions</h3>
            <ul className="list-disc list-inside space-y-1.5 text-text-muted">
              <li>Items must be unused and in their original packaging</li>
              <li>Include the original receipt or proof of purchase</li>
              <li>Items marked as "Final Sale" cannot be returned</li>
              <li>Personalized or customized items are non-returnable</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-text-primary mb-2">How to Return</h3>
            <p>To initiate a return, log into your account, go to your order history, and click "Return Item" on the order you wish to return. You'll receive a prepaid shipping label within 24 hours.</p>
          </div>
          <div>
            <h3 className="font-semibold text-text-primary mb-2">Refund Processing</h3>
            <p>Once we receive your returned item, we'll inspect it and process your refund within 5-10 business days. The refund will be credited to your original payment method.</p>
          </div>
        </div>
      </div>

      {/* Guarantee banner */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex items-center space-x-4">
        <FaShieldAlt className="text-primary text-3xl shrink-0" />
        <div>
          <h3 className="font-bold text-text-primary mb-1">Buyer Protection Guarantee</h3>
          <p className="text-sm text-text-muted">Every purchase on ShopVerse is protected. If your item doesn't arrive or isn't as described, we'll make it right.</p>
        </div>
      </div>
    </div>
  );
};

export default Shipping;
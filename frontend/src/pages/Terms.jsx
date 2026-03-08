import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

const Terms = () => {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      content: 'By accessing and using ShopVerse, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our services.',
    },
    {
      title: '2. User Accounts',
      content: 'When you create an account with us, you must provide accurate, complete, and current information. You are responsible for safeguarding the password and for all activities that occur under your account. You must notify us immediately of any unauthorized use.',
    },
    {
      title: '3. Products and Pricing',
      content: 'We make every effort to display accurate product descriptions, images, and pricing. However, we do not warrant that product descriptions, pricing, or other content is accurate, complete, reliable, current, or error-free. If a product is listed at an incorrect price, we reserve the right to refuse or cancel any orders placed.',
    },
    {
      title: '4. Orders and Payment',
      content: 'By placing an order, you are offering to purchase a product subject to these terms. All orders are subject to availability and confirmation of the order price. We accept various payment methods including credit cards and PayPal. Payment is processed at the time of order.',
    },
    {
      title: '5. Shipping and Delivery',
      content: 'Shipping times are estimates and not guaranteed. ShopVerse is not responsible for delays caused by shipping carriers, customs, or other factors beyond our control. Risk of loss and title for items purchased pass to you upon delivery of the items to the carrier.',
    },
    {
      title: '6. Returns and Refunds',
      content: 'We offer a 30-day return policy. Items must be unused and in their original packaging. Refunds will be processed to the original payment method within 5-10 business days after we receive the returned item. Shipping costs for returns are the responsibility of the buyer unless the item is defective.',
    },
    {
      title: '7. Intellectual Property',
      content: 'All content on this website, including text, graphics, logos, images, and software, is the property of ShopVerse and protected by intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written consent.',
    },
    {
      title: '8. Limitation of Liability',
      content: 'ShopVerse shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or other intangible losses, resulting from your access to or use of our services.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6">
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Terms & Conditions</span>
      </nav>

      <div className="bg-white rounded-xl border border-border p-6 md:p-10">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Terms & Conditions</h1>
        <p className="text-sm text-text-muted mb-8">Last updated: March 2026</p>

        <p className="text-sm text-text-secondary leading-relaxed mb-8">
          Welcome to ShopVerse. These terms and conditions outline the rules and regulations for the use of our website and services. Please read them carefully before making a purchase or using our platform.
        </p>

        <div className="space-y-8">
          {sections.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-base font-bold text-text-primary mb-2">{section.title}</h2>
              <p className="text-sm text-text-secondary leading-relaxed">{section.content}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-border">
          <p className="text-sm text-text-muted">
            For questions about these terms, please <Link to="/contact" className="text-primary font-medium hover:underline">contact us</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Terms;
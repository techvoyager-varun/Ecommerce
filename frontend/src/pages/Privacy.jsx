import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

const Privacy = () => {
  const sections = [
    {
      title: '1. Information We Collect',
      content: 'We collect information you provide directly to us, such as when you create an account, make a purchase, subscribe to our newsletter, or contact us for support. This includes your name, email address, postal address, phone number, and payment information.',
    },
    {
      title: '2. How We Use Your Information',
      content: 'We use the information we collect to process transactions, send you order confirmations, respond to your requests, improve our services, personalize your shopping experience, and send promotional communications (with your consent).',
    },
    {
      title: '3. Information Sharing',
      content: 'We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our website, conducting our business, or servicing you, as long as those parties agree to keep this information confidential.',
    },
    {
      title: '4. Data Security',
      content: 'We implement a variety of security measures including SSL encryption, secure payment processing, and regular security audits to maintain the safety of your personal information when you place an order or enter, submit, or access your information.',
    },
    {
      title: '5. Cookies',
      content: 'We use cookies to understand and save your preferences for future visits, keep track of advertisements, and compile aggregate data about site traffic and site interaction so that we can offer better site experiences and tools in the future.',
    },
    {
      title: '6. Your Rights',
      content: 'You have the right to access, correct, or delete your personal data at any time. You can update your account information through your profile settings or contact our support team for assistance with data requests.',
    },
    {
      title: '7. Changes to This Policy',
      content: 'We may update this privacy policy from time to time. We will notify you of any changes by posting the new privacy policy on this page and updating the effective date. We encourage you to review this policy periodically.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6">
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">Privacy Policy</span>
      </nav>

      <div className="bg-white rounded-xl border border-border p-6 md:p-10">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Privacy Policy</h1>
        <p className="text-sm text-text-muted mb-8">Last updated: March 2026</p>

        <p className="text-sm text-text-secondary leading-relaxed mb-8">
          At ShopVerse, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or make a purchase.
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
            If you have any questions about this Privacy Policy, please <Link to="/contact" className="text-primary font-medium hover:underline">contact us</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
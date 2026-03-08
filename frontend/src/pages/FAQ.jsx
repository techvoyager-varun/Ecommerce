import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight, FaChevronDown, FaChevronUp } from 'react-icons/fa';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: 'How do I track my order?',
      answer: 'You can track your order by logging into your account and visiting the "My Orders" section in your Profile. Each order has a detailed status update showing its current progress from processing to delivery.',
    },
    {
      question: 'What is your return policy?',
      answer: 'We offer a 30-day money-back guarantee on all products. If you\'re not satisfied with your purchase, simply initiate a return through your order details page. Items must be in their original condition and packaging.',
    },
    {
      question: 'How long does shipping take?',
      answer: 'Standard shipping typically takes 5-7 business days. Express shipping is available for 2-3 business days delivery. International orders may take 10-14 business days depending on the destination country.',
    },
    {
      question: 'Is my payment information secure?',
      answer: 'Absolutely! We use industry-standard SSL encryption and partner with trusted payment processors to ensure your payment information is always secure. We never store your full card details on our servers.',
    },
    {
      question: 'Do you ship internationally?',
      answer: 'Yes! We ship to over 100 countries worldwide. International shipping rates and delivery times vary by destination. You can see exact shipping costs during checkout.',
    },
    {
      question: 'How can I contact customer support?',
      answer: 'Our customer support team is available 24/7. You can reach us via email at support@shopverse.com, by phone at +1 (555) 123-4567, or through our Contact Us page. We aim to respond within 24 hours.',
    },
    {
      question: 'Can I change or cancel my order?',
      answer: 'You can modify or cancel your order within 1 hour of placing it. After that, the order enters processing and cannot be modified. Please contact our support team as soon as possible if you need to make changes.',
    },
    {
      question: 'Do you offer gift wrapping?',
      answer: 'Yes, we offer gift wrapping services for a small additional fee. You can select the gift wrap option during checkout and even include a personalized message for the recipient.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">FAQ</span>
      </nav>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-text-primary mb-3">Frequently Asked Questions</h1>
        <p className="text-text-muted text-sm max-w-lg mx-auto">
          Find answers to the most common questions about shopping with ShopVerse.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className={`bg-white rounded-xl border transition-all duration-300 ${openIndex === idx ? 'border-primary/30 shadow-md' : 'border-border hover:border-primary/20'
              }`}
          >
            <button
              onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              className="w-full flex items-center justify-between p-5 text-left"
            >
              <span className={`font-semibold text-sm pr-4 ${openIndex === idx ? 'text-primary' : 'text-text-primary'}`}>
                {faq.question}
              </span>
              {openIndex === idx ? (
                <FaChevronUp className="text-primary text-xs shrink-0" />
              ) : (
                <FaChevronDown className="text-text-muted text-xs shrink-0" />
              )}
            </button>
            {openIndex === idx && (
              <div className="px-5 pb-5 animate-fade-in-up">
                <p className="text-sm text-text-secondary leading-relaxed">{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Still have questions? */}
      <div className="mt-10 bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
        <h3 className="text-lg font-bold text-text-primary mb-2">Still have questions?</h3>
        <p className="text-sm text-text-muted mb-5">Can't find what you're looking for? Our support team is here to help.</p>
        <Link
          to="/contact"
          className="inline-flex bg-primary text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors btn-press"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
};

export default FAQ;
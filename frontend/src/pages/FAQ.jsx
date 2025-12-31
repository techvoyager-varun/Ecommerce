import React from 'react';

const FAQ = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Frequently Asked Questions</h1>
      <div className="space-y-4">
        <div>
            <h3 className="font-bold text-gray-800">How do I track my order?</h3>
            <p className="text-gray-600">You can track your order in your Profile under "My Orders".</p>
        </div>
        <div>
            <h3 className="font-bold text-gray-800">What is your return policy?</h3>
            <p className="text-gray-600">We offer a 30-day money-back guarantee on all products.</p>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
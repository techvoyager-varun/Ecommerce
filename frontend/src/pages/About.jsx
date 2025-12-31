import React from 'react';

const About = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">About Us</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          We are ShopVerse, a passionate team dedicated to bringing you the best products at the most affordable prices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
        <div>
            <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop" 
                alt="Our Team" 
                className="shadow-lg"
            />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Our Story</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
                Founded in 2023, ShopVerse started with a simple mission: to make online shopping easier, faster, and more enjoyable. We believe that everyone deserves access to high-quality products without breaking the bank.
            </p>
            <p className="text-gray-600 mb-4 leading-relaxed">
                Over the years, we have grown from a small startup to a global e-commerce platform, serving millions of customers worldwide. Our team works tirelessly to curate a diverse selection of products, from the latest electronics to trendy fashion and home essentials.
            </p>
            <p className="text-gray-600 leading-relaxed">
                We are committed to sustainability and ethical business practices. We work closely with our suppliers to ensure fair labor conditions and minimize our environmental impact.
            </p>
        </div>
      </div>

      <div className="bg-gray-100 py-12 mb-16">
        <div className="container mx-auto px-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800">Why Choose Us?</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="p-6">
                    <div className="text-4xl font-bold text-primary mb-2">1M+</div>
                    <p className="text-gray-600">Happy Customers</p>
                </div>
                <div className="p-6">
                    <div className="text-4xl font-bold text-primary mb-2">50k+</div>
                    <p className="text-gray-600">Products Available</p>
                </div>
                <div className="p-6">
                    <div className="text-4xl font-bold text-primary mb-2">100+</div>
                    <p className="text-gray-600">Countries Served</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default About;

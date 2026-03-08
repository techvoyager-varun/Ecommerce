import React from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight, FaUsers, FaGlobe, FaAward, FaLeaf, FaHandshake, FaRocket } from 'react-icons/fa';

const About = () => {
  const stats = [
    { number: '1M+', label: 'Happy Customers' },
    { number: '50k+', label: 'Products Available' },
    { number: '100+', label: 'Countries Served' },
    { number: '24/7', label: 'Customer Support' },
  ];

  const values = [
    { icon: FaAward, title: 'Quality First', desc: 'We rigorously curate every product to ensure the highest quality standards for our customers.' },
    { icon: FaLeaf, title: 'Sustainability', desc: 'Committed to eco-friendly practices and ethical sourcing across our entire supply chain.' },
    { icon: FaHandshake, title: 'Trust & Transparency', desc: 'Building lasting relationships through honest pricing and transparent business practices.' },
    { icon: FaRocket, title: 'Innovation', desc: 'Continuously improving our platform to deliver the best online shopping experience.' },
    { icon: FaGlobe, title: 'Global Reach', desc: 'Delivering joy to customers across 100+ countries with fast and reliable shipping.' },
    { icon: FaUsers, title: 'Community', desc: 'Building a community of shoppers who share a passion for great products and deals.' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <FaChevronRight className="text-[10px] mx-2" />
        <span className="text-text-primary font-medium">About Us</span>
      </nav>

      {/* Hero */}
      <div className="text-center mb-14">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
          About <span className="gradient-text">ShopVerse</span>
        </h1>
        <p className="text-text-muted max-w-2xl mx-auto leading-relaxed">
          We're on a mission to make online shopping easier, faster, and more enjoyable for everyone. Quality products, amazing prices, delivered with love.
        </p>
      </div>

      {/* Story section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop"
            alt="Our Team"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <span className="text-primary text-xs font-bold uppercase tracking-widest">Our Story</span>
          <h2 className="text-2xl font-bold text-text-primary mt-2 mb-4">From Startup to Global Platform</h2>
          <p className="text-text-secondary text-sm leading-relaxed mb-4">
            Founded in 2023, ShopVerse started with a simple mission: to make online shopping easier, faster, and more enjoyable. We believe that everyone deserves access to high-quality products without breaking the bank.
          </p>
          <p className="text-text-secondary text-sm leading-relaxed mb-4">
            Over the years, we have grown from a small startup to a global e-commerce platform, serving millions of customers worldwide. Our team works tirelessly to curate a diverse selection of products, from the latest electronics to trendy fashion and home essentials.
          </p>
          <p className="text-text-secondary text-sm leading-relaxed">
            We are committed to sustainability and ethical business practices. We work closely with our suppliers to ensure fair labor conditions and minimize our environmental impact.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-secondary rounded-2xl py-10 px-6 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat, idx) => (
            <div key={idx}>
              <div className="text-3xl md:text-4xl font-extrabold text-primary mb-1">{stat.number}</div>
              <p className="text-gray-400 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Values */}
      <div className="mb-16">
        <div className="text-center mb-10">
          <span className="text-primary text-xs font-bold uppercase tracking-widest">What we stand for</span>
          <h2 className="text-2xl font-bold text-text-primary mt-2">Our Core Values</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((val, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-border p-6 hover:border-primary/30 hover:shadow-md transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mb-4 transition-colors">
                <val.icon className="text-primary text-lg" />
              </div>
              <h3 className="font-bold text-text-primary mb-2">{val.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;

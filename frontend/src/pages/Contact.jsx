import React, { useState } from 'react';
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would send this data to a backend
    alert(`Message sent successfully!\nName: ${formData.name}\nSubject: ${formData.subject}`);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Contact Us</h1>
        <p className="text-gray-500">We'd love to hear from you. Please fill out the form below or reach out to us directly.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-8">
          <div className="flex items-start space-x-4">
            <div className="bg-primary/10 p-3 rounded-full text-primary">
              <FaMapMarkerAlt size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Our Location</h3>
              <p className="text-gray-600">123 Commerce St, Shopping City, SC 12345</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-primary/10 p-3 rounded-full text-primary">
              <FaPhone size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Phone Number</h3>
              <p className="text-gray-600">+1 (555) 123-4567</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-primary/10 p-3 rounded-full text-primary">
              <FaEnvelope size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">Email Address</h3>
              <p className="text-gray-600">support@shopverse.com</p>
            </div>
          </div>
          
          <div className="h-64 bg-gray-200 overflow-hidden">
            {/* Placeholder for Map */}
            <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.1422937950147!2d-73.98731968482413!3d40.75889497932681!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25855c6480299%3A0x55194ec5a1ae072e!2sTimes%20Square!5e0!3m2!1sen!2sus!4v1622222222222!5m2!1sen!2sus" 
                width="100%" 
                height="100%" 
                style={{border:0}} 
                allowFullScreen="" 
                loading="lazy"
            ></iframe>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-8 shadow-sm border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-gray-600 text-sm font-semibold mb-2">Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                placeholder="Your Name" 
                required 
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-semibold mb-2">Email</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                placeholder="Your Email" 
                required 
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-semibold mb-2">Subject</label>
              <input 
                type="text" 
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary" 
                placeholder="Subject" 
                required 
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm font-semibold mb-2">Message</label>
              <textarea 
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-primary h-32" 
                placeholder="Your Message" 
                required
              ></textarea>
            </div>
            <button type="submit" className="w-full bg-primary text-white py-3 rounded font-bold hover:bg-red-600 transition shadow-lg">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;

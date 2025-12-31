import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const products = [
    {
      name: "Wireless Noise Cancelling Headphones",
      price: 299.99,
      oldPrice: 349.99,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop",
      rating: 5,
      numReviews: 128,
      discount: 15,
      category: "Electronics",
      description: "Experience premium sound quality with our latest noise-cancelling headphones. Perfect for travel and work."
    },
    {
      name: "Smart Fitness Watch Series 5",
      price: 199.50,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1999&auto=format&fit=crop",
      rating: 4,
      numReviews: 85,
      category: "Electronics",
      description: "Track your fitness goals with precision. Features heart rate monitoring, GPS, and sleep tracking."
    },
    {
      name: "Premium Leather Backpack",
      price: 129.00,
      oldPrice: 159.00,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1974&auto=format&fit=crop",
      rating: 5,
      numReviews: 42,
      discount: 20,
      category: "Fashion",
      description: "Handcrafted from genuine leather, this backpack combines style and durability for your daily commute."
    },
    {
      name: "Organic Cotton T-Shirt",
      price: 29.99,
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=2080&auto=format&fit=crop",
      rating: 4,
      numReviews: 210,
      category: "Fashion",
      description: "Soft, breathable, and eco-friendly. Made from 100% organic cotton for maximum comfort."
    },
    {
      name: "Modern Minimalist Desk Lamp",
      price: 45.00,
      image: "https://images.unsplash.com/photo-1507473888900-52e1adad5420?q=80&w=1973&auto=format&fit=crop",
      rating: 4,
      numReviews: 56,
      category: "Home",
      description: "Illuminate your workspace with this sleek and modern desk lamp. Adjustable brightness and color temperature."
    },
    {
      name: "Ceramic Coffee Mug Set",
      price: 34.99,
      oldPrice: 49.99,
      image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=2070&auto=format&fit=crop",
      rating: 5,
      numReviews: 98,
      discount: 30,
      category: "Home",
      description: "Set of 4 handcrafted ceramic mugs. Perfect for your morning coffee or tea."
    },
    {
      name: "Running Shoes Pro X",
      price: 89.95,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop",
      rating: 4,
      numReviews: 150,
      category: "Sports",
      description: "Designed for speed and comfort. Lightweight construction with superior cushioning."
    },
    {
      name: "Professional DSLR Camera",
      price: 1299.00,
      oldPrice: 1499.00,
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop",
      rating: 5,
      numReviews: 34,
      discount: 13,
      category: "Electronics",
      description: "Capture stunning photos and videos with this professional-grade DSLR camera."
    }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany();

    await Product.insertMany(products);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const cleanupData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const products = await Product.find({});

    for (const product of products) {
      let hasChanges = false;
      const originalReviewCount = product.reviews.length;

      // Filter out invalid reviews
      const validReviews = product.reviews.filter((review) => {
        // Check for required fields based on the error message
        // reviews.0.user: Path `user` is required.
        // reviews.0.comment: Path `comment` is required.
        // reviews.0.rating: Path `rating` is required.
        // reviews.0.name: Path `name` is required.
        
        const hasUser = review.user;
        const hasName = review.name;
        const hasRating = review.rating !== undefined && review.rating !== null && !isNaN(review.rating);
        const hasComment = review.comment;

        return hasUser && hasName && hasRating && hasComment;
      });

      if (validReviews.length !== originalReviewCount) {
        console.log(`Cleaning product: ${product.name}`);
        console.log(`Removed ${originalReviewCount - validReviews.length} invalid reviews.`);
        
        product.reviews = validReviews;
        product.numReviews = validReviews.length;
        
        if (validReviews.length > 0) {
            product.rating = validReviews.reduce((acc, item) => item.rating + acc, 0) / validReviews.length;
        } else {
            product.rating = 0;
        }
        
        await product.save();
        console.log('Product saved successfully.');
      }
    }

    console.log('Data cleanup complete!');
    process.exit();
  } catch (error) {
    console.error('Error with data cleanup:', error);
    process.exit(1);
  }
};

cleanupData();

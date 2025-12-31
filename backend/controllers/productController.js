import Product from '../models/Product.js';

// validate and normalize variants array
const validateVariants = (variants) => {
  if (!Array.isArray(variants)) {
    throw new Error('Variants must be an array');
  }

  const seen = new Set();
  return variants.map((v) => {
    const size = v.size ? String(v.size).trim() : '';
    const color = v.color ? String(v.color).trim() : '';
    const price = Number(v.price);
    const stock = Number.isFinite(Number(v.stock)) ? parseInt(v.stock, 10) : 0;

    if (!size || !color || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      throw new Error('Each variant must include valid size, color, non-negative price and stock');
    }

    const key = `${size}:${color}`.toLowerCase();
    if (seen.has(key)) {
      throw new Error('Duplicate variant for same size and color');
    }
    seen.add(key);

    return { size, color, price, stock };
  });
};
// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const pageSize = 8;
    const page = Number(req.query.pageNumber) || 1;

    const keyword = req.query.keyword
      ? {
        name: {
          $regex: req.query.keyword,
          $options: 'i',
        },
      }
      : {};

    const category = req.query.category && req.query.category !== 'All'
      ? { category: req.query.category }
      : {};

    const minPrice = Number(req.query.minPrice) || 0;
    const maxPrice = Number(req.query.maxPrice) || Infinity;
    const priceFilter = {
      price: { $gte: minPrice, $lte: maxPrice === 0 ? Infinity : maxPrice }
    };

    const query = { ...keyword, ...category, ...priceFilter };

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({ products, page, pages: Math.ceil(count / pageSize), count });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const payload = req.body || {};

    const product = new Product({
      name: payload.name || 'Sample name',
      price: payload.price || 0,
      user: req.user._id,
      image:
        payload.image ||
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop',
      category: payload.category || 'Sample category',
      countInStock: payload.countInStock || 0,
      numReviews: 0,
      description: payload.description || 'Sample description',
    });

    // handle variants if provided
    if (payload.variants) {
      const normalized = validateVariants(payload.variants);
      product.variants = normalized;

      // derive available sizes/colors if not explicitly provided
      product.availableSizes = Array.isArray(payload.availableSizes)
        ? payload.availableSizes.map(s => String(s).trim()).filter(Boolean)
        : [...new Set(normalized.map(v => v.size))];

      product.availableColors = Array.isArray(payload.availableColors)
        ? payload.availableColors.map(c => String(c).trim()).filter(Boolean)
        : [...new Set(normalized.map(v => v.color))];

      // set countInStock to total variant stock
      product.countInStock = normalized.reduce((acc, v) => acc + Number(v.stock || 0), 0);
    }

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const {
      name,
      price,
      description,
      image,
      category,
      countInStock,
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      if (name !== undefined) product.name = name;
      if (price !== undefined) product.price = price;
      if (description !== undefined) product.description = description;
      if (image !== undefined) product.image = image;
      if (category !== undefined) product.category = category;
      if (countInStock !== undefined) product.countInStock = countInStock;

      // handle variants update
      if (req.body.variants) {
        const normalized = validateVariants(req.body.variants);
        product.variants = normalized;

        product.availableSizes = Array.isArray(req.body.availableSizes)
          ? req.body.availableSizes.map(s => String(s).trim()).filter(Boolean)
          : [...new Set(normalized.map(v => v.size))];

        product.availableColors = Array.isArray(req.body.availableColors)
          ? req.body.availableColors.map(c => String(c).trim()).filter(Boolean)
          : [...new Set(normalized.map(v => v.color))];

        // update total stock
        product.countInStock = normalized.reduce((acc, v) => acc + Number(v.stock || 0), 0);
      }

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.deleteOne({ _id: product._id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      const alreadyReviewed = product.reviews.find(
        (r) => r.user && r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        res.status(400);
        throw new Error('Product already reviewed');
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      product.reviews.push(review);

      // Filter out invalid reviews before calculating stats
      const validReviews = product.reviews.filter(r => r.rating && !isNaN(r.rating));

      product.numReviews = validReviews.length;

      product.rating =
        validReviews.reduce((acc, item) => item.rating + acc, 0) /
        validReviews.length;

      // Ensure rating is a valid number, default to 0 if NaN
      if (isNaN(product.rating)) {
        product.rating = 0;
      }

      await product.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};

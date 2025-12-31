# Project Documentation

This document provides a detailed, file-by-file explanation of the e-commerce project, including code snippets, what each file does, how the code flows, and important implementation details or caveats.

---

## Overview

- Tech stack: React (Vite) frontend, Node.js + Express backend, MongoDB via Mongoose.
- Auth: JWT stored in httpOnly cookies; frontend maintains minimal auth state in Redux for UI.
- Data fetching: React Query for client-server interactions.
- Inventory model: Products support both simple stock (`countInStock`) and per-variant entries (`variants` with `size`, `color`, `price`, `stock`). Cart items store variant metadata and effective `price`.

---

## How to run (dev)

1. Backend

- From project root:

```powershell
cd backend
npm install
npm run dev
```

2. Frontend

- From project root:

```powershell
cd frontend
npm install
npm run dev
```

Adjust commands to your workspace scripts in `package.json`.

---

## Root files

- `package.json` — dependencies and scripts for dev/build.
- `vite.config.js` — Vite configuration for the React app.
- `index.html` — SPA entry for the Vite-dev server.
- `README.md` — high-level project notes.

---

## Backend

Path: `backend/`

### Entry & infra
- `server.js`
  - **Purpose:** App bootstrap — loads env, connects to MongoDB, configures middleware, mounts routes, and starts the HTTP server.
  - **Key flow:**
    - Loads `dotenv`, `cors`, `cookie-parser`, and `express.json()` middleware.
    - Calls `mongoose.connect(process.env.MONGO_URI)` and logs connection success/error.
    - Mounts route groups: `/api/auth`, `/api/products`, `/api/orders`, `/api/cart`, `/api/users`.
    - Registers `notFound` and `errorHandler` middleware at the end to catch 404s and any forwarded errors.
    - Exposes a simple `'/'` GET health endpoint and listens on `process.env.PORT || 5000`.
  - **Notes:** Correct ordering ensures thrown/nexted errors from controllers are handled by `errorHandler` instead of crashing the process.
  - **Code snippet:**
    ```javascript
    import express from 'express';
    import dotenv from 'dotenv';
    import cors from 'cors';
    import cookieParser from 'cookie-parser';
    import mongoose from 'mongoose';
    import authRoutes from './routes/authRoutes.js';
    import productRoutes from './routes/productRoutes.js';
    import orderRoutes from './routes/orderRoutes.js';
    import cartRoutes from './routes/cartRoutes.js';
    import userRoutes from './routes/userRoutes.js';
    import { notFound, errorHandler } from './middleware/errorMiddleware.js';

    dotenv.config();

    const app = express();
    const PORT = process.env.PORT || 5000;

    // Middleware
    app.use(express.json());
    app.use(cookieParser());
    app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    }));

    // Database Connection
    mongoose.connect(process.env.MONGO_URI)
      .then(() => console.log('MongoDB Connected'))
      .catch(err => console.error('MongoDB connection error:', err));

    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/orders', orderRoutes);
    app.use('/api/cart', cartRoutes);
    app.use('/api/users', userRoutes);

    app.use(notFound);
    app.use(errorHandler);

    app.get('/', (req, res) => {
      res.send('API is running...');
    });

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    ```

### Middleware
- `middleware/errorMiddleware.js`
  - **Purpose:** Global error handling and 404 handler.
  - **Key details:**
    - `notFound(req,res,next)` wraps unmatched routes in an Error and forwards to error handler with HTTP 404.
    - `errorHandler(err,req,res,next)` sets `statusCode` (500 if status still 200), customizes message for Mongoose `CastError` (invalid ObjectId), and returns JSON `{ message, stack }` (stack omitted in production).
  - **Why important:** Centralizes error responses and prevents unhandled exceptions from killing the node process.
  - **Code snippet:**
    ```javascript
    const notFound = (req, res, next) => {
      const error = new Error(`Not Found - ${req.originalUrl}`);
      res.status(404);
      next(error);
    };

    const errorHandler = (err, req, res, next) => {
      let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
      let message = err.message;

      if (err.name === 'CastError' && err.kind === 'ObjectId') {
        message = 'Resource not found';
        statusCode = 404;
      }

      res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
      });
    };

    export { notFound, errorHandler };
    ```

- `middleware/authMiddleware.js`
  - **Purpose:** Protect endpoints (authenticate via JWT cookie) and provide admin guard.
  - **Key flow:**
    - `protect`: reads `req.cookies.token`, verifies using `jwt.verify(token, JWT_SECRET)`, loads `req.user = User.findById(decoded.userId).select('-password')`, calls `next()` on success. On failure sets `res.status(401)` and calls `next(new Error(...))` to pass to `errorHandler`.
    - `admin`: checks `req.user && req.user.isAdmin`, else sets 401 and passes an Error to the handler.
  - **Notes:** Uses httpOnly cookie token; controllers assume `req.user` is present after `protect`.
  - **Code snippet:**
    ```javascript
    import jwt from 'jsonwebtoken';
    import User from '../models/User.js';

    const protect = async (req, res, next) => {
      let token;

      token = req.cookies.token;

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);

          req.user = await User.findById(decoded.userId).select('-password');

          next();
        } catch (error) {
          res.status(401);
          next(new Error('Not authorized, token failed'));
        }
      } else {
        res.status(401);
        next(new Error('Not authorized, no token'));
      }
    };

    const admin = (req, res, next) => {
      if (req.user && req.user.isAdmin) {
        next();
      } else {
        res.status(401);
        next(new Error('Not authorized as an admin'));
      }
    };

    export { protect, admin };
    ```

### Models
- `models/Product.js`
  - **Purpose:** Product schema including review and per-variant support.
  - **Schema structure:**
    - `reviewSchema` (embedded): `{ name, rating, comment, user }` with timestamps.
    - `variantSchema`: `{ size: String, color: String, price: Number, stock: Number }`. Required fields ensure variants carry complete data.
    - `productSchema` fields: `name, image, description, brand, category, price, oldPrice, countInStock, rating, numReviews, reviews[], discount, variants[], availableSizes[], availableColors[]`.
  - **Behavioral notes:**
    - `variants` is the canonical per-item breakdown (price & stock per size/color).
    - `availableSizes`/`availableColors` are arrays used by UI; defaults provided.
    - `countInStock` can represent total across variants (controllers set this when variants exist).
  - **Code snippet:**
    ```javascript
    import mongoose from 'mongoose';

    const reviewSchema = mongoose.Schema(
      {
        name: { type: String, required: true },
        rating: { type: Number, required: true },
        comment: { type: String, required: true },
        user: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: 'User',
        },
      },
      {
        timestamps: true,
      }
    );

    const variantSchema = mongoose.Schema({
      size: {
        type: String,
        required: true,
      },
      color: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
      },
      stock: {
        type: Number,
        required: true,
        default: 0,
      },
    });

    const productSchema = new mongoose.Schema({
      name: {
        type: String,
        required: true,
      },
      image: {
        type: String,
        required: true,
      },
      description: {
        type: String,
        required: true,
      },
      brand: {
        type: String,
        required: true,
        default: 'Generic',
      },
      category: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
        default: 0,
      },
      oldPrice: {
        type: Number,
      },
      countInStock: {
        type: Number,
        required: true,
        default: 0,
      },
      rating: {
        type: Number,
        required: true,
        default: 0,
      },
      numReviews: {
        type: Number,
        required: true,
        default: 0,
      },
      reviews: [reviewSchema],
      discount: {
        type: Number,
        default: 0,
      },
      variants: [variantSchema],
      availableSizes: {
        type: [String],
        default: ['S', 'M', 'L', 'XL'],
      },
      availableColors: {
        type: [String],
        default: ['Black', 'White', 'Blue'],
      },
    }, {
      timestamps: true,
    });

    const Product = mongoose.model('Product', productSchema);

    export default Product;
    ```

- `models/Cart.js`
  - **Purpose:** Store per-user cart and preserve variant metadata and price at add-time.
  - **Schema fields:** `user` (ref User), `cartItems[]` where each item contains `product` (ref Product), `name`, `image`, `price`, `quantity`, `size`, `color`.
  - **Why price is stored:** So totals remain accurate even if product price later changes. `size` and `color` are stored to know which variant the user selected.
  - **Code snippet:**
    ```javascript
    import mongoose from 'mongoose';

    const cartSchema = mongoose.Schema(
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: 'User',
        },
        cartItems: [
          {
            product: {
              type: mongoose.Schema.Types.ObjectId,
              required: true,
              ref: 'Product',
            },
            name: { type: String, required: true },
            image: { type: String, required: true },
            price: { type: Number, required: true },
            quantity: { type: Number, required: true, default: 1 },
            size: { type: String },
            color: { type: String },
          },
        ],
      },
      {
        timestamps: true,
      }
    );

    const Cart = mongoose.model('Cart', cartSchema);

    export default Cart;
    ```

- `models/User.js`
  - **Purpose:** User accounts, password hashing, and auth helper.
  - **Key points:**
    - `pre('save')` hashes password using bcrypt if modified.
    - `matchPassword` instance method compares plaintext to hashed password.
    - Stores address fields used during checkout.
  - **Code snippet:**
    ```javascript
    import mongoose from 'mongoose';
    import bcrypt from 'bcryptjs';

    const userSchema = new mongoose.Schema({
      name: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
        unique: true,
      },
      password: {
        type: String,
        required: true,
      },
      isAdmin: {
        type: Boolean,
        default: false,
      },
      address: { type: String },
      city: { type: String },
      postalCode: { type: String },
      country: { type: String },
    }, {
      timestamps: true,
    });

    userSchema.pre('save', async function (next) {
      if (!this.isModified('password')) {
        next();
      }
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    });

    userSchema.methods.matchPassword = async function (enteredPassword) {
      return await bcrypt.compare(enteredPassword, this.password);
    };

    const User = mongoose.model('User', userSchema);

    export default User;
    ```

### Controllers
- `controllers/productController.js`
  - **Purpose:** Product CRUD, reviews, and variant validation/persistence.
  - **Important functions & behavior:**
    - `validateVariants(variants)`: new helper that:
      - Ensures `variants` is an array.
      - Normalizes `size`/`color` to strings and casts `price`/`stock` to numbers.
      - Validates non-empty `size`/`color`, non-negative numeric `price` and `stock`.
      - Rejects duplicate (`size:color`) entries using a Set.
      - Returns normalized variants: `{ size, color, price, stock }`.
      - Throws descriptive errors (propagated to `errorHandler`).
    - `createProduct(req,res,next)`:
      - Accepts optional `payload.variants`. If present, runs `validateVariants`, sets `product.variants`, derives `availableSizes`/`availableColors` if not supplied, and sets `countInStock` to sum of variant stocks.
      - Saves and returns created product (201).
      - Uses `req.user._id` for `user` field.
    - `updateProduct(req,res,next)`:
      - Partial updates: only updates provided fields (`if (name !== undefined) ...`).
      - If `req.body.variants` present runs `validateVariants` and updates `product.variants`, `availableSizes`, `availableColors`, and recalculates `countInStock`.
      - Saves and returns updated product.
    - `getProducts` / `getProductById`: fetch listing / single product and forward errors to `errorHandler`.
    - `createProductReview`: creates a review (prevents duplicate reviews per user), forces numeric `rating`, filters invalid reviews when computing `rating` and `numReviews`, defaults rating to 0 if calculation yields NaN.
  - **Why this matters:** `validateVariants` ensures product variants are consistent and prevents invalid admin inputs (NaN prices/stocks or duplicate variant pairs).
  - **Code snippet (key parts):**
    ```javascript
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
    ```

- `controllers/cartController.js`
  - **Purpose:** Manage user's cart and validate variants/stock when adding items.
  - **Key functions:**
    - `getCart`: returns or initializes an empty cart document for the user.
    - `addToCart(req)`: accepts `{ productId, quantity, size, color, price }`. Flow:
      - Loads Product by id. If product has `variants`, searches for the matching variant by `size` and `color`. If not found or requested `quantity` exceeds variant stock, returns an error (4xx). If product has no variants, checks `product.countInStock`.
      - Loads or creates the user's Cart document. If a cart item matches same `productId`, `size`, and `color`, increments quantity; else pushes a new cart item with stored `price` (either passed-in `price` or `product.price`), `quantity`, `size`, `color`.
      - Saves cart and returns updated cart.
    - `removeFromCart` / `clearCart`: remove item or clear cart and save.
  - **Notes:** Server-side validation clamps quantity to available variant stock by rejecting adds that exceed stock rather than silently clamping; frontend also performs checks but server is authoritative.
  - **Code snippet (key parts):**
    ```javascript
    const addToCart = async (req, res, next) => {
      try {
        const { productId, quantity, size, color, price } = req.body;

        const product = await Product.findById(productId);
        if (!product) {
          res.status(404);
          throw new Error('Product not found');
        }

        // Check stock for variant
        if (product.variants && product.variants.length > 0) {
          let variantFound = false;
          let variantStock = 0;
          
          for (let i = 0; i < product.variants.length; i++) {
            if (product.variants[i].size === size && product.variants[i].color === color) {
              variantFound = true;
              variantStock = product.variants[i].stock;
              break;
            }
          }
          
          if (!variantFound) {
            res.status(400);
            throw new Error('Selected variant not available');
          }
          
          if (variantStock < quantity) {
            res.status(400);
            throw new Error(`Only ${variantStock} items available in stock`);
          }
        } else {
          // Check general stock
          if (product.countInStock < quantity) {
            res.status(400);
            throw new Error(`Only ${product.countInStock} items available in stock`);
          }
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
          cart = await Cart.create({ user: req.user._id, cartItems: [] });
        }

        // Find if item with same product, size, and color exists
        let itemIndex = -1;
        for (let i = 0; i < cart.cartItems.length; i++) {
          if (cart.cartItems[i].product.toString() === productId &&
              cart.cartItems[i].size === size &&
              cart.cartItems[i].color === color) {
            itemIndex = i;
            break;
          }
        }

        if (itemIndex > -1) {
          // Product exists in cart, update quantity
          cart.cartItems[itemIndex].quantity += quantity;
        } else {
          // Product does not exist in cart, add new item
          cart.cartItems.push({
            product: productId,
            name: product.name,
            image: product.image,
            price: price || product.price,
            quantity: quantity,
            size: size || '',
            color: color || '',
          });
        }

        await cart.save();
        res.json(cart);
      } catch (error) {
        next(error);
      }
    };
    ```

- `controllers/orderController.js`
  - **Purpose:** Create and manage orders.
  - **Key functions:**
    - `addOrderItems` (`POST /api/orders`): accepts `orderItems`, `shippingAddress`, `paymentMethod`, and totals; creates `Order` document and returns it (201).
    - `getMyOrders`, `getOrderById`, `getOrders` (admin), `updateOrderToDelivered` — straightforward CRUD and status updates.
  - **Important caveat:** This implementation does NOT atomically decrement variant stock during order creation. That omission can lead to oversells in concurrent checkout scenarios. Recommended fix is to implement atomic updates (positional `$` updates on `variants` or MongoDB transactions) inside `addOrderItems` before saving the order. See Next Steps.
  - **Code snippet (key parts):**
    ```javascript
    const addOrderItems = async (req, res, next) => {
      try {
        const {
          orderItems,
          shippingAddress,
          paymentMethod,
          itemsPrice,
          taxPrice,
          shippingPrice,
          totalPrice,
        } = req.body;

        if (orderItems && orderItems.length === 0) {
          res.status(400);
          throw new Error('No order items');
        } else {
          const order = new Order({
            orderItems,
            user: req.user._id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
          });

          const createdOrder = await order.save();

          res.status(201).json(createdOrder);
        }
      } catch (error) {
        next(error);
      }
    };
    ```

- `controllers/authController.js`
  - **Purpose:** Login/register/logout and profile management.
  - **Key behavior:**
    - `generateToken(res, userId)`: signs JWT and sets cookie `token` with `httpOnly`, `secure` (in prod), `sameSite: 'strict'`, 30-day expiry.
    - `loginUser`: verifies email + hashed password; sets cookie and returns basic user info.
    - `registerUser`: prevents duplicate emails, creates user, hashes via pre-save hook in model, sets cookie on success, and returns user info.
    - `logoutUser`: clears token cookie by setting an expired cookie.
    - `getUserProfile` / `updateUserProfile`: returns and updates user fields (update may re-hash password via model pre-save hook).
  - **Code snippet (key parts):**
    ```javascript
    const generateToken = (res, userId) => {
      const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development', // Use secure cookies in production
        sameSite: 'strict', // Prevent CSRF attacks
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
    };

    const loginUser = async (req, res, next) => {
      try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
          generateToken(res, user._id);

          res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
          });
        } else {
          res.status(401);
          throw new Error('Invalid email or password');
        }
      } catch (error) {
        next(error);
      }
    };
    ```

### Routes
- `routes/productRoutes.js`
  - **Purpose:** Maps product endpoints to controller functions and attaches `protect`/`admin` middleware where required.
  - **Routes:**
    - `GET /api/products` → `getProducts`
    - `POST /api/products` → `protect, admin, createProduct` (admin-only)
    - `POST /api/products/:id/reviews` → `protect, createProductReview`
    - `GET /api/products/:id` → `getProductById`
    - `PUT /api/products/:id` → `protect, admin, updateProduct`
    - `DELETE /api/products/:id` → `protect, admin, deleteProduct`
  - **Code snippet:**
    ```javascript
    import express from 'express';
    import {
      getProducts,
      getProductById,
      createProduct,
      updateProduct,
      deleteProduct,
      createProductReview,
    } from '../controllers/productController.js';
    import { protect, admin } from '../middleware/authMiddleware.js';

    const router = express.Router();

    router.get('/', getProducts);
    router.post('/', protect, admin, createProduct);
    router.post('/:id/reviews', protect, createProductReview);
    router.get('/:id', getProductById);
    router.put('/:id', protect, admin, updateProduct);
    router.delete('/:id', protect, admin, deleteProduct);

    export default router;
    ```

---

## Frontend

Path: `frontend/`

### Entry & app
- `main.jsx`
  - **Purpose:** React entry point that mounts the app and sets up global providers.
  - **Providers:** Redux `Provider` (store), React Query `QueryClientProvider` (client), React Router `BrowserRouter`, and `react-hot-toast` `<Toaster />`.
  - **Notes:** `QueryClient` created here powers all data fetching caching/invalidation.
  - **Code snippet:**
    ```jsx
    import { StrictMode } from 'react'
    import { createRoot } from 'react-dom/client'
    import './index.css'
    import App from './App.jsx'
    import { Provider } from 'react-redux'
    import { store } from './redux/store'
    import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
    import { Toaster } from 'react-hot-toast'
    import { BrowserRouter } from 'react-router-dom'

    const queryClient = new QueryClient()

    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <App />
            </BrowserRouter>
            <Toaster position="top-center" reverseOrder={false} />
          </QueryClientProvider>
        </Provider>
      </StrictMode>,
    )
    ```

- `App.jsx`
  - **Purpose:** App-level routing and initial user-check effect.
  - **Key behavior:**
    - `useEffect` runs `api.get('/auth/me')` to fetch authenticated user (server reads JWT cookie); dispatches `setUser` or `logout` to Redux and sets loading false. This verifies cookie-based auth on app load.
    - Defines public routes (home, shop, product details, cart, auth pages) and wraps user-only routes with `ProtectedRoute` and admin routes with `AdminRoute`.
  - **Notes:** App expects `auth/me` to return user profile when cookie is valid.
  - **Code snippet (key parts):**
    ```jsx
    function App() {
      const dispatch = useDispatch();

      useEffect(() => {
        const checkUser = async () => {
          try {
            const { data } = await api.get('/auth/me');
            dispatch(setUser(data));
          } catch (error) {
            dispatch(logout());
          } finally {
            dispatch(setLoading(false));
          }
        };
        checkUser();
      }, [dispatch]);

      return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/about" element={<About />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/shipping" element={<Shipping />} />
                
                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/order/:id" element={<OrderDetails />} />
                </Route>

                {/* Admin Routes */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/userlist" element={<UserList />} />
                  <Route path="/admin/productlist" element={<ProductList />} />
                  <Route path="/admin/product/:id/edit" element={<ProductEdit />} />
                </Route>
              </Routes>
            </main>
            <Footer />
          </div>
      );
    }
    ```

### Pages & Components (core files)
- `pages/ProductDetails.jsx`
  - **Purpose:** Product detail view with variant selection, review submission, and add-to-cart behavior.
  - **Key flows & logic:**
    - Fetches product data via React Query (`GET /api/products/:id`).
    - Local state: `quantity`, `selectedSize`, `selectedColor`, `selectedVariant`, `reviewForm`.
    - `findVariant()` loops `product.variants` to locate the variant matching `selectedSize` and `selectedColor`. If found, `currentPrice = variant.price` and `currentStock = variant.stock`; otherwise uses `product.price` and `product.countInStock`.
    - `handleAddToCart()` validates that a variant is selected if product has variants, checks `quantity <= currentStock`, and calls `api.post('/cart', { productId, quantity, size, color, price })`. On success invalidates `['cart']`. Server-side `cartController.addToCart` repeats variant checks (authoritative).
    - Review flow uses a mutation posting to `/products/:id/reviews`, invalidates product query on success, and resets form. Error handling shows toast with error response message.
  - **UI notes:** Renders color buttons from `product.availableColors`, size buttons from `product.availableSizes`, displays price and stock updated per selected variant. Uses small helper to render star icons.
  - **Code snippet (key parts):**
    ```jsx
    const findVariant = () => {
      if (!selectedSize || !selectedColor || !product.variants || product.variants.length === 0) {
        return null;
      }
      let foundVariant = null;
      for (let i = 0; i < product.variants.length; i++) {
        if (product.variants[i].size === selectedSize && product.variants[i].color === selectedColor) {
          foundVariant = product.variants[i];
          break;
        }
      }
      return foundVariant;
    };

    const currentVariant = findVariant();
    const currentPrice = currentVariant ? currentVariant.price : product.price;
    const currentStock = currentVariant ? currentVariant.stock : product.countInStock;

    const handleAddToCart = () => {
      if (product.variants && product.variants.length > 0 && (!selectedSize || !selectedColor)) {
        toast.error('Please select size and color');
        return;
      }
      if (quantity > currentStock) {
        toast.error(`Only ${currentStock} items available in stock`);
        return;
      }
      addToCartMutation.mutate({ 
        productId: product._id || product.id, 
        quantity,
        size: selectedSize,
        color: selectedColor,
        price: currentPrice
      });
    };
    ```

- `pages/admin/ProductEdit.jsx`
  - **Purpose:** Admin UI for editing product fields and managing `availableSizes`, `availableColors`, and `variants`.
  - **Key pieces:**
    - Fetches product via React Query and hydrates `formData` with `product` values.
    - `availableSizes` and `availableColors`: add/remove functions for admin to edit lists; removing a size/color also filters out variants that rely on those values.
    - Variant management UI:
      - `variantForm` to create a new variant (`size`, `color`, `price`, `stock`).
      - `addVariant` checks required fields and prevents duplicate `(size,color)` pairs client-side.
      - Renders `variants` list where admin can edit `price` and `stock` inline and delete variants.
    - `handleSubmit` sends `PUT /api/products/:id` with `variants`, `availableSizes`, `availableColors`.
    - Backend `productController.updateProduct` validates and persists variants via `validateVariants`.
  - **Notes:** This UI assumes backend will calculate `countInStock` from variants if admin provides `variants`. Admin can also manually set `countInStock`.
  - **Code snippet (key parts):**
    ```jsx
    const addVariant = () => {
      if (!variantForm.size || !variantForm.color) {
        toast.error('Please select size and color');
        return;
      }
      
      // Check if variant already exists
      let exists = false;
      for (let i = 0; i < variants.length; i++) {
        if (variants[i].size === variantForm.size && variants[i].color === variantForm.color) {
          exists = true;
          break;
        }
      }
      
      if (exists) {
        toast.error('Variant already exists');
        return;
      }

      setFormData({ 
        ...formData, 
        variants: [...variants, { ...variantForm }] 
      });
      setVariantForm({ size: '', color: '', price: 0, stock: 0 });
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      updateProductMutation.mutate({
        name,
        price,
        image,
        brand,
        category,
        countInStock,
        description,
        availableSizes,
        availableColors,
        variants,
      });
    };
    ```

- `pages/Cart.jsx`
  - **Purpose:** Display cart items and order summary; allow remove/clear cart.
  - **Key points:**
    - Fetches cart using React Query (`GET /api/cart`).
    - Each cart item displays `name`, `image`, `price`, `quantity`, and variant metadata (`size`, `color`) because server stored them.
    - Subtotal computed from stored `item.price * item.quantity` to preserve historical price. Shipping is a simple threshold rule and total is calculated on client.
    - Remove item calls `DELETE /api/cart/:productId` and clearing cart calls `DELETE /api/cart`. Both invalidations update UI.
  - **Code snippet (key parts):**
    ```jsx
    const cartItems = cart?.cartItems || [];
    
    // Calculate subtotal using a simple loop
    let subtotal = 0;
    cartItems.forEach(item => {
      subtotal += item.price * item.quantity;
    });

    const shipping = subtotal > 50 ? 0 : 10;
    const total = subtotal + shipping;
    ```

---

## Data flows (examples)

### Add to cart
1. User selects product variant in `ProductDetails.jsx` (size & color).
2. Frontend posts `POST /api/cart` with `{ productId, quantity, size, color, price }`.
3. Backend `cartController.addToCart` validates variant existence and stock, clamps quantity to available stock, and persists cart item (stores variant metadata and the effective price).
4. Frontend invalidates `['cart']` query so UI updates.

### Admin update product variants
1. Admin edits `variants` array in `ProductEdit.jsx` and submits form.
2. Frontend calls `PUT /api/products/:id` with `variants` array and optional `availableSizes`/`availableColors`.
3. Backend `productController.updateProduct` runs `validateVariants`, persists `variants`, and updates `countInStock` to total variant stock.

---

## Error handling & validation

- Controllers use try/catch and call `next(error)`; `errorHandler` middleware returns JSON instead of crashing server.
- `validateVariants` in `productController.js` enforces variant data integrity (no duplicates, required size/color, non-negative price/stock).

---

## Known issues and recommended next steps

1. Atomic stock decrement on order placement: implement MongoDB transactions or atomic `findOneAndUpdate` with positional operator updates to decrement the appropriate `variants.$.stock`. This prevents oversell in concurrent order scenarios.
2. Add server-side tests for cart and order flows (edge cases: concurrent orders, partial variant updates).
3. Improve UX: disable out-of-stock variants in `ProductDetails.jsx` and show clearer error messages when variant not available.

---

## Files I changed for variant & error work

- Backend: `controllers/productController.js`, `controllers/cartController.js`, `models/Product.js`, `models/Cart.js`, `middleware/errorMiddleware.js`, `server.js` (wiring), `middleware/authMiddleware.js` (guards).
- Frontend: `src/pages/ProductDetails.jsx`, `src/pages/admin/ProductEdit.jsx`, `src/pages/Cart.jsx`, plus multiple UI files where rounded classes were removed.

---

## Contact / next actions

- If you'd like, I can implement atomic stock decrements in `backend/controllers/orderController.js` (transaction or positional update) and add a small test; or
- Expand this detailed explanation to more files not listed above (other components/pages) — tell me which files to add next. Which option do you want me to do?

*Generated: December 26, 2025*

Path: `backend/`

### Entry & infra
- `server.js`
  - Starts Express app, connects to the database, registers routes and middleware, and uses global error handlers `notFound` and `errorHandler` to return JSON errors instead of letting unhandled throws crash the process.
- `config/db.js`
  - Mongoose connection helper. Connects to MongoDB URI and handles connection events.

### Middleware
- `middleware/authMiddleware.js`
  - Reads JWT from httpOnly cookie, verifies it, attaches `req.user`, and exposes `protect` and `admin` guards used by protected routes.
- `middleware/errorMiddleware.js`
  - `notFound(req,res,next)` — 404 handler.
  - `errorHandler(err,req,res,next)` — sends JSON with `message` and HTTP status.

### Routes
- `routes/productRoutes.js` — product CRUD, reviews, protected admin updates.
- `routes/userRoutes.js` — login/register/profile routes.
- `routes/cartRoutes.js` — add/get/remove/update cart items per user.
- `routes/orderRoutes.js` — create and fetch orders.

### Models
- `models/Product.js`
  - Core product fields: `name`, `price`, `image`, `category`, `description`, `countInStock`, `rating`, `numReviews`, `reviews[]`.
  - Variant support: `variants` array (schema: `{ size, color, price, stock }`), `availableSizes`, `availableColors`. When `variants` are present, `countInStock` is set to the sum of `variants[].stock` by controller logic.
- `models/User.js` — user schema including `name`, `email`, `password` (bcrypt-hashed), `isAdmin`.
- `models/Cart.js` — stores `user` and `cartItems` where each item includes `product` ref, `quantity`, effective `price`, and variant metadata (`size`, `color`) so totals remain correct even after product price changes.
- `models/Order.js` — order items include variant metadata, shipping/payment details, totals, user, and order status.

### Controllers
- `controllers/productController.js`
  - `getProducts`, `getProductById` — reads products from DB.
  - `createProduct` — creates a product and, if `variants` are provided, validates them via local `validateVariants` helper, persists `variants`, derives `availableSizes`/`availableColors` if not supplied, and sets `countInStock` to total variant stock.
  - `updateProduct` — allows partial updates; when `variants` provided it validates and persists them and recalculates `countInStock`.
  - `createProductReview` — adds review by authenticated user, prevents duplicates, filters out invalid `rating` values, recalculates `rating` and `numReviews`.
- `controllers/cartController.js`
  - `addToCart` — accepts `{ productId, quantity, size, color, price }`, validates variant existence and stock, clamps requested quantity to available stock, and stores item with variant metadata and effective price.
  - `getCart`, `updateCartItem`, `removeCartItem` — manage user cart.
- `controllers/orderController.js`
  - `createOrder` — stores order and order items. NOTE: this project DOES NOT yet perform atomic per-variant stock decrements at order creation; this is a recommended next step to avoid overselling in concurrent scenarios.
- `controllers/authController.js`, `userController.js` — login/register, JWT generation (httpOnly cookie), user profile and admin user management.

---

## Frontend

Path: `frontend/`

### Entry & app
- `main.jsx` — mounts React app, wraps with `QueryClientProvider` (React Query) and Redux `Provider`.
- `App.jsx` — app routes. Public routes for shop and product views; protected routes for user actions and admin routes for product/user/order management.

### Pages
- `pages/ProductDetails.jsx`
  - Fetches product by id. Supports variant selection (`size` and `color`) when the product provides `variants`.
  - When a variant is selected the UI displays the variant `price` and `stock` (from `variants` array).
  - Add-to-cart sends `{ productId, quantity, size, color, price }` to the backend cart endpoint.
- `pages/Cart.jsx`
  - Shows cart items (with variant metadata and stored `price`). Totals are computed from stored `price` to preserve price at time of add.
- `pages/admin/ProductEdit.jsx`
  - Admin interface for editing product fields plus `availableSizes`, `availableColors`, and `variants` (size/color/price/stock). Submits these to `PUT /api/products/:id`.
- Auth pages: `Login.jsx`, `Register.jsx` — obtain cookie-based JWT from server and update minimal Redux auth state.
- Admin pages: `ProductList.jsx`, `UserList.jsx`, `OrderList.jsx` — manage resources.

### Components
- `components/Navbar.jsx` — shows links based on Redux auth state; cart item count is derived from cart query or stored state.
- `components/ProductCard.jsx` — displays basic product info and link to details.
- `components/Loader.jsx`, `components/Message.jsx` — generic UI helpers.

### Styling
- Tailwind CSS used. Many non-circular `rounded-*` classes were removed across the UI as part of the user's request; `rounded-full` remains for circular elements.

---

## Data flows (examples)

### Add to cart
1. User selects product variant in `ProductDetails.jsx` (size & color).
2. Frontend posts `POST /api/cart` with `{ productId, quantity, size, color, price }`.
3. Backend `cartController.addToCart` validates the product and variant, clamps quantity to available variant stock, saves to `Cart` model, and returns updated cart.
4. Frontend invalidates `['cart']` query so UI updates.

### Admin update product variants
1. Admin edits `variants` array in `ProductEdit.jsx` and submits form.
2. Frontend calls `PUT /api/products/:id` with `variants`, `availableSizes`, `availableColors`.
3. Backend `productController.updateProduct` runs `validateVariants`, persists `variants`, and recalculates `countInStock`.

---

## Error handling

- All controllers use try/catch and call `next(error)`; `errorHandler` middleware returns JSON instead of allowing process exit. This prevents nodemon from terminating on thrown errors.
- `validateVariants` in `productController.js` ensures variant data integrity (no duplicates, required size/color, non-negative price/stock).

---

## Known issues and recommended next steps

1. Atomic stock decrement on order placement: implement MongoDB transactions or atomic `findOneAndUpdate` with positional operator updates to decrement the appropriate `variants.$.stock`. This prevents oversell in concurrent order scenarios.
2. Add server-side tests for cart and order flows (edge cases: concurrent orders, partial variant updates).
3. Improve UX: disable out-of-stock variants in `ProductDetails.jsx` and show clearer error messages when variant not available.

---

## Files I changed for variant & error work

- Backend: `controllers/productController.js`, `controllers/cartController.js`, `models/Product.js`, `models/Cart.js`, `middleware/errorMiddleware.js`, `server.js` (wiring), `middleware/authMiddleware.js` (guards).
- Frontend: `src/pages/ProductDetails.jsx`, `src/pages/admin/ProductEdit.jsx`, `src/pages/Cart.jsx`, plus multiple UI files where rounded classes were removed.

---

## Contact / next actions

- If you'd like, I can implement atomic stock decrements in `controllers/orderController.js` next, add tests, or refine admin product validation.


*Generated: December 26, 2025*

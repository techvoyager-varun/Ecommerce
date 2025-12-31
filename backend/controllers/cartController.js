import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, cartItems: [] });
    }
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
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

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
const removeFromCart = async (req, res, next) => {
  try {
    const itemId = req.params.id; // Correctly use the subdocument _id
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
      cart.cartItems = cart.cartItems.filter(
        (item) => item._id.toString() !== itemId
      );
      await cart.save();
      res.json(cart);
    } else {
      res.status(404);
      throw new Error('Cart not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const itemId = req.params.id;
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
      const item = cart.cartItems.find((i) => i._id.toString() === itemId);
      if (item) {
        // Check stock before updating
        const product = await Product.findById(item.product);
        if (product) {
          if (product.variants && product.variants.length > 0) {
            const variant = product.variants.find(
              (v) => v.size === item.size && v.color === item.color
            );
            if (variant && variant.stock < quantity) {
              res.status(400);
              throw new Error(`Only ${variant.stock} items available in stock`);
            }
          } else if (product.countInStock < quantity) {
            res.status(400);
            throw new Error(`Only ${product.countInStock} items available in stock`);
          }
        }

        item.quantity = quantity;
        await cart.save();
        res.json(cart);
      } else {
        res.status(404);
        throw new Error('Item not found in cart');
      }
    } else {
      res.status(404);
      throw new Error('Cart not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.cartItems = [];
      await cart.save();
      res.json(cart);
    } else {
      res.status(404);
      throw new Error('Cart not found');
    }
  } catch (error) {
    next(error);
  }
};

export { getCart, addToCart, removeFromCart, updateCartItem, clearCart };

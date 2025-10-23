const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const CartItem = require('../models/CartItem'); // ✅ Step 1: Import the CartItem model

// CREATE a new product
router.post('/', async (req, res) => {
  try {
    const { name, category, price, rating } = req.body;
    const newProduct = new Product({ name, category, price, rating });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ all products (with category filter)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE a product
router.put('/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a product (Corrected Route)
router.delete('/:id', async (req, res) => {
  try {
    const productId = req.params.id;

    // First, delete the product itself
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // ✅ Step 2: Also delete any items in the cart that match this product's ID
    await CartItem.deleteMany({ productId: productId });

    res.json({ message: 'Product and associated cart items deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
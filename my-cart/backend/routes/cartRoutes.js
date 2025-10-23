const express = require('express');
const router = express.Router();
const CartItem = require('../models/CartItem');

// GET all items from the cart
router.get('/', async (req, res) => {
  try {
    const items = await CartItem.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD a new item to the cart
// This route is called when a product is added for the first time.
router.post('/', async (req, res) => {
  try {
    const { productId, name, price, quantity } = req.body;

    // Check if the item already exists to prevent duplicates from flawed client-side logic
    const existingItem = await CartItem.findOne({ productId });
    if (existingItem) {
      return res.status(400).json({ message: 'Item already in cart. Use PUT to update quantity.' });
    }

    const newItem = new CartItem({ productId, name, price, quantity });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// UPDATE an item's quantity in the cart
// ✅ This is the key fix. This route handles increasing/decreasing the quantity.
router.put('/:id', async (req, res) => {
  try {
    const { quantity } = req.body; // Get the new quantity from the request

    if (quantity === undefined || quantity < 0) {
        return res.status(400).json({ message: 'Quantity is required and must be non-negative.' });
    }
    
    const updatedItem = await CartItem.findByIdAndUpdate(
      req.params.id,    // Find the cart item by its unique _id
      { quantity },     // Update its quantity field
      { new: true }     // Return the updated document
    );

    if (!updatedItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    res.json(updatedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// DELETE an item from the cart
router.delete('/:id', async (req, res) => {
  try {
    const deletedItem = await CartItem.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
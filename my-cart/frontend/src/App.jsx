import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import BillModal from './BillModal'; // Import the new component

const API_PRODUCTS_URL = 'http://localhost:5000/api/products';
const API_CART_URL = 'http://localhost:5000/api/cart';

function App() {
  // State for products, cart, and forms
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [newProduct, setNewProduct] = useState({ name: '', category: '', price: '', rating: '' });
  const [searchCategory, setSearchCategory] = useState('');

  // State for editing products
  const [editingProductId, setEditingProductId] = useState(null);
  const [editedProductData, setEditedProductData] = useState({});

  // State for the billing modal
  const [isBillVisible, setIsBillVisible] = useState(false);

  // --- API Functions ---
  const fetchProducts = async () => {
    const url = searchCategory ? `${API_PRODUCTS_URL}?category=${searchCategory}` : API_PRODUCTS_URL;
    try {
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchCartItems = async () => {
    try {
      const response = await axios.get(API_CART_URL);
      setCartItems(response.data);
    } catch (error) {
      console.error("Error fetching cart items:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCartItems();
  }, [searchCategory]);

  // --- Product Management Handlers ---
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    await axios.post(API_PRODUCTS_URL, newProduct);
    setNewProduct({ name: '', category: '', price: '', rating: '' });
    fetchProducts();
  };

  const handleDeleteProduct = async (id) => {
    await axios.delete(`${API_PRODUCTS_URL}/${id}`);
    await fetchProducts();
    await fetchCartItems();
  };

  const handleEditClick = (product) => {
    setEditingProductId(product._id);
    setEditedProductData({ ...product });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setEditedProductData({});
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_PRODUCTS_URL}/${editingProductId}`, editedProductData);
      setEditingProductId(null);
      await fetchProducts();
      await fetchCartItems();
    } catch (error) {
      console.error("Failed to update product:", error);
    }
  };

  // --- Cart and Quantity Handlers ---
  const handleProductQuantityChange = async (product, newQuantity) => {
    const existingCartItem = cartItems.find(item => item.productId === product._id);
    try {
      if (existingCartItem) {
        if (newQuantity > 0) {
          setCartItems(cartItems.map(item => item.productId === product._id ? { ...item, quantity: newQuantity } : item));
          await axios.put(`${API_CART_URL}/${existingCartItem._id}`, { quantity: newQuantity });
        } else {
          setCartItems(cartItems.filter(item => item.productId !== product._id));
          await axios.delete(`${API_CART_URL}/${existingCartItem._id}`);
        }
      } else if (newQuantity > 0) {
        const response = await axios.post(API_CART_URL, {
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: newQuantity,
        });
        setCartItems([...cartItems, response.data]);
      }
    } catch (error) {
      console.error("Failed to update product quantity:", error);
      fetchCartItems();
    }
  };

  const handleCartItemQuantityChange = async (cartItemToUpdate, newQuantity) => {
    try {
      if (newQuantity > 0) {
        setCartItems(cartItems.map(item => item._id === cartItemToUpdate._id ? { ...item, quantity: newQuantity } : item));
        await axios.put(`${API_CART_URL}/${cartItemToUpdate._id}`, { quantity: newQuantity });
      } else {
        setCartItems(cartItems.filter(item => item._id !== cartItemToUpdate._id));
        await axios.delete(`${API_CART_URL}/${cartItemToUpdate._id}`);
      }
    } catch (error) {
      console.error("Failed to update cart item quantity:", error);
      fetchCartItems();
    }
  };
  
  // --- Checkout Handler ---
  const handleCheckout = () => {
    if (cartItems.length > 0) {
      setIsBillVisible(true);
    } else {
      alert("Your cart is empty!"); // Consider replacing alert with a styled modal in the future
    }
  };

  // --- Calculation Logic ---
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal > 1000 ? subtotal * 0.10 : 0;
  const total = subtotal - discount;

  return (
    <div className="container">
      <h1>Product Management & Cart</h1>

      {/* Create Product Form */}
      <div className="admin-section card">
        <h2>Create Product</h2>
        <form onSubmit={handleCreateProduct} className="product-form">
          <input type="text" placeholder="Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
          <input type="text" placeholder="Category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} required />
          <input type="number" placeholder="Price" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} required />
          <input type="number" placeholder="Rating (1-5)" value={newProduct.rating} onChange={(e) => setNewProduct({ ...newProduct, rating: e.target.value })} />
          <button type="submit">Add Product</button>
        </form>
      </div>

      {/* Admin Product List for Editing */}
      <div className="admin-section card">
        <h2>Manage Products</h2>
        <div className="admin-product-list">
          {products.map(product => (
            <div key={product._id} className="admin-product-item">
              {editingProductId === product._id ? (
                <form onSubmit={handleUpdateProduct} className="edit-form">
                  <input type="text" value={editedProductData.name} onChange={(e) => setEditedProductData({...editedProductData, name: e.target.value})} />
                  <input type="text" value={editedProductData.category} onChange={(e) => setEditedProductData({...editedProductData, category: e.target.value})} />
                  <input type="number" value={editedProductData.price} onChange={(e) => setEditedProductData({...editedProductData, price: e.target.value})} />
                  <input type="number" value={editedProductData.rating} onChange={(e) => setEditedProductData({...editedProductData, rating: e.target.value})} />
                  <button type="submit" className="save-btn">Save</button>
                  <button type="button" onClick={handleCancelEdit}>Cancel</button>
                </form>
              ) : (
                <>
                  <div className="product-details"><strong>{product.name}</strong> (${product.price}) - {product.category} - {product.rating}⭐</div>
                  <div className="product-actions">
                    <button onClick={() => handleEditClick(product)} className="edit-btn">Edit</button>
                    <button onClick={() => handleDeleteProduct(product._id)} className="delete-btn">Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="main-content">
        {/* Public Product List */}
        <div className="products-section card">
          <h2>Products</h2>
          <div className="search-bar">
            <input type="text" placeholder="Search by Category..." value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} />
          </div>
          <div className="product-list">
            {products.map(product => {
              const cartItem = cartItems.find(item => item.productId === product._id);
              const quantityInCart = cartItem ? cartItem.quantity : 0;
              return (
                <div key={product._id} className="product-item">
                  <div><strong>{product.name}</strong> (${product.price}) - {product.category} - {product.rating}⭐</div>
                  <div className="product-actions">
                    <div className="quantity-controls">
                      <button onClick={() => handleProductQuantityChange(product, quantityInCart - 1)} disabled={quantityInCart === 0}>-</button>
                      <span>{quantityInCart}</span>
                      <button onClick={() => handleProductQuantityChange(product, quantityInCart + 1)}>+</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart Summary */}
        <div className="cart-section card">
          <h2>My Cart</h2>
          {cartItems.length > 0 ? (
            cartItems.map(item => (
              <div key={item._id} className="cart-item">
                <span>{item.name} (${item.price})</span>
                <div className="quantity-controls">
                  <button onClick={() => handleCartItemQuantityChange(item, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => handleCartItemQuantityChange(item, item.quantity + 1)}>+</button>
                </div>
              </div>
            ))
          ) : ( <p>Your cart is empty.</p> )}

          {cartItems.length > 0 && (
            <div className="order-summary">
              <h3>Order Summary</h3>
              <p>Subtotal: <span>${subtotal.toFixed(2)}</span></p>
              {discount > 0 && <p className="discount">Discount (10%): <span>-${discount.toFixed(2)}</span></p>}
              <hr />
              <p className="total">Total: <span>${total.toFixed(2)}</span></p>
              <button className="checkout-btn" onClick={handleCheckout}>
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Render the Bill Modal */}
      <BillModal 
        show={isBillVisible}
        onClose={() => setIsBillVisible(false)}
        cartItems={cartItems}
        subtotal={subtotal}
        discount={discount}
        total={total}
      />
    </div>
  );
}

export default App;
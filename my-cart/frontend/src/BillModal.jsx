// src/BillModal.jsx

import React from 'react';

function BillModal({ show, onClose, cartItems, subtotal, discount, total }) {
  if (!show) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Invoice / Bill</h2>
          <button onClick={onClose} className="close-button">&times;</button>
        </div>
        <div className="bill-body">
          <h4>Items Purchased:</h4>
          <div className="bill-items">
            {cartItems.map(item => (
              <div key={item._id} className="bill-item">
                <span>{item.name} (x{item.quantity})</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="bill-summary">
            <div className="summary-line">
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-line discount">
                <span>Discount (10%):</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-line total">
              <strong>Total Amount to be Paid:</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="pay-now-btn">Pay ${total.toFixed(2)} Now</button>
        </div>
      </div>
    </div>
  );
}

export default BillModal;
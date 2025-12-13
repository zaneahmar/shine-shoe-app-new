import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import '../styles/Sales.css';

const Sales = () => {
  const { sales, inventory, customers, addSale, deleteSale } = useData();
  const [showForm, setShowForm] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [productSelect, setProductSelect] = useState('');

  const handleAddItem = (productId) => {
    if (!productId) return;
    const product = inventory.find(p => String(p.id) === String(productId));
    if (product && (product.stock_quantity || product.stock || 0) > 0) {
      setSelectedItems([
        ...selectedItems,
        {
          productId,
          name: product.name,
          price: parseFloat(product.price),
          quantity: 1,
        },
      ]);
      setProductSelect(''); // Reset select
    } else {
      alert('Product not available or out of stock');
    }
  };

  const handleRemoveItem = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const handleQuantityChange = (index, quantity) => {
    const updated = [...selectedItems];
    const num = parseInt(quantity) || 0;
    updated[index].quantity = num;
    setSelectedItems(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (selectedItems.length === 0) {
      alert('Please add items to the sale');
      return;
    }

    const totalAmount = selectedItems.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity)), 0);

    addSale({
      customerId: selectedCustomer || null,
      items: selectedItems,
      totalAmount,
      paymentMethod,
      notes,
    });

    setSelectedItems([]);
    setSelectedCustomer('');
    setPaymentMethod('cash');
    setNotes('');
    setShowForm(false);
    alert('Sale recorded successfully!');
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedItems([]);
    setSelectedCustomer('');
    setPaymentMethod('cash');
    setNotes('');
    setProductSelect('');
  };

  return (
    <div className="sales">
      <div className="sales-header">
        <h1>Sales Management</h1>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : '+ New Sale'}
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h2>Record New Sale</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Customer (Optional)</label>
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                >
                  <option value="">-- No Customer --</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Add Products</label>
              <select value={productSelect} onChange={(e) => {
                handleAddItem(e.target.value);
              }}>
                <option value="">-- Select product to add --</option>
                {inventory
                  .filter(p => (p.stock_quantity || p.stock || 0) > 0)
                  .map(product => {
                    const stock = product.stock_quantity || product.stock || 0;
                    return (
                      <option key={product.id} value={product.id}>
                        {product.name} ({stock} in stock) - ₹{product.price}
                      </option>
                    );
                  })}
              </select>
            </div>

            {selectedItems.length > 0 && (
              <div className="sale-items">
                <h3>Sale Items</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedItems.map((item, index) => (
                      <tr key={index}>
                        <td>{item.name}</td>
                        <td>₹{parseFloat(item.price).toFixed(2)}</td>
                        <td>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(index, e.target.value)}
                            min="1"
                            max="100"
                          />
                        </td>
                        <td>₹{(parseFloat(item.price) * parseInt(item.quantity)).toFixed(2)}</td>
                        <td>
                          <button 
                            type="button"
                            className="btn-action delete"
                            onClick={() => handleRemoveItem(index)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="sale-total">
                  <strong>Total Sale: ₹{selectedItems.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity)), 0).toFixed(2)}</strong>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                placeholder="Add sale notes..."
              ></textarea>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-success">Complete Sale</button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="sales-list">
        <h2>Sales History</h2>
        {sales.length === 0 ? (
          <p className="no-data">No sales recorded yet</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(sale => {
                const customer = sale.customer_id ? customers.find(c => c.id === sale.customer_id) : null;
                const customerName = sale.customer_name || customer?.name || 'Walk-in Customer';
                const totalAmount = sale.total_amount || sale.totalAmount || 0;
                const paymentMethod = sale.payment_method || sale.paymentMethod || 'cash';
                const saleDate = sale.created_at || sale.createdAt || new Date().toISOString();
                const itemsArray = Array.isArray(sale.items) ? sale.items : [];
                return (
                  <tr key={sale.id}>
                    <td>{sale.id.slice(0, 8)}</td>
                    <td>{customerName}</td>
                    <td>{itemsArray.length}</td>
                    <td>₹{parseFloat(totalAmount).toFixed(2)}</td>
                    <td className="payment-method">{paymentMethod}</td>
                    <td>{new Date(saleDate).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="btn-action delete"
                        onClick={() => {
                          if (window.confirm('Delete this sale?')) {
                            deleteSale(sale.id);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Sales;

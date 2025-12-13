import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import '../styles/Inventory.css';

const Inventory = () => {
  const { inventory, addProduct, updateProduct, deleteProduct, loading, error } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    hsn: '',
    size: '',
    color: '',
    price: '',
    cost: '',
    stock: '',
    description: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    
    try {
      if (!formData.name || !formData.sku || !formData.price || !formData.cost || !formData.stock) {
        setFormError('Please fill in all required fields');
        setFormLoading(false);
        return;
      }

      if (editingId) {
        await updateProduct(editingId, {
          ...formData,
          price: parseFloat(formData.price),
          cost: parseFloat(formData.cost),
          stock: parseInt(formData.stock),
        });
      } else {
        await addProduct({
          ...formData,
          price: parseFloat(formData.price),
          cost: parseFloat(formData.cost),
          stock: parseInt(formData.stock),
        });
      }

      setFormData({
        name: '',
        sku: '',
        hsn: '',
        size: '',
        color: '',
        price: '',
        cost: '',
        stock: '',
        description: '',
      });
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFormError(err.message || 'Error saving product');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      hsn: product.hsn || '',
      size: product.category || '',
      color: product.color || '',
      price: product.price || '',
      cost: product.cost || '',
      stock: product.stock_quantity || product.stock || '',
      description: product.description || '',
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
      } catch (err) {
        alert('Error deleting product: ' + err.message);
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError('');
    setFormData({
      name: '',
      sku: '',
      hsn: '',
      size: '',
      color: '',
      price: '',
      cost: '',
      stock: '',
      description: '',
    });
  };

  if (loading) {
    return <div className="inventory"><p className="loading">Loading inventory...</p></div>;
  }

  return (
    <div className="inventory">
      <div className="inventory-header">
        <h1>Inventory Management</h1>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowForm(!showForm)}
          disabled={formLoading}
        >
          {showForm ? 'Cancel' : '+ Add New Product'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {formError && <div className="error-message">{formError}</div>}

      {showForm && (
        <div className="form-container">
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="form-group">
                <label>SKU *</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  required
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>HSN Code</label>
                <input
                  type="text"
                  name="hsn"
                  value={formData.hsn}
                  onChange={handleChange}
                  placeholder="e.g., 6401"
                  disabled={formLoading}
                />
              </div>
              <div className="form-group">
                <label>Size</label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  placeholder="e.g., 6-13"
                  disabled={formLoading}
                />
              </div>
              <div className="form-group">
                <label>Color</label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="e.g., Black"
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Cost Price (₹) *</label>
                <input
                  type="number"
                  name="cost"
                  value={formData.cost}
                  onChange={handleChange}
                  step="0.01"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="form-group">
                <label>Selling Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  step="0.01"
                  required
                  disabled={formLoading}
                />
              </div>
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  disabled={formLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                disabled={formLoading}
              ></textarea>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-success" disabled={formLoading}>
                {formLoading ? 'Saving...' : (editingId ? 'Update Product' : 'Add Product')}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel} disabled={formLoading}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-table">
        <table>
          <thead>
            <tr>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Size</th>
              <th>Color</th>
              <th>Cost Price</th>
              <th>Selling Price</th>
              <th>Stock</th>
              <th>Margin</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.length === 0 ? (
              <tr>
                <td colSpan="9" className="no-data">No products in inventory</td>
              </tr>
            ) : (
              inventory.map(product => {
                const cost = parseFloat(product.cost || 0);
                const price = parseFloat(product.price || 0);
                const margin = cost > 0 ? ((price - cost) / cost * 100).toFixed(1) : 0;
                const stock = product.stock_quantity || product.stock || 0;
                return (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.category || product.size || '-'}</td>
                    <td>{product.color || '-'}</td>
                    <td>₹{cost.toFixed(2)}</td>
                    <td>₹{price.toFixed(2)}</td>
                    <td className={stock <= 10 ? 'low-stock' : ''}>
                      {stock}
                    </td>
                    <td>{margin}%</td>
                    <td>
                      <button 
                        className="btn-action edit"
                        onClick={() => handleEdit(product)}
                        disabled={formLoading}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn-action delete"
                        onClick={() => handleDelete(product.id)}
                        disabled={formLoading}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;

import React from 'react';
import { useData } from '../context/DataContext';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { getTotalSales, getTotalOrders, getLowStockProducts, getTotalInventoryValue, inventory, isBlurred } = useData();

  const lowStockProducts = getLowStockProducts();
  const totalSales = getTotalSales() || 0;
  const totalOrders = getTotalOrders();
  const inventoryValue = getTotalInventoryValue() || 0;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {!isBlurred && (
        <>
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total Sales</h3>
              <p className="stat-value">₹{totalSales.toFixed(2)}</p>
            </div>
            
            <div className="stat-card">
              <h3>Total Orders</h3>
              <p className="stat-value">{totalOrders}</p>
            </div>
            
            <div className="stat-card">
              <h3>Total Products</h3>
              <p className="stat-value">{inventory.length}</p>
            </div>
            
            <div className="stat-card">
              <h3>Inventory Value</h3>
              <p className="stat-value">₹{inventoryValue.toFixed(2)}</p>
            </div>
          </div>

          {lowStockProducts.length > 0 && (
            <div className="alerts">
              <h2>⚠️ Low Stock Alert</h2>
              <ul>
                {lowStockProducts.map(product => (
                  <li key={product.id}>
                    <strong>{product.name}</strong> - Only {product.stock} units left
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;

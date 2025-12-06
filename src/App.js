import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { ToasterProvider } from './context/ToasterContext';
import Sidebar from './components/Sidebar';
import Toaster from './components/Toaster';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Sales from './pages/Sales';
import Customers from './pages/Customers';
import Billing from './pages/Billing';
import './App.css';

function App() {
  return (
    <ToasterProvider>
      <DataProvider>
        <Router>
          <div className="App">
            <Sidebar />
            <Toaster />
            
            <div className="app-container">
              <header className="app-header">
                <h1>👞 Shine Shoe Store</h1>
                <p>Wholesale Management System</p>
              </header>

              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/sales" element={<Sales />} />
                  <Route path="/billing" element={<Billing />} />
                </Routes>
              </main>

              <footer className="app-footer">
                <p>&copy; 2025 Shine Shoe Store - Wholesale Management System. All rights reserved.</p>
              </footer>
            </div>
          </div>
        </Router>
      </DataProvider>
    </ToasterProvider>
  );
}

export default App;

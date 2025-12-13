import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { ToasterProvider } from './context/ToasterContext';
import { AuthProvider } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Toaster from './components/Toaster';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Sales from './pages/Sales';
import Customers from './pages/Customers';
import Billing from './pages/Billing';
import './App.css';

function AppContent() {
  const { isBlurred, toggleBlur } = require('./context/DataContext').useData();
  const { isAuthenticated } = require('./context/AuthContext').useAuth();

  if (!isAuthenticated) {
    return null; // Login page is shown by Router
  }

  return (
    <div className="App">
      <Sidebar />
      <Toaster />
      
      <div className={`app-container ${isBlurred ? 'blurred' : ''}`}>
        <header className="app-header">
          <div className="header-content">
            <div>
              <h1>Shine Shoe Store</h1>
              <p>Wholesale Management System</p>
            </div>
            <button 
              className={`btn-blur-toggle ${isBlurred ? 'active' : ''}`}
              onClick={toggleBlur}
              title={isBlurred ? '🔒 Click to Undo' : 'Lock'}
            >
              {isBlurred ? '🔒 Click to Unlock' : 'Lock'}
            </button>
          </div>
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
  );
}

function App() {
  return (
    <ToasterProvider>
      <AuthProvider>
        <DataProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <AppContent />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Router>
        </DataProvider>
      </AuthProvider>
    </ToasterProvider>
  );
}

export default App;

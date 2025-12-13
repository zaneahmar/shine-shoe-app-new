import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaBox,
  FaUsers,
  FaShoppingCart,
  FaChartLine,
  FaFileInvoiceDollar,
  FaBars,
  FaTimes,
  FaSignOutAlt
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: FaTachometerAlt },
    { path: '/inventory', label: 'Inventory', icon: FaBox },
    { path: '/customers', label: 'Customers', icon: FaUsers },
    { path: '/orders', label: 'Orders', icon: FaShoppingCart },
    { path: '/sales', label: 'Sales', icon: FaChartLine },
    { path: '/billing', label: 'Billing', icon: FaFileInvoiceDollar },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <button
        className="toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <FaTimes /> : <FaBars />}
      </button>

      <div className="sidebar-header">
        {isOpen && <h2>Menu</h2>}
      </div>

      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path} className="nav-item">
                <Link to={item.path} className="nav-link" title={item.label}>
                  <Icon className="nav-icon" />
                  {isOpen && <span className="nav-label">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {isOpen && (
        <div className="sidebar-footer">
          {user && (
            <div className="user-info">
              <p className="user-name">👤 {user.username}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="btn-logout"
            title="Logout"
          >
            <FaSignOutAlt className="logout-icon" />
            {isOpen && <span>Logout</span>}
          </button>
          <p className="footer-text">© 2025 Shine Shoe Store</p>
        </div>
      )}
    </div>
  );
}

export default Sidebar;

import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

function AdminLayout({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin/dashboard" className="admin-brand">
          <i className="bi bi-lightning-charge-fill text-warning"></i>
          <span>ElectroShop Admin</span>
        </Link>

        <nav className="admin-nav">
          <NavLink to="/admin/dashboard" className="admin-nav-link">
            <i className="bi bi-speedometer2"></i>
            Dashboard
          </NavLink>
          <NavLink to="/admin/add" className="admin-nav-link">
            <i className="bi bi-plus-square"></i>
            Add Product
          </NavLink>
          <NavLink to="/admin/delivery-prices" className="admin-nav-link">
            <i className="bi bi-geo-alt"></i>
            Delivery Prices
          </NavLink>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-kicker">Inventory Control</span>
            <h1>Admin Panel</h1>
          </div>
          <button type="button" className="admin-logout-btn" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i>
            Logout
          </button>
        </header>

        <main className="admin-page">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;

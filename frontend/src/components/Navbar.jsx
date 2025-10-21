import React from "react";

const Navbar = ({ currentView, setCurrentView, user, handleLogout }) => (
  <header className="app-header">
    <div className="header-content">
      <h1>🧺 Laundry Management</h1>
      <nav className="nav-menu">
        <button
          onClick={() => setCurrentView("services")}
          className={currentView === "services" ? "active" : ""}
        >
          📦 Layanan
        </button>
        <button
          onClick={() => setCurrentView("orders")}
          className={currentView === "orders" ? "active" : ""}
        >
          🛒 Pesanan
        </button>
        <span className="user-name">Halo, {user.name}</span>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </nav>
    </div>
  </header>
);

export default Navbar;

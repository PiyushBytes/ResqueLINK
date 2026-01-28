import React from "react";
import "./Navbar.css";

const Navbar = ({ onSOSClick }) => {
  return (
    <nav className="navbar">
      <div className="alert-banner">
        Emergency Alert : Area 5 Flood Warning
      </div>
      
      <div className="nav-container">
        <div className="logo">
          <span className="logo-red">RESQUE</span>LINK
        </div>
        
        <div className="nav-links">
          <a href="#" className="nav-link">Map</a>
          <a href="#" className="nav-link">Volunteers</a>
          <button className="nav-sos-btn" onClick={onSOSClick}>SOS HELP</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
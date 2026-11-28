import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        OmniRental
      </Link>

      <div className="navbar-links">
        <NavLink to="/">Home</NavLink>

        <NavLink to="/about">About</NavLink>

        <NavLink to="/rentals">Rentals</NavLink>

        <NavLink to="/contact">Contact</NavLink>

        <NavLink to="/login">Login</NavLink>
      </div>
    </nav>
  );
}

export default Navbar;
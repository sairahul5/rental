import { Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import AdminLayout from "../layouts/AdminLayout";

import Home from "../pages/Home";
import About from "../pages/About";
import PublicRentals from "../pages/Rentals";
import Contact from "../pages/Contact";
import Login from "../pages/Login";

import Dashboard from "../pages/admin/Dashboard";
import Products from "../pages/admin/Products";
import Inventory from "../pages/admin/Inventory";
import AdminRentals from "../pages/admin/Rentals";
import Orders from "../pages/admin/Orders";
import Customers from "../pages/admin/Customers";
import Reports from "../pages/admin/Reports";
import Settings from "../pages/admin/Settings";

import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/rentals" element={<PublicRentals />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="rentals" element={<AdminRentals />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Not Found Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
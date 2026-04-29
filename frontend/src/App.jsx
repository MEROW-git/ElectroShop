import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AdminLayout from './components/AdminLayout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import About from './pages/About'
import Contact from './pages/Contact'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import AdminDeliveryPrices from './pages/AdminDeliveryPrices'
import './App.css'

function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const isAdminLogin = location.pathname === '/admin/login'
  const adminToken = localStorage.getItem('adminToken')

  if (adminToken && !isAdminRoute) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return (
    <CartProvider>
      <div className="app">
        {!isAdminRoute && <Navbar />}

        {isAdminRoute && !isAdminLogin ? (
          <AdminLayout>
            <Routes>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/add" element={<AddProduct />} />
              <Route path="/admin/edit/:id" element={<EditProduct />} />
              <Route path="/admin/delivery-prices" element={<AdminDeliveryPrices />} />
            </Routes>
          </AdminLayout>
        ) : (
          <>
            {isAdminLogin ? null : (
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/cart" element={<Cart />} />
                </Routes>
              </main>
            )}

            {isAdminLogin && (
              <main className="admin-login-page">
                <Routes>
                  <Route path="/admin/login" element={<AdminLogin />} />
                </Routes>
              </main>
            )}
          </>
        )}

        {!isAdminRoute && <Footer />}
      </div>
    </CartProvider>
  )
}

export default App

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [stats, setStats] = useState({ total: 0, totalStock: 0, lowStock: 0, outOfStock: 0 });
  const [salesReport, setSalesReport] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalShipping: 0,
    itemsSold: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [updatingDelivery, setUpdatingDelivery] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchProducts();
    fetchSalesReport();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/products');
      const products = response.data.products || [];
      setProducts(products);
      
      // Calculate stats
      const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
      const outOfStock = products.filter(p => p.stock === 0).length;
      const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
      setStats({
        total: products.length,
        totalStock,
        lowStock,
        outOfStock
      });
      
      setError('');
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
      } else {
        setError('Failed to load products.');
      }
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesReport = async () => {
    try {
      const response = await api.get('/orders/report');
      setSalesReport(response.data.report || {
        totalSales: 0,
        totalOrders: 0,
        totalShipping: 0,
        itemsSold: 0
      });
      setRecentOrders(response.data.recentOrders || []);
    } catch (err) {
      console.error('Error fetching sales report:', err);
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/products/${productToDelete._id}`);
      setProducts(products.filter(p => p._id !== productToDelete._id));
      setShowDeleteModal(false);
      setProductToDelete(null);
      
      // Recalculate stats
      const newProducts = products.filter(p => p._id !== productToDelete._id);
      const lowStock = newProducts.filter(p => p.stock > 0 && p.stock <= 10).length;
      const outOfStock = newProducts.filter(p => p.stock === 0).length;
      const totalStock = newProducts.reduce((sum, product) => sum + product.stock, 0);
      setStats({ total: newProducts.length, totalStock, lowStock, outOfStock });
    } catch (err) {
      setError('Failed to delete product.');
      console.error('Error deleting product:', err);
    }
  };

  const handleDeliveryStatusChange = async (orderId, deliveryStatus) => {
    try {
      setUpdatingDelivery(prev => ({ ...prev, [orderId]: true }));
      const response = await api.put(`/orders/${orderId}/delivery-status`, { deliveryStatus });

      setRecentOrders(prev => prev.map(order => (
        order._id === orderId ? response.data.order : order
      )));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update delivery status.');
    } finally {
      setUpdatingDelivery(prev => ({ ...prev, [orderId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="mb-0">
            <i className="bi bi-speedometer2 me-2"></i>
            Admin Dashboard
          </h2>
          <small className="text-muted">Manage your products and inventory</small>
        </div>
        <div className="d-flex gap-2">
          <Button as={Link} to="/admin/add" variant="success">
            <i className="bi bi-plus-lg me-2"></i>
            Add Product
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')} className="mb-4">
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="stat-card blue">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-1 opacity-75">Total Products</h6>
                <h3 className="mb-0">{stats.total}</h3>
              </div>
              <i className="bi bi-box-seam fs-1 opacity-50"></i>
            </div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stat-card teal">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-1 opacity-75">Total Stock</h6>
                <h3 className="mb-0">{stats.totalStock}</h3>
              </div>
              <i className="bi bi-boxes fs-1 opacity-50"></i>
            </div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stat-card orange">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-1 opacity-75">Low Stock</h6>
                <h3 className="mb-0">{stats.lowStock}</h3>
              </div>
              <i className="bi bi-exclamation-triangle fs-1 opacity-50"></i>
            </div>
          </div>
        </Col>
        <Col md={3}>
          <div className="stat-card green">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-1 opacity-75">Out of Stock</h6>
                <h3 className="mb-0">{stats.outOfStock}</h3>
              </div>
              <i className="bi bi-x-circle fs-1 opacity-50"></i>
            </div>
          </div>
        </Col>
      </Row>

      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="admin-metric-card">
            <span>Total Sales</span>
            <strong>${salesReport.totalSales.toFixed(2)}</strong>
          </div>
        </Col>
        <Col md={3}>
          <div className="admin-metric-card">
            <span>Orders</span>
            <strong>{salesReport.totalOrders}</strong>
          </div>
        </Col>
        <Col md={3}>
          <div className="admin-metric-card">
            <span>Items Sold</span>
            <strong>{salesReport.itemsSold}</strong>
          </div>
        </Col>
        <Col md={3}>
          <div className="admin-metric-card">
            <span>Shipping Fees</span>
            <strong>${salesReport.totalShipping.toFixed(2)}</strong>
          </div>
        </Col>
      </Row>

      <Card className="admin-card mb-4">
        <Card.Header className="bg-white">
          <h5 className="mb-0">
            <i className="bi bi-receipt me-2"></i>
            Recent Sales
          </h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Place</th>
                  <th>Delivery Status</th>
                  <th>Items</th>
                  <th>Subtotal</th>
                  <th>Shipping</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order._id}>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="fw-semibold">{order.customerName}</div>
                      <small className="text-muted">{order.customerPhone}</small>
                      <div>
                        <small className="text-muted">{order.deliveryAddress}</small>
                      </div>
                    </td>
                    <td>{order.deliveryName}</td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={order.deliveryStatus || 'Pending'}
                        onChange={(e) => handleDeliveryStatusChange(order._id, e.target.value)}
                        disabled={updatingDelivery[order._id]}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </Form.Select>
                    </td>
                    <td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td>${order.subtotal.toFixed(2)}</td>
                    <td>${order.shippingPrice.toFixed(2)}</td>
                    <td className="fw-bold">${order.total.toFixed(2)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">
                      No completed sales yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Products Table */}
      <Card className="admin-card">
        <Card.Header className="bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-list me-2"></i>
            All Products
          </h5>
          <Button variant="outline-primary" size="sm" onClick={fetchProducts}>
            <i className="bi bi-arrow-clockwise"></i>
          </Button>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <img 
                        src={product.image || '/placeholder.png'} 
                        alt={product.name}
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                    </td>
                    <td className="fw-semibold">{product.name}</td>
                    <td>
                      <Badge bg="primary">{product.category}</Badge>
                    </td>
                    <td>{product.brand}</td>
                    <td className="fw-bold">${product.price.toFixed(2)}</td>
                    <td>
                      <Badge bg={
                        product.stock === 0 ? 'danger' : 
                        product.stock <= 10 ? 'warning' : 'success'
                      }>
                        {product.stock}
                      </Badge>
                    </td>
                    <td>
                      <Button 
                        as={Link}
                        to={`/admin/edit/${product._id}`}
                        variant="outline-primary" 
                        size="sm" 
                        className="me-2"
                      >
                        <i className="bi bi-pencil"></i>
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleDeleteClick(product)}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No products found. Add your first product!
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete <strong>{productToDelete?.name}</strong>?</p>
          <p className="text-muted mb-0">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            <i className="bi bi-trash me-2"></i>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default AdminDashboard;

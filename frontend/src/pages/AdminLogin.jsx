import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Check if already logged in
  React.useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/admin/login', { email, password });
      
      if (response.data.success) {
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('adminUser', JSON.stringify(response.data.admin));
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="admin-login-container">
      <div className="admin-login-shell">
        <div className="admin-login-panel">
          <Link to="/" className="admin-login-back">
            <i className="bi bi-arrow-left"></i>
            Back to Store
          </Link>

          <div className="admin-login-brand">
            <div className="admin-login-logo">
              <i className="bi bi-lightning-charge-fill"></i>
            </div>
            <div>
              <span>ElectroShop</span>
              <h1>Admin Workspace</h1>
            </div>
          </div>

          <div className="admin-login-copy">
            <h2>Manage products, delivery prices, and sales from one focused dashboard.</h2>
            <p>Sign in to update inventory, review customer orders, and keep delivery status moving.</p>
          </div>

          <div className="admin-login-points">
            <div>
              <i className="bi bi-box-seam"></i>
              Product control
            </div>
            <div>
              <i className="bi bi-geo-alt"></i>
              Province pricing
            </div>
            <div>
              <i className="bi bi-receipt"></i>
              Sales reports
            </div>
          </div>
        </div>

        <Card className="login-card">
          <Card.Body className="p-4 p-md-5">
            <div className="mb-4">
              <div className="admin-login-icon">
                <i className="bi bi-person-lock"></i>
              </div>
              <h3 className="mt-3 mb-2">Admin Login</h3>
              <p className="text-muted mb-0">Enter your credentials to access the dashboard</p>
            </div>

            {error && (
              <Alert variant="danger" className="mb-4">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-envelope me-1"></i>
                  Email Address
                </Form.Label>
                <Form.Control
                  type="email"
                  placeholder="admin@electroshop.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>
                  <i className="bi bi-lock me-1"></i>
                  Password
                </Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 admin-login-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Login
                  </>
                )}
              </Button>
            </Form>

            <div className="admin-demo-box">
              <small>
                <strong>Demo Credentials</strong>
                <span>Email: admin@electroshop.com</span>
                <span>Password: admin123</span>
              </small>
            </div>
          </Card.Body>
        </Card>
      </div>
    </Container>
  );
}

export default AdminLogin;

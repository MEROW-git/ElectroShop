import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../services/api';
import shopConfig from '../config/shopConfig';

function Home() {
  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = [
    { name: 'Lighting', icon: 'bi-lightbulb', desc: 'LEDs, Lamps & More' },
    { name: 'Switches', icon: 'bi-toggle-on', desc: 'Smart & Classic' },
    { name: 'Plugs', icon: 'bi-plug', desc: 'Power Solutions' },
    { name: 'Sockets', icon: 'bi-outlet', desc: 'Wall & Extension' },
    { name: 'Wires', icon: 'bi-ethernet', desc: 'Copper & PVC' },
    { name: 'Breakers', icon: 'bi-shield-check', desc: 'Safety Devices' },
    { name: 'Accessories', icon: 'bi-tools', desc: 'Tools & Gear' }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await api.get('/products');
      const allProducts = response.data.products || [];
      setProducts(allProducts);
      // Show first 8 products as featured
      setFeatured(allProducts.slice(0, 8));
      setError('');
    } catch (err) {
      setError('Failed to load products. Please try again.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-4 mb-lg-0">
              <h1 className="hero-title">
                <i className="bi bi-lightning-charge-fill text-warning"></i>
                {' '}{shopConfig.name}
              </h1>
              <p className="hero-subtitle">
                {shopConfig.tagline} Quality products at unbeatable prices.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Button as={Link} to="/products" variant="primary" size="lg">
                  <i className="bi bi-shop me-2"></i>
                  Shop Now
                </Button>
                <Button as={Link} to="/cart" variant="outline-light" size="lg">
                  <i className="bi bi-cart3 me-2"></i>
                  View Cart
                </Button>
              </div>
            </Col>
            <Col lg={6} className="text-center">
              <i className="bi bi-lightning-charge-fill" style={{ fontSize: '12rem', opacity: 0.15 }}></i>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Categories Section */}
      <section className="py-5 bg-light">
        <Container>
          <h2 className="text-center mb-4">Shop by Category</h2>
          <Row className="g-4 justify-content-center">
            {categories.map((cat) => (
              <Col key={cat.name} xs={6} sm={4} md={3} lg="auto">
                <Link 
                  to={`/products?category=${cat.name}`}
                  className="text-decoration-none"
                >
                  <div className="category-card">
                    <i className={`bi ${cat.icon} category-icon`}></i>
                    <h6 className="mb-1">{cat.name}</h6>
                    <small className="text-muted">{cat.desc}</small>
                  </div>
                </Link>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Featured Products */}
      <section className="py-5">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Featured Products</h2>
            <Button as={Link} to="/products" variant="outline-primary">
              View All <i className="bi bi-arrow-right ms-1"></i>
            </Button>
          </div>

          {error && (
            <Alert variant="danger">{error}</Alert>
          )}

          {loading ? (
            <div className="spinner-container">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : (
            <Row className="g-4">
              {featured.length > 0 ? (
                featured.map((product) => (
                  <Col key={product._id} xs={12} sm={6} lg={4} xl={3}>
                    <ProductCard product={product} />
                  </Col>
                ))
              ) : (
                <Col>
                  <div className="empty-state">
                    <i className="bi bi-box"></i>
                    <h4>No products available</h4>
                  </div>
                </Col>
              )}
            </Row>
          )}
        </Container>
      </section>

      {/* Features Banner */}
      <section className="py-5 bg-light">
        <Container>
          <Row className="g-4 text-center">
            <Col md={3}>
              <i className="bi bi-truck fs-1 text-primary mb-3"></i>
              <h6>Free Shipping</h6>
              <p className="text-muted">On orders over $50</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-shield-check fs-1 text-primary mb-3"></i>
              <h6>Quality Guarantee</h6>
              <p className="text-muted">Top brands only</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-arrow-counterclockwise fs-1 text-primary mb-3"></i>
              <h6>Easy Returns</h6>
              <p className="text-muted">30-day return policy</p>
            </Col>
            <Col md={3}>
              <i className="bi bi-headset fs-1 text-primary mb-3"></i>
              <h6>24/7 Support</h6>
              <p className="text-muted">Always here to help</p>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
}

export default Home;

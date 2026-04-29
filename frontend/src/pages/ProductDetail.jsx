import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Badge, Spinner, Alert, Form } from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../services/api';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/products/${id}`);
      setProduct(response.data.product);
      setError('');
    } catch (err) {
      setError('Failed to load product details.');
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    setAdding(true);
    setMessage('');
    const result = await addToCart(product._id, quantity);
    setAdding(false);
    setMessage(result.message);
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          {error || 'Product not found.'}
        </Alert>
        <Button as={Link} to="/products" variant="primary">
          <i className="bi bi-arrow-left me-2"></i>
          Back to Products
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {message && (
        <Alert 
          variant={message.includes('Failed') ? 'danger' : 'success'} 
          className="mb-4"
          dismissible
          onClose={() => setMessage('')}
        >
          {message}
        </Alert>
      )}

      <Button as={Link} to="/products" variant="outline-primary" className="mb-4">
        <i className="bi bi-arrow-left me-2"></i>
        Back to Products
      </Button>

      <Row className="g-5">
        {/* Product Image */}
        <Col lg={5}>
          <img 
            src={product.image || '/placeholder.png'} 
            alt={product.name}
            className="product-detail-image"
          />
        </Col>

        {/* Product Info */}
        <Col lg={7}>
          <div className="mb-3">
            <Badge bg="primary" className="me-2">{product.category}</Badge>
            <Badge bg="info">{product.brand}</Badge>
          </div>

          <h1 className="mb-3">{product.name}</h1>
          
          <h3 className="text-primary mb-4">${product.price.toFixed(2)}</h3>
          
          <p className="text-muted mb-4" style={{ fontSize: '1.1rem', lineHeight: '1.7' }}>
            {product.description}
          </p>

          <div className="mb-4">
            <span className="me-3">
              <strong>Stock:</strong>{' '}
              <Badge bg={product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger'}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </Badge>
            </span>
          </div>

          {product.stock > 0 && (
            <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
              <div className="d-flex align-items-center">
                <Button 
                  variant="outline-secondary" 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <i className="bi bi-dash"></i>
                </Button>
                <Form.Control
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                  className="text-center mx-2"
                  style={{ width: '70px' }}
                  min="1"
                  max={product.stock}
                />
                <Button 
                  variant="outline-secondary" 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  <i className="bi bi-plus"></i>
                </Button>
              </div>

              <Button 
                variant="primary" 
                size="lg"
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Adding...
                  </>
                ) : (
                  <>
                    <i className="bi bi-cart-plus me-2"></i>
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          )}

          <hr />

          <div className="d-flex gap-4 text-muted">
            <span><i className="bi bi-truck me-1"></i> Free shipping over $50</span>
            <span><i className="bi bi-shield-check me-1"></i> Quality guarantee</span>
            <span><i className="bi bi-arrow-counterclockwise me-1"></i> Easy returns</span>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default ProductDetail;

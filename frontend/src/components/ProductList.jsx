import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import SearchBar from './SearchBar';
import ProductCard from './ProductCard';
import api from '../services/api';

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async (category = '') => {
    try {
      setLoading(true);
      const url = category && category !== 'All' 
        ? `/products?category=${category}` 
        : '/products';
      const response = await api.get(url);
      setProducts(response.data.products || []);
      setError('');
    } catch (err) {
      setError('Failed to load products. Please try again.');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    try {
      setLoading(true);
      const response = await api.get(`/products/search/${query}`);
      setProducts(response.data.products || []);
      setError('');
    } catch (err) {
      setError('Search failed. Please try again.');
      console.error('Error searching products:', err);
    } finally {
      setLoading(false);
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
      <Row className="mb-4">
        <Col md={8} className="mx-auto">
          <SearchBar onSearch={handleSearch} />
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      <Row className="g-4">
        {products.length > 0 ? (
          products.map((product) => (
            <Col key={product._id} xs={12} sm={6} lg={4} xl={3}>
              <ProductCard product={product} />
            </Col>
          ))
        ) : (
          <Col>
            <div className="empty-state">
              <i className="bi bi-search"></i>
              <h4>No products found</h4>
              <p>Try a different search term or check back later.</p>
            </div>
          </Col>
        )}
      </Row>
    </Container>
  );
}

export default ProductList;

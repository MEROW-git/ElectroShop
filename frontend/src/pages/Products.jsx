import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import api from '../services/api';

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Lighting', 'Switches', 'Plugs', 'Sockets', 'Wires', 'Breakers', 'Accessories'];

  useEffect(() => {
    const category = searchParams.get('category') || 'All';
    setActiveCategory(category);
    fetchProducts(category);
  }, [searchParams]);

  const fetchProducts = async (category = 'All') => {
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

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const handleSearch = async (query) => {
    try {
      setLoading(true);
      setActiveCategory('');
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

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          <i className="bi bi-grid-3x3-gap me-2"></i>
          Our Products
        </h2>
        <Badge bg="primary" className="fs-6">
          {products.length} Products
        </Badge>
      </div>

      {/* Search */}
      <Row className="mb-4">
        <Col md={8} className="mx-auto">
          <SearchBar onSearch={handleSearch} placeholder="Search by product name..." />
        </Col>
      </Row>

      {/* Category Filters */}
      <div className="d-flex flex-wrap gap-2 mb-4 justify-content-center">
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={activeCategory === cat ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => handleCategoryClick(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="spinner-container">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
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
                <p>Try adjusting your search or filter.</p>
              </div>
            </Col>
          )}
        </Row>
      )}
    </Container>
  );
}

export default Products;

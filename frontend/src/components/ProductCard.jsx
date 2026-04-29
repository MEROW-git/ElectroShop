import React, { useState } from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addToCart(product._id, 1);
    setAdding(false);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Lighting': 'bi-lightbulb',
      'Switches': 'bi-toggle-on',
      'Plugs': 'bi-plug',
      'Sockets': 'bi-outlet',
      'Wires': 'bi-ethernet',
      'Breakers': 'bi-shield-check',
      'Accessories': 'bi-tools'
    };
    return icons[category] || 'bi-box';
  };

  return (
    <Card className="product-card h-100">
      <div className="position-relative">
        <Card.Img 
          variant="top" 
          src={product.image || '/placeholder.png'} 
          alt={product.name}
          className="product-image"
        />
        <Badge 
          bg="primary" 
          className="position-absolute top-0 end-0 m-2"
        >
          <i className={`bi ${getCategoryIcon(product.category)} me-1`}></i>
          {product.category}
        </Badge>
      </div>
      
      <Card.Body className="d-flex flex-column">
        <Card.Title className="product-title">{product.name}</Card.Title>
        
        <p className="text-muted mb-2">
          <small><i className="bi bi-building me-1"></i>{product.brand}</small>
        </p>
        
        <p className="text-muted mb-2" style={{ fontSize: '0.875rem' }}>
          {product.description.substring(0, 80)}...
        </p>
        
        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="product-price">${product.price.toFixed(2)}</span>
            <span className={`badge ${product.stock > 0 ? 'bg-success' : 'bg-danger'} badge-stock`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>
          
          <div className="d-flex gap-2">
            <Button 
              as={Link} 
              to={`/products/${product._id}`}
              variant="outline-primary"
              className="flex-grow-1"
              size="sm"
            >
              <i className="bi bi-eye me-1"></i>
              View
            </Button>
            
            <Button 
              variant="primary"
              size="sm"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
            >
              {adding ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <><i className="bi bi-cart-plus"></i></>
              )}
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;

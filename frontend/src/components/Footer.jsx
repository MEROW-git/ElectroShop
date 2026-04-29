import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import shopConfig from '../config/shopConfig';

function Footer() {
  return (
    <footer className="footer">
      <Container>
        <Row>
          <Col md={4} className="mb-3">
            <h5 className="mb-3">
              <i className="bi bi-lightning-charge-fill text-warning me-2"></i>
              {shopConfig.name}
            </h5>
            <p className="text-light opacity-75">
              {shopConfig.description}
            </p>
          </Col>
          
          <Col md={4} className="mb-3">
            <h6 className="mb-3">Quick Links</h6>
            <ul className="list-unstyled">
              <li><Link to="/" className="text-light opacity-75 text-decoration-none">Home</Link></li>
              <li><Link to="/products" className="text-light opacity-75 text-decoration-none">Products</Link></li>
              <li><Link to="/about" className="text-light opacity-75 text-decoration-none">About</Link></li>
              <li><Link to="/contact" className="text-light opacity-75 text-decoration-none">Contact</Link></li>
              <li><Link to="/cart" className="text-light opacity-75 text-decoration-none">Cart</Link></li>
            </ul>
          </Col>
          
          <Col md={4} className="mb-3">
            <h6 className="mb-3">Contact</h6>
            <p className="text-light opacity-75 mb-1">
              <i className="bi bi-envelope me-2"></i>
              {shopConfig.contact.email}
            </p>
            <p className="text-light opacity-75 mb-1">
              <i className="bi bi-telephone me-2"></i>
              {shopConfig.contact.phone}
            </p>
            <p className="text-light opacity-75">
              <i className="bi bi-geo-alt me-2"></i>
              {shopConfig.contact.address}
            </p>
          </Col>
        </Row>
        
        <hr className="my-3 opacity-25" />
        
        <div className="text-center text-light opacity-50">
          <small>&copy; {new Date().getFullYear()} {shopConfig.name}. All rights reserved.</small>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;

import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import shopConfig from '../config/shopConfig';

function About() {
  return (
    <Container className="py-5">
      <Row className="align-items-center g-5">
        <Col lg={6}>
          <div className="page-kicker">About Our Shop</div>
          <h1 className="page-title">{shopConfig.about.title}</h1>
          <p className="lead text-muted">{shopConfig.about.intro}</p>
          <p className="text-muted">{shopConfig.about.details}</p>
        </Col>
        <Col lg={6}>
          <div className="about-feature-panel">
            <div>
              <i className="bi bi-lightning-charge-fill text-warning"></i>
              <h4>Electrical supply made simple</h4>
              <p>Browse products, add to cart, choose your province, and place an order with delivery details.</p>
            </div>
            <div>
              <i className="bi bi-shield-check text-success"></i>
              <h4>Built for practical projects</h4>
              <p>We keep the catalog focused on everyday electrical and hardware items customers actually need.</p>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default About;

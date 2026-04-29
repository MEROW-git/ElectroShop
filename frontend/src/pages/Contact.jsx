import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import shopConfig from '../config/shopConfig';

function Contact() {
  return (
    <Container className="py-5">
      <div className="mb-4">
        <div className="page-kicker">Contact</div>
        <h1 className="page-title">Get in Touch</h1>
        <p className="text-muted mb-0">Reach us for product questions, delivery details, and order support.</p>
      </div>

      <Row className="g-4">
        <Col md={6} lg={3}>
          <Card className="contact-card">
            <Card.Body>
              <i className="bi bi-envelope"></i>
              <h5>Email</h5>
              <p>{shopConfig.contact.email}</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="contact-card">
            <Card.Body>
              <i className="bi bi-telephone"></i>
              <h5>Phone</h5>
              <p>{shopConfig.contact.phone}</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="contact-card">
            <Card.Body>
              <i className="bi bi-geo-alt"></i>
              <h5>Address</h5>
              <p>{shopConfig.contact.address}</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="contact-card">
            <Card.Body>
              <i className="bi bi-clock"></i>
              <h5>Hours</h5>
              <p>{shopConfig.contact.hours}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Contact;

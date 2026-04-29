import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button, Badge, Form, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../services/api';

function Cart() {
  const { cart, cartTotal, cartCount, loading, removeFromCart, updateQuantity, loadCart } = useCart();
  const [message, setMessage] = useState('');
  const [updating, setUpdating] = useState({});
  const [deliveryZones, setDeliveryZones] = useState([]);
  const [deliveryZoneId, setDeliveryZoneId] = useState('');
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: ''
  });
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    fetchDeliveryZones();
  }, []);

  const fetchDeliveryZones = async () => {
    try {
      const response = await api.get('/delivery-zones');
      const zones = response.data.zones || [];
      setDeliveryZones(zones);
      if (zones.length > 0) {
        setDeliveryZoneId(zones[0]._id);
      }
    } catch (error) {
      setMessage('Failed to load delivery places.');
    }
  };

  const selectedDeliveryZone = deliveryZones.find(zone => zone._id === deliveryZoneId);
  const shippingPrice = selectedDeliveryZone ? selectedDeliveryZone.shippingPrice : 0;
  const orderTotal = cartTotal + shippingPrice;

  const handleCheckoutFieldChange = (e) => {
    const { name, value } = e.target;
    setCheckoutForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdating(prev => ({ ...prev, [productId]: true }));
    const result = await updateQuantity(productId, newQuantity);
    setUpdating(prev => ({ ...prev, [productId]: false }));
    
    if (!result.success) {
      setMessage(result.message);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleRemove = async (productId) => {
    const result = await removeFromCart(productId);
    setMessage(result.message);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleCheckout = async () => {
    if (!deliveryZoneId) {
      setMessage('Please choose a delivery place.');
      return;
    }

    try {
      setCheckoutLoading(true);
      const response = await api.post('/orders', {
        deliveryZoneId,
        ...checkoutForm
      });

      if (response.data.success) {
        localStorage.removeItem('cartSessionId');
        await loadCart();
        setMessage(`Order completed. Total: $${response.data.order.total.toFixed(2)}`);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Checkout failed.');
    } finally {
      setCheckoutLoading(false);
      setTimeout(() => setMessage(''), 4000);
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
      <h2 className="mb-4">
        <i className="bi bi-cart3 me-2"></i>
        Shopping Cart
      </h2>

      {message && (
        <Alert 
          variant={message.includes('Failed') ? 'danger' : 'success'}
          dismissible
          onClose={() => setMessage('')}
          className="mb-4"
        >
          {message}
        </Alert>
      )}

      {cart.items.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-cart-x"></i>
          <h4>Your cart is empty</h4>
          <p>Add some products to get started!</p>
          <Button as={Link} to="/products" variant="primary" className="mt-3">
            Browse Products
          </Button>
        </div>
      ) : (
        <Row>
          <Col lg={8}>
            {cart.items.map((item) => (
              <div key={item._id || item.productId} className="cart-item p-3 mb-3">
                <Row className="align-items-center">
                  <Col xs={3} sm={2}>
                    <img 
                      src={item.image || '/placeholder.png'} 
                      alt={item.name}
                      className="cart-item-image"
                    />
                  </Col>
                  
                  <Col xs={9} sm={4}>
                    <h6 className="mb-1">{item.name}</h6>
                    <p className="text-primary fw-bold mb-0">${item.price.toFixed(2)} each</p>
                  </Col>
                  
                  <Col xs={6} sm={3} className="mt-2 mt-sm-0">
                    <div className="d-flex align-items-center">
                      <Button 
                        variant="outline-secondary" 
                        size="sm"
                        onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                      >
                        <i className="bi bi-dash"></i>
                      </Button>
                      <Form.Control
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.productId, parseInt(e.target.value) || 1)}
                        className="text-center mx-2"
                        style={{ width: '60px' }}
                        min="1"
                        size="sm"
                      />
                      <Button 
                        variant="outline-secondary" 
                        size="sm"
                        onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                      >
                        <i className="bi bi-plus"></i>
                      </Button>
                    </div>
                  </Col>
                  
                  <Col xs={6} sm={3} className="mt-2 mt-sm-0 text-end">
                    <h6 className="mb-2">${(item.price * item.quantity).toFixed(2)}</h6>
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleRemove(item.productId)}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Remove
                    </Button>
                  </Col>
                </Row>
              </div>
            ))}
          </Col>

          <Col lg={4}>
            <div className="cart-item p-4 sticky-top" style={{ top: '20px' }}>
              <h5 className="mb-4">Order Summary</h5>
              
              <Form.Group className="mb-3">
                <Form.Label>Delivery Place</Form.Label>
                <Form.Select
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZoneId(e.target.value)}
                >
                  {deliveryZones.map(zone => (
                    <option key={zone._id} value={zone._id}>
                      {zone.name} - ${Number(zone.shippingPrice).toFixed(2)}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="customerName"
                  value={checkoutForm.customerName}
                  onChange={handleCheckoutFieldChange}
                  placeholder="Customer name"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Phone Number</Form.Label>
                <Form.Control
                  type="tel"
                  name="customerPhone"
                  value={checkoutForm.customerPhone}
                  onChange={handleCheckoutFieldChange}
                  placeholder="012 345 678"
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Delivery Address</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="deliveryAddress"
                  value={checkoutForm.deliveryAddress}
                  onChange={handleCheckoutFieldChange}
                  placeholder="House number, street, commune, district"
                  required
                />
              </Form.Group>

              <div className="d-flex justify-content-between mb-2">
                <span>Items ({cartCount}):</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span className="text-success">
                  ${shippingPrice.toFixed(2)}
                </span>
              </div>
              
              <hr />
              
              <div className="d-flex justify-content-between mb-4">
                <h5 className="mb-0">Total:</h5>
                <h5 className="mb-0 text-primary">
                  ${orderTotal.toFixed(2)}
                </h5>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-100"
                onClick={handleCheckout}
                disabled={checkoutLoading || !deliveryZoneId}
              >
                {checkoutLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Checking out...
                  </>
                ) : (
                  <>
                    <i className="bi bi-credit-card me-2"></i>
                    Checkout
                  </>
                )}
              </Button>
              
              <Button 
                as={Link} 
                to="/products" 
                variant="outline-primary" 
                className="w-100 mt-2"
              >
                <i className="bi bi-arrow-left me-2"></i>
                Continue Shopping
              </Button>
            </div>
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default Cart;

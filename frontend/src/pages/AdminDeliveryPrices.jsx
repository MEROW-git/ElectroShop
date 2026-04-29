import React, { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Spinner, Table } from 'react-bootstrap';
import api from '../services/api';

function AdminDeliveryPrices() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      setLoading(true);
      const response = await api.get('/delivery-zones/admin/all');
      setZones(response.data.zones || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load delivery prices.');
    } finally {
      setLoading(false);
    }
  };

  const updateZoneField = (id, field, value) => {
    setZones(prev => prev.map(zone => (
      zone._id === id ? { ...zone, [field]: value } : zone
    )));
  };

  const saveZone = async (zone) => {
    try {
      setSaving(prev => ({ ...prev, [zone._id]: true }));
      await api.put(`/delivery-zones/${zone._id}`, {
        shippingPrice: Number(zone.shippingPrice),
        active: zone.active
      });
      setMessage(`${zone.name} delivery price saved.`);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save delivery price.');
    } finally {
      setSaving(prev => ({ ...prev, [zone._id]: false }));
      setTimeout(() => setMessage(''), 2500);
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
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="mb-0">
            <i className="bi bi-geo-alt me-2"></i>
            Delivery Prices
          </h2>
          <small className="text-muted">Set shipping price for Phnom Penh and Cambodia provinces</small>
        </div>
      </div>

      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      <Card className="admin-card">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0 align-middle">
              <thead className="bg-light">
                <tr>
                  <th>Place</th>
                  <th>Type</th>
                  <th style={{ width: '180px' }}>Shipping Price ($)</th>
                  <th style={{ width: '120px' }}>Active</th>
                  <th style={{ width: '140px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {zones.map(zone => (
                  <tr key={zone._id}>
                    <td className="fw-semibold">{zone.name}</td>
                    <td>{zone.type}</td>
                    <td>
                      <Form.Control
                        type="number"
                        min="0"
                        step="0.01"
                        value={zone.shippingPrice}
                        onChange={(e) => updateZoneField(zone._id, 'shippingPrice', e.target.value)}
                      />
                    </td>
                    <td>
                      <Form.Check
                        type="switch"
                        checked={zone.active}
                        onChange={(e) => updateZoneField(zone._id, 'active', e.target.checked)}
                      />
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => saveZone(zone)}
                        disabled={saving[zone._id]}
                      >
                        {saving[zone._id] ? (
                          <Spinner animation="border" size="sm" />
                        ) : (
                          <>
                            <i className="bi bi-check-lg me-1"></i>
                            Save
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default AdminDeliveryPrices;

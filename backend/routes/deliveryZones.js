const express = require('express');
const router = express.Router();
const DeliveryZone = require('../models/DeliveryZone');
const adminAuth = require('../middleware/adminAuth');

// GET /api/delivery-zones - Public active delivery zones
router.get('/', async (req, res) => {
  try {
    const zones = await DeliveryZone.find({ active: true }).sort({ type: 1, name: 1 });

    res.status(200).json({
      success: true,
      zones
    });
  } catch (error) {
    console.error('Get delivery zones error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching delivery zones'
    });
  }
});

// GET /api/delivery-zones/admin/all - Admin list with inactive zones too
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const zones = await DeliveryZone.find({}).sort({ type: 1, name: 1 });

    res.status(200).json({
      success: true,
      zones
    });
  } catch (error) {
    console.error('Admin get delivery zones error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching delivery zones'
    });
  }
});

// PUT /api/delivery-zones/:id - Update delivery price/status
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { shippingPrice, active } = req.body;

    if (shippingPrice === undefined || Number(shippingPrice) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Shipping price must be zero or more'
      });
    }

    const zone = await DeliveryZone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({
        success: false,
        message: 'Delivery zone not found'
      });
    }

    zone.shippingPrice = Number(shippingPrice);
    zone.active = active !== undefined ? Boolean(active) : zone.active;
    zone.updatedAt = Date.now();
    await zone.save();

    res.status(200).json({
      success: true,
      message: 'Delivery price updated',
      zone
    });
  } catch (error) {
    console.error('Update delivery zone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating delivery zone'
    });
  }
});

module.exports = router;

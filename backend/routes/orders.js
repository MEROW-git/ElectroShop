const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const DeliveryZone = require('../models/DeliveryZone');
const Order = require('../models/Order');
const Product = require('../models/Product');
const adminAuth = require('../middleware/adminAuth');

// POST /api/orders - Checkout cart into an order
router.post('/', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'];
    const { deliveryZoneId, customerName, customerPhone, deliveryAddress } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Cart session is required'
      });
    }

    if (!deliveryZoneId) {
      return res.status(400).json({
        success: false,
        message: 'Please choose a delivery place'
      });
    }

    if (!customerName || !customerPhone || !deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your name, phone number, and delivery address'
      });
    }

    const cart = await Cart.findOne({ sessionId });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    const deliveryZone = await DeliveryZone.findOne({ _id: deliveryZoneId, active: true });
    if (!deliveryZone) {
      return res.status(404).json({
        success: false,
        message: 'Delivery place not found'
      });
    }

    for (const item of cart.items) {
      const product = await Product.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `${item.name} does not have enough stock`
        });
      }
    }

    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingPrice = deliveryZone.shippingPrice;
    const total = subtotal + shippingPrice;

    const order = await Order.create({
      sessionId,
      items: cart.items.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image
      })),
      deliveryZone: deliveryZone._id,
      deliveryName: deliveryZone.name,
      customerName,
      customerPhone,
      deliveryAddress,
      subtotal,
      shippingPrice,
      total
    });

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }

    cart.items = [];
    cart.updatedAt = Date.now();
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order completed successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
});

// GET /api/orders/report - Admin sales report summary
router.get('/report', adminAuth, async (req, res) => {
  try {
    const allOrders = await Order.find({ status: 'Completed' });
    const recentOrders = await Order.find({ status: 'Completed' }).sort({ createdAt: -1 }).limit(10);

    const report = allOrders.reduce((summary, order) => {
      const itemsSold = order.items.reduce((sum, item) => sum + item.quantity, 0);

      return {
        totalSales: summary.totalSales + order.total,
        totalOrders: summary.totalOrders + 1,
        totalShipping: summary.totalShipping + order.shippingPrice,
        itemsSold: summary.itemsSold + itemsSold
      };
    }, {
      totalSales: 0,
      totalOrders: 0,
      totalShipping: 0,
      itemsSold: 0
    });

    res.status(200).json({
      success: true,
      report,
      recentOrders
    });
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while loading sales report'
    });
  }
});

// PUT /api/orders/:id/delivery-status - Admin update delivery progress
router.put('/:id/delivery-status', adminAuth, async (req, res) => {
  try {
    const { deliveryStatus } = req.body;
    const allowedStatuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

    if (!allowedStatuses.includes(deliveryStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery status'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { deliveryStatus } },
      { new: true, runValidators: false }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Delivery status updated',
      order
    });
  } catch (error) {
    console.error('Update delivery status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating delivery status'
    });
  }
});

module.exports = router;

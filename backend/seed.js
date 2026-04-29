require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const DeliveryZone = require('./models/DeliveryZone');
const cambodiaDeliveryZones = require('./data/cambodiaDeliveryZones');

// Sample product data
const sampleProducts = [
  {
    name: 'LED Bulb 9W Warm White',
    category: 'Lighting',
    price: 3.99,
    stock: 150,
    brand: 'Philips',
    description: 'Energy-efficient 9W LED bulb with warm white light. Lasts up to 15,000 hours. E27 base fitting.',
    image: 'https://images.unsplash.com/photo-1590225467883-a8a7b8fcad0e?w=400'
  },
  {
    name: 'LED Bulb 12W Cool Daylight',
    category: 'Lighting',
    price: 5.49,
    stock: 120,
    brand: 'Philips',
    description: 'Bright 12W LED bulb with cool daylight color temperature. Perfect for workspaces and kitchens.',
    image: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=400'
  },
  {
    name: 'Smart WiFi Light Switch',
    category: 'Switches',
    price: 24.99,
    stock: 45,
    brand: 'TP-Link',
    description: 'Control your lights from anywhere with this smart WiFi switch. Compatible with Alexa and Google Home.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Single Gang Light Switch',
    category: 'Switches',
    price: 4.99,
    stock: 200,
    brand: 'Legrand',
    description: 'Classic single gang light switch with smooth operation. White plastic finish.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Double Gang Light Switch',
    category: 'Switches',
    price: 7.99,
    stock: 180,
    brand: 'Legrand',
    description: 'Double gang light switch for controlling two lights independently. White plastic finish.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: '3-Pin Plug 13A',
    category: 'Plugs',
    price: 2.49,
    stock: 300,
    brand: 'MK',
    description: 'Standard 13A 3-pin plug with fuse. Durable construction for home appliances.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'USB Wall Charger 2.4A',
    category: 'Plugs',
    price: 12.99,
    stock: 80,
    brand: 'Anker',
    description: 'Dual USB wall charger with 2.4A output per port. Fast charging for smartphones and tablets.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Double Power Socket',
    category: 'Sockets',
    price: 8.99,
    stock: 150,
    brand: 'MK',
    description: 'Standard double power socket with safety shutters. White plastic finish.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Extension Cord 3m 4-Socket',
    category: 'Sockets',
    price: 19.99,
    stock: 60,
    brand: 'Belkin',
    description: '3-meter extension cord with 4 sockets and surge protection. Individual switches for each socket.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Extension Cord 5m 6-Socket',
    category: 'Sockets',
    price: 29.99,
    stock: 40,
    brand: 'Belkin',
    description: 'Heavy-duty 5-meter extension cord with 6 sockets. Built-in surge protector and overload protection.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Copper Wire 1.5mm² (100m)',
    category: 'Wires',
    price: 45.99,
    stock: 25,
    brand: 'Prysmian',
    description: 'Single core copper wire 1.5mm², 100m roll. Suitable for lighting circuits. Red insulation.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Copper Wire 2.5mm² (100m)',
    category: 'Wires',
    price: 69.99,
    stock: 20,
    brand: 'Prysmian',
    description: 'Single core copper wire 2.5mm², 100m roll. Suitable for power circuits. Blue insulation.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'PVC Insulated Wire 1mm² (50m)',
    category: 'Wires',
    price: 18.99,
    stock: 35,
    brand: 'Prysmian',
    description: 'Flexible PVC insulated wire 1mm², 50m roll. Black insulation for general purpose wiring.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'MCB 16A Single Pole',
    category: 'Breakers',
    price: 12.99,
    stock: 50,
    brand: 'Schneider',
    description: '16A Miniature Circuit Breaker, single pole. Type B tripping characteristic for domestic use.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'MCB 32A Double Pole',
    category: 'Breakers',
    price: 24.99,
    stock: 30,
    brand: 'Schneider',
    description: '32A Miniature Circuit Breaker, double pole. Type C tripping characteristic for higher loads.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'RCD 30mA 40A',
    category: 'Breakers',
    price: 34.99,
    stock: 25,
    brand: 'Schneider',
    description: 'Residual Current Device 30mA sensitivity, 40A rating. Essential safety device for shock protection.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'LED Strip Light 5m RGB',
    category: 'Lighting',
    price: 22.99,
    stock: 40,
    brand: 'Philips',
    description: '5-meter RGB LED strip with remote control. 16 colors, dimmable, adhesive backing.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Cable Ties 200mm (100 pack)',
    category: 'Accessories',
    price: 4.99,
    stock: 100,
    brand: 'Generic',
    description: 'Nylon cable ties 200mm length, 100 pieces per pack. Black UV-resistant.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Junction Box IP55',
    category: 'Accessories',
    price: 6.99,
    stock: 75,
    brand: 'Legrand',
    description: 'Weatherproof junction box IP55 rated. Suitable for outdoor cable connections.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  },
  {
    name: 'Wire Connectors (50 pack)',
    category: 'Accessories',
    price: 8.99,
    stock: 60,
    brand: 'Wago',
    description: 'Push-in wire connectors for 2-5 wires. Reusable, no tools required.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'
  }
];

// Seed function
const seedDB = async () => {
  try {
    await connectDB();
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');
    
    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log(`Added ${sampleProducts.length} sample products`);

    await DeliveryZone.deleteMany({});
    await DeliveryZone.insertMany(cambodiaDeliveryZones);
    console.log(`Added ${cambodiaDeliveryZones.length} Cambodia delivery zones`);
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedDB();

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const DeliveryZone = require('./models/DeliveryZone');
const cambodiaDeliveryZones = require('./data/cambodiaDeliveryZones');

const seedDeliveryZones = async () => {
  try {
    await connectDB();

    for (const zone of cambodiaDeliveryZones) {
      await DeliveryZone.findOneAndUpdate(
        { name: zone.name },
        { ...zone, active: true, updatedAt: Date.now() },
        { upsert: true, new: true }
      );
    }

    console.log(`Seeded ${cambodiaDeliveryZones.length} Cambodia delivery zones`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding delivery zones:', error);
    process.exit(1);
  }
};

seedDeliveryZones();

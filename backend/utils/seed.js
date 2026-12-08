const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const defaultHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Anand Express Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Surat Logistics Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

/**
 * Seeds initial courier hubs idempotently without creating duplicates.
 * @returns {Promise<{ inserted: number, skipped: number, total: number }>}
 */
const seedHubs = async () => {
  let inserted = 0;
  let skipped = 0;

  for (const hubData of defaultHubs) {
    const existingHub = await Hub.findOne({
      name: hubData.name,
      pincode: hubData.pincode,
    });

    if (existingHub) {
      skipped += 1;
      continue;
    }

    await Hub.create(hubData);
    inserted += 1;
  }

  const total = await Hub.countDocuments();
  return { inserted, skipped, total };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedHubs();
      console.log(
        `Hub seed complete — inserted: ${summary.inserted}, skipped: ${summary.skipped}, total hubs: ${summary.total}`
      );
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error(`Seed failed: ${error.message}`);
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
      process.exit(1);
    }
  })();
}

module.exports = { seedHubs, defaultHubs };

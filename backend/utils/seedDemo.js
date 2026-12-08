const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { seedHubs } = require('./seed');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const calculateCharge = (weightKg, serviceType) =>
  Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));

const daysAgo = (days, hoursOffset = 0) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000 - hoursOffset * 60 * 60 * 1000);

const extraDemoHubs = [
  {
    name: 'Rajkot Cargo Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: true,
  },
];

const demoAccounts = [
  {
    name: 'SwiftParcel Demo Customer',
    email: 'demo@swiftparcel.com',
    password: 'Demo@123',
    phone: '9876543210',
    role: 'customer',
  },
  {
    name: 'SwiftParcel Demo Agent',
    email: 'agent@swiftparcel.com',
    password: 'Agent@123',
    phone: '9876500001',
    role: 'agent',
  },
  {
    name: 'Aarav Mehta (Demo)',
    email: 'aarav.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011101',
    role: 'customer',
  },
  {
    name: 'Priya Shah (Demo)',
    email: 'priya.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011102',
    role: 'customer',
  },
  {
    name: 'Rohan Desai (Demo)',
    email: 'rohan.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011103',
    role: 'customer',
  },
  {
    name: 'Kavya Joshi (Demo)',
    email: 'kavya.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011104',
    role: 'customer',
  },
  {
    name: 'Vikram Nair (Demo)',
    email: 'vikram.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011105',
    role: 'customer',
  },
  {
    name: 'Neha Kulkarni (Demo)',
    email: 'neha.demo@swiftparcel.com',
    password: 'DemoUser@123',
    phone: '9825011106',
    role: 'customer',
  },
];

// 24 realistic parcels: 10 for demo@swiftparcel.com + 14 across other 6 demo customers
const demoParcelSpecs = [
  // Main Demo Customer (10 parcels covering all 5 statuses)
  { trackingId: 'SP-DEMO-1001', email: 'demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'Mumbai', weightKg: 2.0, serviceType: 'express', status: 'booked', daysOld: 0 },
  { trackingId: 'SP-DEMO-1002', email: 'demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Pune', weightKg: 1.5, serviceType: 'standard', status: 'booked', daysOld: 1 },
  { trackingId: 'SP-DEMO-1003', email: 'demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Bengaluru', weightKg: 4.0, serviceType: 'express', status: 'booked', daysOld: 1 },
  { trackingId: 'SP-DEMO-1004', email: 'demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'New Delhi', weightKg: 3.5, serviceType: 'express', status: 'in-transit', daysOld: 2 },
  { trackingId: 'SP-DEMO-1005', email: 'demo@swiftparcel.com', hubName: 'Rajkot Cargo Hub', destinationCity: 'Jaipur', weightKg: 5.0, serviceType: 'standard', status: 'in-transit', daysOld: 3 },
  { trackingId: 'SP-DEMO-1006', email: 'demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Hyderabad', weightKg: 2.5, serviceType: 'express', status: 'out-for-delivery', daysOld: 4 },
  { trackingId: 'SP-DEMO-1007', email: 'demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Indore', weightKg: 6.0, serviceType: 'standard', status: 'out-for-delivery', daysOld: 4 },
  { trackingId: 'SP-DEMO-1008', email: 'demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'Chennai', weightKg: 1.0, serviceType: 'standard', status: 'delivered', daysOld: 6 },
  { trackingId: 'SP-DEMO-1009', email: 'demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Kolkata', weightKg: 8.5, serviceType: 'express', status: 'delivered', daysOld: 8 },
  { trackingId: 'SP-DEMO-1010', email: 'demo@swiftparcel.com', hubName: 'Rajkot Cargo Hub', destinationCity: 'Nagpur', weightKg: 2.0, serviceType: 'standard', status: 'cancelled', daysOld: 5 },

  // Additional Demo Customers (14 parcels)
  { trackingId: 'SP-DEMO-1011', email: 'aarav.demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'Mumbai', weightKg: 3.0, serviceType: 'express', status: 'booked', daysOld: 1 },
  { trackingId: 'SP-DEMO-1012', email: 'aarav.demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Nashik', weightKg: 4.5, serviceType: 'standard', status: 'delivered', daysOld: 7 },
  { trackingId: 'SP-DEMO-1013', email: 'aarav.demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Udaipur', weightKg: 1.2, serviceType: 'standard', status: 'in-transit', daysOld: 2 },

  { trackingId: 'SP-DEMO-1014', email: 'priya.demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Bengaluru', weightKg: 2.2, serviceType: 'express', status: 'out-for-delivery', daysOld: 3 },
  { trackingId: 'SP-DEMO-1015', email: 'priya.demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'Pune', weightKg: 7.0, serviceType: 'standard', status: 'delivered', daysOld: 9 },

  { trackingId: 'SP-DEMO-1016', email: 'rohan.demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Thane', weightKg: 1.8, serviceType: 'standard', status: 'booked', daysOld: 0 },
  { trackingId: 'SP-DEMO-1017', email: 'rohan.demo@swiftparcel.com', hubName: 'Rajkot Cargo Hub', destinationCity: 'Bhopal', weightKg: 10.0, serviceType: 'express', status: 'in-transit', daysOld: 3 },
  { trackingId: 'SP-DEMO-1018', email: 'rohan.demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'Lucknow', weightKg: 3.0, serviceType: 'standard', status: 'cancelled', daysOld: 6 },

  { trackingId: 'SP-DEMO-1019', email: 'kavya.demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Kochi', weightKg: 5.5, serviceType: 'express', status: 'delivered', daysOld: 10 },
  { trackingId: 'SP-DEMO-1020', email: 'kavya.demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Goa', weightKg: 2.5, serviceType: 'standard', status: 'out-for-delivery', daysOld: 2 },

  { trackingId: 'SP-DEMO-1021', email: 'vikram.demo@swiftparcel.com', hubName: 'Rajkot Cargo Hub', destinationCity: 'Chandigarh', weightKg: 12.0, serviceType: 'standard', status: 'in-transit', daysOld: 4 },
  { trackingId: 'SP-DEMO-1022', email: 'vikram.demo@swiftparcel.com', hubName: 'Ahmedabad Central Hub', destinationCity: 'New Delhi', weightKg: 1.5, serviceType: 'express', status: 'booked', daysOld: 1 },

  { trackingId: 'SP-DEMO-1023', email: 'neha.demo@swiftparcel.com', hubName: 'Surat Logistics Hub', destinationCity: 'Hyderabad', weightKg: 6.5, serviceType: 'express', status: 'delivered', daysOld: 7 },
  { trackingId: 'SP-DEMO-1024', email: 'neha.demo@swiftparcel.com', hubName: 'Anand Express Hub', destinationCity: 'Coimbatore', weightKg: 3.2, serviceType: 'standard', status: 'cancelled', daysOld: 5 },
];

/**
 * Seeds demo hubs, demo customers/agent, and realistic parcels idempotently.
 * Never deletes or overwrites existing records.
 */
const seedDemoData = async () => {
  const baseHubSummary = await seedHubs();
  let extraHubsInserted = 0;
  let extraHubsSkipped = 0;

  for (const hubData of extraDemoHubs) {
    const existing = await Hub.findOne({ name: hubData.name, pincode: hubData.pincode });
    if (existing) {
      extraHubsSkipped += 1;
      continue;
    }
    await Hub.create(hubData);
    extraHubsInserted += 1;
  }

  let usersInserted = 0;
  let usersSkipped = 0;
  const userMap = new Map();

  for (const account of demoAccounts) {
    const normalizedEmail = account.email.toLowerCase();
    let user = await Customer.findOne({ email: normalizedEmail });
    if (user) {
      usersSkipped += 1;
    } else {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      user = await Customer.create({
        name: account.name,
        email: normalizedEmail,
        password: hashedPassword,
        phone: account.phone,
        role: account.role,
      });
      usersInserted += 1;
    }
    userMap.set(normalizedEmail, user);
  }

  const allHubs = await Hub.find();
  const hubMap = new Map(allHubs.map((h) => [h.name, h]));

  let parcelsInserted = 0;
  let parcelsSkipped = 0;

  for (let i = 0; i < demoParcelSpecs.length; i += 1) {
    const spec = demoParcelSpecs[i];
    const existingParcel = await Parcel.findOne({ trackingId: spec.trackingId });
    if (existingParcel) {
      parcelsSkipped += 1;
      continue;
    }

    const customer = userMap.get(spec.email);
    const hub = hubMap.get(spec.hubName);
    if (!customer || !hub) {
      throw new Error(`Missing customer (${spec.email}) or hub (${spec.hubName}) for ${spec.trackingId}`);
    }

    const createdAt = daysAgo(spec.daysOld, i % 6);
    const charge = calculateCharge(spec.weightKg, spec.serviceType);

    await Parcel.create({
      trackingId: spec.trackingId,
      customerId: customer._id,
      originHubId: hub._id,
      destinationCity: spec.destinationCity,
      weightKg: spec.weightKg,
      serviceType: spec.serviceType,
      charge,
      status: spec.status,
      createdAt,
      updatedAt: createdAt,
    });
    parcelsInserted += 1;
  }

  const totalHubs = await Hub.countDocuments();
  const totalCustomers = await Customer.countDocuments({ role: 'customer' });
  const totalAgents = await Customer.countDocuments({ role: 'agent' });
  const totalParcels = await Parcel.countDocuments();

  return {
    hubsInserted: baseHubSummary.inserted + extraHubsInserted,
    hubsSkipped: baseHubSummary.skipped + extraHubsSkipped,
    usersInserted,
    usersSkipped,
    parcelsInserted,
    parcelsSkipped,
    totals: { totalHubs, totalCustomers, totalAgents, totalParcels },
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedDemoData();
      console.log('Demo seed complete:');
      console.log(`  Hubs     -> inserted: ${summary.hubsInserted}, skipped: ${summary.hubsSkipped}, total in DB: ${summary.totals.totalHubs}`);
      console.log(`  Accounts -> inserted: ${summary.usersInserted}, skipped: ${summary.usersSkipped}, customers: ${summary.totals.totalCustomers}, agents: ${summary.totals.totalAgents}`);
      console.log(`  Parcels  -> inserted: ${summary.parcelsInserted}, skipped: ${summary.parcelsSkipped}, total in DB: ${summary.totals.totalParcels}`);
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error(`Demo seed failed: ${error.message}`);
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
      process.exit(1);
    }
  })();
}

module.exports = { seedDemoData, demoAccounts, demoParcelSpecs };

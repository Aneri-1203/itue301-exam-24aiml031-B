const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Creates or updates an agent user safely without hardcoding credentials.
 * Reads credentials from CLI arguments (<email> <password> [name]) or
 * AGENT_EMAIL / AGENT_PASSWORD / AGENT_NAME environment variables.
 */
const seedAgent = async ({ name, email, password, phone }) => {
  if (!email || !password) {
    throw new Error(
      'Agent email and password are required. Pass via CLI: node utils/seedAgent.js <email> <password> [name] or set AGENT_EMAIL and AGENT_PASSWORD.'
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await Customer.findOne({ email: normalizedEmail });

  if (existing) {
    if (existing.role !== 'agent') {
      existing.role = 'agent';
      await existing.save();
    }
    return { created: false, agent: existing };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const agent = await Customer.create({
    name: (name || 'SwiftParcel Agent').trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone: phone ? phone.trim() : undefined,
    role: 'agent',
  });

  return { created: true, agent };
};

if (require.main === module) {
  (async () => {
    try {
      const [, , cliEmail, cliPassword, cliName] = process.argv;
      const email = cliEmail || process.env.AGENT_EMAIL;
      const password = cliPassword || process.env.AGENT_PASSWORD;
      const name = cliName || process.env.AGENT_NAME || 'SwiftParcel Agent';

      await connectDB();
      const result = await seedAgent({ name, email, password });
      console.log(
        result.created
          ? `Agent created: ${result.agent.email} (role: ${result.agent.role})`
          : `Agent already exists: ${result.agent.email} (role: ${result.agent.role})`
      );
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error(`Agent seed failed: ${error.message}`);
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
      process.exit(1);
    }
  })();
}

module.exports = { seedAgent };

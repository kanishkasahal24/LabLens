const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const User = require('../models/User');
const DoctorProfile = require('../models/DoctorProfile');

const verifyDoctor = async () => {
  const identifier = process.argv[2];
  if (!identifier) {
    console.error('Usage: node scripts/verifyDoctor.js <doctor-email-or-code>');
    process.exit(1);
  }

  try {
    await connectDB();

    const user = await User.findOne({
      role: 'doctor',
      $or: [
        { email: identifier.toLowerCase().trim() },
        { doctorCode: identifier.toUpperCase().trim() }
      ]
    });

    if (!user) {
      console.error(`No doctor found matching: ${identifier}`);
      process.exit(1);
    }

    const profile = await DoctorProfile.findOneAndUpdate(
      { user: user._id },
      { verificationStatus: 'verified' },
      { new: true }
    );

    if (!profile) {
      console.error(`Doctor profile not found for ${user.email}.`);
      process.exit(1);
    }

    console.log(`Doctor verified: ${user.name} (${user.email}, code: ${user.doctorCode})`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to verify doctor:', err.message);
    process.exit(1);
  }
};

verifyDoctor();

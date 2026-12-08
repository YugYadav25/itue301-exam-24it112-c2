require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

const doctorsData = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Sharma',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Nair',
    specialization: 'Neurology',
    consultationFee: 1000,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Doctor.deleteMany({});
    const createdDoctors = await Doctor.insertMany(doctorsData);
    console.log(`Seeded ${createdDoctors.length} doctors.`);

    const doctorPassword = await bcrypt.hash('Doctor@123', 10);
    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: doctorPassword,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );
    console.log('Seeded doctor user: doctor@medislot.com / Doctor@123');

    const patientPassword = await bcrypt.hash('Patient@123', 10);
    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Yug Yadav',
        email: 'patient@medislot.com',
        password: patientPassword,
        phone: '9123456789',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );
    console.log('Seeded sample patient user: patient@medislot.com / Patient@123');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();

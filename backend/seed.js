require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const { normalizeDateUTC } = require('./utils/constants');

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
    const patient = await User.findOneAndUpdate(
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

    await Appointment.deleteMany({});
    await Appointment.syncIndexes();
    const today = normalizeDateUTC(new Date());
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
    const dayAfter = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000);

    const sampleAppointments = [
      {
        appointmentNo: 'MS1700000001001',
        patientId: patient._id,
        doctorId: createdDoctors[0]._id, // Dr. Aarav Mehta (800)
        date: tomorrow,
        timeSlot: '09:00',
        visitType: 'in-person',
        fee: 800,
        status: 'booked',
      },
      {
        appointmentNo: 'MS1700000001002',
        patientId: patient._id,
        doctorId: createdDoctors[1]._id, // Dr. Priya Sharma (500 -> 400 video)
        date: tomorrow,
        timeSlot: '10:30',
        visitType: 'video',
        fee: 400,
        status: 'booked',
      },
      {
        appointmentNo: 'MS1700000001003',
        patientId: patient._id,
        doctorId: createdDoctors[2]._id, // Dr. Rohan Patel (600)
        date: today,
        timeSlot: '11:00',
        visitType: 'in-person',
        fee: 600,
        status: 'checked-in',
      },
      {
        appointmentNo: 'MS1700000001004',
        patientId: patient._id,
        doctorId: createdDoctors[1]._id, // Dr. Priya Sharma (500 -> 400 video)
        date: dayAfter,
        timeSlot: '11:30',
        visitType: 'video',
        fee: 400,
        status: 'completed',
      },
      {
        appointmentNo: 'MS1700000001005',
        patientId: patient._id,
        doctorId: createdDoctors[0]._id, // Dr. Aarav Mehta (800)
        date: dayAfter,
        timeSlot: '12:00',
        visitType: 'in-person',
        fee: 800,
        status: 'cancelled',
      },
    ];

    const createdAppointments = await Appointment.insertMany(sampleAppointments);
    console.log(`Seeded ${createdAppointments.length} sample appointments.`);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();

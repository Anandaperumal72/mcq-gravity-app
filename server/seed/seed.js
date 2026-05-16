const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Question = require('../models/Question');
const connectDB = require('../config/db');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Question.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create admin
    const admin = new User({
      name: 'Admin',
      email: 'admin@mcq.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();
    console.log('👤 Admin created: admin@mcq.com / admin123');

    // Create sample users
    const users = [
      { name: 'John Doe', email: 'john@example.com', password: 'password123', role: 'user' },
      { name: 'Jane Smith', email: 'jane@example.com', password: 'password123', role: 'user' },
      { name: 'Alex Wilson', email: 'alex@example.com', password: 'password123', role: 'user' }
    ];

    for (const userData of users) {
      const user = new User(userData);
      await user.save();
    }
    console.log('👥 Sample users created');

    // Create sample questions
    const questions = [
      // Science
      {
        category: 'Science', difficulty: 'easy',
        question: 'What is the chemical symbol for water?',
        options: ['H2O', 'CO2', 'NaCl', 'O2'], correctIndex: 0, createdBy: admin._id
      },
      {
        category: 'Science', difficulty: 'easy',
        question: 'What planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correctIndex: 1, createdBy: admin._id
      },
      {
        category: 'Science', difficulty: 'medium',
        question: 'What is the speed of light approximately?',
        options: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10¹⁰ m/s', '3 × 10⁴ m/s'], correctIndex: 0, createdBy: admin._id
      },
      {
        category: 'Science', difficulty: 'medium',
        question: 'What is the powerhouse of the cell?',
        options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi Body'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'Science', difficulty: 'hard',
        question: 'What is the atomic number of Gold?',
        options: ['47', '79', '82', '29'], correctIndex: 1, createdBy: admin._id
      },
      // Mathematics
      {
        category: 'Mathematics', difficulty: 'easy',
        question: 'What is the value of Pi (π) to two decimal places?',
        options: ['3.14', '3.16', '3.12', '3.18'], correctIndex: 0, createdBy: admin._id
      },
      {
        category: 'Mathematics', difficulty: 'easy',
        question: 'What is the square root of 144?',
        options: ['10', '11', '12', '14'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'Mathematics', difficulty: 'medium',
        question: 'What is the derivative of x²?',
        options: ['x', '2x', '2x²', 'x/2'], correctIndex: 1, createdBy: admin._id
      },
      {
        category: 'Mathematics', difficulty: 'medium',
        question: 'What is the value of log₁₀(1000)?',
        options: ['2', '3', '4', '10'], correctIndex: 1, createdBy: admin._id
      },
      {
        category: 'Mathematics', difficulty: 'hard',
        question: 'What is the integral of 1/x?',
        options: ['x²', 'ln|x| + C', '1/x² + C', 'e^x + C'], correctIndex: 1, createdBy: admin._id
      },
      // General Knowledge
      {
        category: 'General Knowledge', difficulty: 'easy',
        question: 'What is the capital of France?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'General Knowledge', difficulty: 'easy',
        question: 'Which ocean is the largest?',
        options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correctIndex: 3, createdBy: admin._id
      },
      {
        category: 'General Knowledge', difficulty: 'medium',
        question: 'Who painted the Mona Lisa?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Donatello'], correctIndex: 1, createdBy: admin._id
      },
      {
        category: 'General Knowledge', difficulty: 'medium',
        question: 'What year did World War II end?',
        options: ['1943', '1944', '1945', '1946'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'General Knowledge', difficulty: 'hard',
        question: 'What is the smallest country in the world by area?',
        options: ['Monaco', 'Vatican City', 'San Marino', 'Liechtenstein'], correctIndex: 1, createdBy: admin._id
      },
      // Technology
      {
        category: 'Technology', difficulty: 'easy',
        question: 'What does HTML stand for?',
        options: ['HyperText Markup Language', 'High Tech Modern Language', 'Home Tool Markup Language', 'Hyper Transfer Markup Language'], correctIndex: 0, createdBy: admin._id
      },
      {
        category: 'Technology', difficulty: 'medium',
        question: 'Who is the founder of Microsoft?',
        options: ['Steve Jobs', 'Mark Zuckerberg', 'Bill Gates', 'Jeff Bezos'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'Technology', difficulty: 'medium',
        question: 'What does CPU stand for?',
        options: ['Central Process Unit', 'Central Processing Unit', 'Computer Personal Unit', 'Central Processor Utility'], correctIndex: 1, createdBy: admin._id
      },
      {
        category: 'Technology', difficulty: 'hard',
        question: 'In what year was the first iPhone released?',
        options: ['2005', '2006', '2007', '2008'], correctIndex: 2, createdBy: admin._id
      },
      {
        category: 'Technology', difficulty: 'hard',
        question: 'What programming language was created by Brendan Eich in 1995?',
        options: ['Python', 'Java', 'JavaScript', 'C++'], correctIndex: 2, createdBy: admin._id
      }
    ];

    await Question.insertMany(questions);
    console.log(`📝 ${questions.length} sample questions created`);

    console.log('\n✅ Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin Login: admin@mcq.com / admin123');
    console.log('User Login:  john@example.com / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();

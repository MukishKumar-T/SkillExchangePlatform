import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Skill from './models/Skill.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to DB');
    
    // Find or create a user
    let user = await User.findOne({ email: 'test@example.com' });
    if (!user) {
      user = await User.create({ name: 'Test', email: 'test@example.com', password: 'password123' });
    }

    // Creating some skills
    let skill1 = await Skill.findOne({ name: 'React' });
    if (!skill1) skill1 = await Skill.create({ name: 'React', category: 'Dev' });
    let skill2 = await Skill.findOne({ name: 'Node' });
    if (!skill2) skill2 = await Skill.create({ name: 'Node', category: 'Dev' });

    console.log('Original skills:', user.skillsOffered);

    user.skillsOffered = [skill1._id, skill2._id];
    user.skillsWanted = [skill2._id];
    
    await user.save();
    
    const updatedUser = await User.findById(user._id);
    console.log('Updated skillsOffered:', updatedUser.skillsOffered);
    console.log('Updated skillsWanted:', updatedUser.skillsWanted);

    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

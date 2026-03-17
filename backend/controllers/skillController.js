import asyncHandler from 'express-async-handler';
import Skill from '../models/Skill.js';

// @desc    Get all skills
// @route   GET /api/skills
// @access  Public
const getSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({});
  res.json(skills);
});

// @desc    Create a skill
// @route   POST /api/skills
// @access  Private
const createSkill = asyncHandler(async (req, res) => {
  const { name, category } = req.body;

  const skillExists = await Skill.findOne({ name });

  if (skillExists) {
    res.status(400);
    throw new Error('Skill already exists');
  }

  const skill = await Skill.create({
    name,
    category,
    createdBy: req.user._id,
  });

  if (skill) {
    res.status(201).json(skill);
  } else {
    res.status(400);
    throw new Error('Invalid skill data');
  }
});

export { getSkills, createSkill };

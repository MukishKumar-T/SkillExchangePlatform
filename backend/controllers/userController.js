import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('skillsOffered skillsWanted');

  if (user) {
    res.json(user);
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  console.log('Update Profile Request Body:', req.body);

  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.profileImage !== undefined) user.profileImage = req.body.profileImage;
    if (req.body.skillsOffered !== undefined) {
      console.log('Updating skillsOffered:', req.body.skillsOffered);
      user.skillsOffered = req.body.skillsOffered;
    }
    if (req.body.skillsWanted !== undefined) {
      console.log('Updating skillsWanted:', req.body.skillsWanted);
      user.skillsWanted = req.body.skillsWanted;
    }
    if (req.body.availability !== undefined) user.availability = req.body.availability;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();
    console.log('User saved successfully');

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get user matches based on skills logic
// @route   GET /api/users/match
// @access  Private
const getUserMatches = asyncHandler(async (req, res) => {
  const currentUser = await User.findById(req.user._id);
  
  if (!currentUser) {
    res.status(404);
    throw new Error('User not found');
  }

  const currentUserWanted = currentUser.skillsWanted.map(skill => skill.toString());
  const currentUserOffered = currentUser.skillsOffered.map(skill => skill.toString());
  
  if (currentUserWanted.length === 0 && currentUserOffered.length === 0) {
     return res.json([]);
  }

  // Find users who have what currentUser wants, OR want what currentUser has.
  // We exclude the current user.
  const potentialMatches = await User.find({
    _id: { $ne: currentUser._id },
    $or: [
      { skillsOffered: { $in: currentUserWanted } },
      { skillsWanted: { $in: currentUserOffered } }
    ]
  }).populate('skillsOffered skillsWanted');

  // Scoring algorithm
  const matchesWithScores = potentialMatches.map(user => {
    let score = 0;
    let mutualMatches = 0;

    const userOffered = user.skillsOffered.map(s => s._id.toString());
    const userWanted = user.skillsWanted.map(s => s._id.toString());

    // Intersection A wants B has
    const intersectionA_wants_B_has = currentUserWanted.filter(x => userOffered.includes(x));
    // Intersection B wants A has
    const intersectionB_wants_A_has = currentUserOffered.filter(x => userWanted.includes(x));
    
    mutualMatches = intersectionA_wants_B_has.length + intersectionB_wants_A_has.length;
    
    // Weight 1: Mutual match count (approx 10 points each)
    score += mutualMatches * 10;
    
    // Weight 2: High rating priority
    score += (user.rating / 5) * 20;

    return {
      user: {
        _id: user._id,
        name: user.name,
        bio: user.bio,
        rating: user.rating,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
      },
      matchScore: Math.min(Math.round(score), 100),
      mutualMatches
    };
  });

  // Sort descending by matchScore
  matchesWithScores.sort((a, b) => b.matchScore - a.matchScore);

  res.json(matchesWithScores);
});

export { getUserProfile, updateUserProfile, getUserMatches };

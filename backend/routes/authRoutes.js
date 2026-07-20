import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Review } from '../models/Review.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'jwtsecretkey', {
    expiresIn: '30d'
  });
};

// Helper to sync user rating live from all project reviews received
const syncUserRating = async (userId) => {
  try {
    const userReviews = await Review.find({ revieweeId: userId });
    if (userReviews && userReviews.length > 0) {
      const totalRatingSum = userReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = Number((totalRatingSum / userReviews.length).toFixed(1));
      await User.findByIdAndUpdate(userId, { rating: avgRating, reviews: userReviews.length });
    }
  } catch (err) {
    console.error('Failed to sync rating for user:', userId, err.message);
  }
};

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password, role, companyName, title, location, bio, skills } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      companyName,
      title,
      location,
      bio,
      skills
    });

    if (user) {
      return res.status(201).json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyName: user.companyName,
          title: user.title,
          location: user.location,
          avatar: user.avatar,
          rating: user.rating,
          reviews: user.reviews,
          memberSince: user.memberSince,
          skills: user.skills,
          bio: user.bio
        }
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
      return res.json({
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyName: user.companyName,
          title: user.title,
          location: user.location,
          avatar: user.avatar,
          rating: user.rating,
          reviews: user.reviews,
          memberSince: user.memberSince,
          skills: user.skills,
          bio: user.bio,
          jobsPosted: user.jobsPosted,
          totalSpent: user.totalSpent
        }
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get User Profile (Protected)
router.get('/me', protect, async (req, res) => {
  await syncUserRating(req.user._id);
  const user = await User.findById(req.user._id);
  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    companyName: user.companyName,
    title: user.title,
    location: user.location,
    avatar: user.avatar,
    rating: user.rating,
    reviews: user.reviews,
    memberSince: user.memberSince,
    skills: user.skills,
    bio: user.bio,
    jobsPosted: user.jobsPosted,
    totalSpent: user.totalSpent
  });
});

// Update User Profile (Protected)
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update allowed fields based on role
    user.name = req.body.name || user.name;
    user.location = req.body.location || user.location;
    user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
    user.avatar = req.body.avatar || user.avatar;

    if (user.role === 'freelancer') {
      user.title = req.body.title || user.title;
      user.skills = Array.isArray(req.body.skills) ? req.body.skills : user.skills;
    } else {
      user.companyName = req.body.companyName || user.companyName;
    }

    const updatedUser = await user.save();
    return res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      companyName: updatedUser.companyName,
      title: updatedUser.title,
      location: updatedUser.location,
      avatar: updatedUser.avatar,
      rating: updatedUser.rating,
      reviews: updatedUser.reviews,
      memberSince: updatedUser.memberSince,
      skills: updatedUser.skills,
      bio: updatedUser.bio,
      jobsPosted: updatedUser.jobsPosted,
      totalSpent: updatedUser.totalSpent
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Change Password (Protected - for all roles)
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.json({ message: 'Password updated successfully!' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET user profile by ID (Protected)
router.get('/users/:id', protect, async (req, res) => {
  try {
    await syncUserRating(req.params.id);
    const user = await User.findById(req.params.id);
    if (user) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        memberSince: user.memberSince,
        skills: user.skills,
        bio: user.bio,
        jobsPosted: user.jobsPosted,
        totalSpent: user.totalSpent
      });
    } else {
      return res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET all users (Admin only)
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE user (Admin only)
router.delete('/users/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await User.findByIdAndDelete(req.params.id);
    return res.json({ message: 'User removed successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET AI freelancer recommendations for client
router.get('/users/recommendations/freelancers', protect, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Only clients can retrieve freelancer recommendations' });
    }

    // Get all projects posted by this client
    const clientProjects = await Project.find({ clientId: req.user._id });
    
    // Aggregate unique tags from all client projects
    const clientProjectTags = [];
    clientProjects.forEach(proj => {
      if (proj.tags) {
        proj.tags.forEach(tag => {
          if (!clientProjectTags.includes(tag.toLowerCase())) {
            clientProjectTags.push(tag.toLowerCase());
          }
        });
      }
    });

    const freelancers = await User.find({ role: 'freelancer' }).select('-password');

    const scoredFreelancers = freelancers.map(freelancer => {
      let overlapCount = 0;
      if (freelancer.skills && clientProjectTags.length > 0) {
        overlapCount = freelancer.skills.filter(skill => 
          clientProjectTags.includes(skill.toLowerCase())
        ).length;
      }

      let score = 65; // base score
      let matchReason = `Matches general project demands.`;

      if (overlapCount > 0) {
        const pct = Math.round((overlapCount / clientProjectTags.length) * 30);
        score = 65 + pct;
        const matchedSkills = freelancer.skills.filter(skill => 
          clientProjectTags.includes(skill.toLowerCase())
        );
        matchReason = `Match: skilled in ${matchedSkills.slice(0, 3).join(', ')} which align with your posted projects.`;
      } else if (freelancer.title) {
        matchReason = `Match: matches typical talent needs for your industry.`;
      }

      // Add small deterministic offset
      const seed = parseInt(freelancer._id.toString().substring(18), 16) || 0;
      score += (seed % 5);
      if (score > 99) score = 99;

      return {
        ...freelancer.toObject(),
        aiMatchScore: score,
        aiMatchReason: matchReason
      };
    });

    // Sort by AI score descending
    scoredFreelancers.sort((a, b) => b.aiMatchScore - a.aiMatchScore);

    return res.json(scoredFreelancers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

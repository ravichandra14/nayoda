import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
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
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return;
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
  const cleanEmail = (email || '').trim().toLowerCase();

  try {
    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: cleanEmail,
      password: hashedPassword,
      role,
      companyName,
      title,
      location,
      bio,
      skills: Array.isArray(skills) ? skills : []
    });

    if (user) {
      return res.status(201).json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        hourlyRate: user.hourlyRate,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        token: generateToken(user._id)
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
  const cleanEmail = (email || '').trim().toLowerCase();

  try {
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${cleanEmail.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}$`, 'i') } 
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        hourlyRate: user.hourlyRate,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        skills: user.skills,
        bio: user.bio,
        portfolio: user.portfolio,
        token: generateToken(user._id)
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Google Authentication (1-Step or 2-Step Role Selection)
router.post('/google', async (req, res) => {
  const { email, name, avatar, uid, googleId, role } = req.body;
  const cleanEmail = (email || '').trim().toLowerCase();

  try {
    if (!cleanEmail) {
      return res.status(400).json({ message: 'Google account email is required' });
    }

    // Find existing user by email, firebaseUid, or googleId
    let user = await User.findOne({
      $or: [
        { email: cleanEmail },
        ...(uid ? [{ firebaseUid: uid }] : []),
        ...(googleId ? [{ googleId }] : [])
      ]
    });

    if (user) {
      // Update missing Google/Firebase IDs
      let updated = false;
      if (uid && !user.firebaseUid) { user.firebaseUid = uid; updated = true; }
      if ((googleId || uid) && !user.googleId) { user.googleId = googleId || uid; updated = true; }
      if (avatar && (!user.avatar || user.avatar.includes('unsplash'))) { user.avatar = avatar; updated = true; }
      if (updated) await user.save();

      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        hourlyRate: user.hourlyRate,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        skills: user.skills,
        bio: user.bio,
        portfolio: user.portfolio,
        token: generateToken(user._id)
      });
    }

    // If User does NOT exist and no role specified -> Signal frontend for Step 2 Role Selection
    if (!role) {
      return res.json({
        isNewUser: true,
        email: cleanEmail,
        name: name || 'Google User',
        avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        uid: uid || '',
        googleId: googleId || uid || ''
      });
    }

    // Create new user with selected role (Step 2 completion)
    const validRole = ['client', 'freelancer'].includes(role) ? role : 'freelancer';
    const lastName = name ? name.split(' ').slice(-1)[0] : '';
    
    user = await User.create({
      name: name || 'Google User',
      email: cleanEmail,
      role: validRole,
      firebaseUid: uid,
      googleId: googleId || uid,
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      companyName: validRole === 'client' ? `${lastName || 'Client'} Consulting` : undefined,
      title: validRole === 'freelancer' ? 'Independent Professional' : undefined
    });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyName: user.companyName,
      title: user.title,
      hourlyRate: user.hourlyRate,
      location: user.location,
      avatar: user.avatar,
      rating: user.rating,
      reviews: user.reviews,
      skills: user.skills,
      bio: user.bio,
      portfolio: user.portfolio,
      token: generateToken(user._id)
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET current user profile (/me alias for AuthContext getMe)
router.get('/me', protect, async (req, res) => {
  try {
    await syncUserRating(req.user._id);
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        hourlyRate: user.hourlyRate,
        totalEarned: user.totalEarned,
        jobsCompleted: user.jobsCompleted,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        memberSince: user.memberSince,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
        resumeName: user.resumeName,
        portfolio: user.portfolio,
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

// GET current user profile (Protected)
router.get('/profile', protect, async (req, res) => {
  try {
    await syncUserRating(req.user._id);
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      return res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.companyName,
        title: user.title,
        hourlyRate: user.hourlyRate,
        totalEarned: user.totalEarned,
        jobsCompleted: user.jobsCompleted,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        memberSince: user.memberSince,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
        resumeName: user.resumeName,
        portfolio: user.portfolio,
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

// PUT update profile (Protected)
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.location = req.body.location || user.location;
    user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
    user.avatar = req.body.avatar || user.avatar;

    if (user.role === 'freelancer') {
      user.title = req.body.title || user.title;
      user.hourlyRate = req.body.hourlyRate || user.hourlyRate;
      user.totalEarned = req.body.totalEarned || user.totalEarned;
      user.jobsCompleted = req.body.jobsCompleted !== undefined ? req.body.jobsCompleted : user.jobsCompleted;
      user.skills = Array.isArray(req.body.skills) ? req.body.skills : user.skills;
      user.resume = req.body.resume !== undefined ? req.body.resume : user.resume;
      user.resumeName = req.body.resumeName !== undefined ? req.body.resumeName : user.resumeName;
      user.portfolio = Array.isArray(req.body.portfolio) ? req.body.portfolio : user.portfolio;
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
      hourlyRate: updatedUser.hourlyRate,
      totalEarned: updatedUser.totalEarned,
      jobsCompleted: updatedUser.jobsCompleted,
      location: updatedUser.location,
      avatar: updatedUser.avatar,
      rating: updatedUser.rating,
      reviews: updatedUser.reviews,
      memberSince: updatedUser.memberSince,
      skills: updatedUser.skills,
      bio: updatedUser.bio,
      resume: updatedUser.resume,
      resumeName: updatedUser.resumeName,
      portfolio: updatedUser.portfolio,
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

// GET all freelancers (Protected - for Client search & discovery)
router.get('/freelancers', protect, async (req, res) => {
  try {
    const { category, minRating, search } = req.query;
    const query = { role: 'freelancer' };

    if (minRating && parseFloat(minRating) > 0) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    let freelancers = await User.find(query).select('-password').sort({ rating: -1, createdAt: -1 });

    if (category && category !== 'All Categories') {
      const catLower = category.toLowerCase();
      freelancers = freelancers.filter(f => 
        (f.title && f.title.toLowerCase().includes(catLower)) ||
        (f.skills && f.skills.some(s => s.toLowerCase().includes(catLower)))
      );
    }

    if (search) {
      const q = search.toLowerCase();
      freelancers = freelancers.filter(f => 
        (f.name && f.name.toLowerCase().includes(q)) ||
        (f.title && f.title.toLowerCase().includes(q)) ||
        (f.skills && f.skills.some(s => s.toLowerCase().includes(q))) ||
        (f.location && f.location.toLowerCase().includes(q))
      );
    }

    return res.json(freelancers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET AI freelancer recommendations for client (MUST BE BEFORE /users/:id)
router.get('/users/recommendations/freelancers', protect, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ message: 'Only clients can retrieve freelancer recommendations' });
    }

    const clientProjects = await Project.find({ clientId: req.user._id });
    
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
      const matchPercentage = clientProjectTags.length > 0
        ? Math.min(100, Math.round((overlapCount / clientProjectTags.length) * 100) + 50)
        : Math.floor(Math.random() * 20) + 80;

      return {
        ...freelancer.toObject(),
        matchPercentage
      };
    });

    scoredFreelancers.sort((a, b) => b.matchPercentage - a.matchPercentage);

    return res.json(scoredFreelancers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET all users (Admin only - MUST BE BEFORE /users/:id)
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET user profile by ID (Protected - PARAMETERIZED ROUTE MUST BE AFTER SPECIFIC /users/... ROUTES)
router.get('/users/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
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
        hourlyRate: user.hourlyRate,
        totalEarned: user.totalEarned,
        jobsCompleted: user.jobsCompleted,
        location: user.location,
        avatar: user.avatar,
        rating: user.rating,
        reviews: user.reviews,
        memberSince: user.memberSince,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
        resumeName: user.resumeName,
        portfolio: user.portfolio,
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

// DELETE user (Admin only)
router.delete('/users/:id', protect, admin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }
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

export default router;

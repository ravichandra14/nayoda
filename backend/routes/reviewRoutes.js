import express from 'express';
import { Review } from '../models/Review.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET reviews for a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ projectId: req.params.projectId });
    return res.json(reviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET reviews received by a user
router.get('/user/:userId', protect, async (req, res) => {
  try {
    const reviews = await Review.find({ revieweeId: req.params.userId })
      .populate('reviewerId', 'name avatar role companyName')
      .populate('projectId', 'title budget')
      .sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST submit a review & recalculate rating
router.post('/', protect, async (req, res) => {
  const { projectId, rating, comment } = req.body;

  try {
    if (!projectId || !rating || !comment) {
      return res.status(400).json({ message: 'Missing required fields: projectId, rating, and comment.' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (project.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only review a project that is marked as Completed.' });
    }

    const isClient = project.clientId.toString() === req.user._id.toString();
    const isFreelancer = project.freelancerId && project.freelancerId.toString() === req.user._id.toString();

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ message: 'You are not authorized to submit a review for this project.' });
    }

    let revieweeId;
    let reviewerRole;

    if (isClient) {
      if (project.clientReviewed) {
        return res.status(400).json({ message: 'You have already reviewed the freelancer for this project.' });
      }
      revieweeId = project.freelancerId;
      reviewerRole = 'client';
    } else {
      if (project.freelancerReviewed) {
        return res.status(400).json({ message: 'You have already reviewed the client for this project.' });
      }
      revieweeId = project.clientId;
      reviewerRole = 'freelancer';
    }

    if (!revieweeId) {
      return res.status(400).json({ message: 'Reviewee not found (no freelancer associated).' });
    }

    // Create review
    const review = await Review.create({
      projectId,
      reviewerId: req.user._id,
      revieweeId,
      reviewerRole,
      rating: Number(rating),
      comment
    });

    // Mark as reviewed in Project
    if (isClient) {
      project.clientReviewed = true;
    } else {
      project.freelancerReviewed = true;
    }
    project.logs.unshift({
      text: `${req.user.name} submitted a feedback rating of ${rating} stars.`
    });
    await project.save();

    // Recalculate reviewee rating
    const allReviews = await Review.find({ revieweeId });
    const totalRatingSum = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const reviewCount = allReviews.length;
    const avgRating = totalRatingSum / reviewCount;

    // Update user profile
    await User.findByIdAndUpdate(revieweeId, {
      rating: Number(avgRating.toFixed(1)),
      reviews: reviewCount
    });

    return res.status(201).json(review);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

import express from 'express';
import { Proposal } from '../models/Proposal.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET proposals (filtered)
router.get('/', protect, async (req, res) => {
  const { projectId, freelancerId } = req.query;
  const query = {};

  if (projectId) query.projectId = projectId;
  if (freelancerId) query.freelancerId = freelancerId;

  try {
    const proposals = await Proposal.find(query).sort({ createdAt: -1 });
    
    const updatedProposals = await Promise.all(proposals.map(async (p) => {
      const pObj = p.toObject();
      if (p.freelancerId) {
        const flUser = await User.findById(p.freelancerId);
        if (flUser) {
          pObj.freelancerRating = flUser.rating;
        }
      }
      return pObj;
    }));

    return res.json(updatedProposals);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST submit proposal
router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'freelancer') {
    return res.status(403).json({ message: 'Only freelancers can submit proposals' });
  }

  const { projectId, bidAmount, estimatedTime, coverLetter, negotiable } = req.body;

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.status !== 'Open') {
      return res.status(400).json({ message: 'Proposals can only be submitted for approved, open projects.' });
    }

    const proposal = await Proposal.create({
      projectId,
      freelancerId: req.user._id,
      freelancerName: req.user.name,
      freelancerTitle: req.user.title || 'Freelancer',
      freelancerLocation: req.user.location,
      freelancerRating: req.user.rating,
      bidAmount,
      estimatedTime,
      coverLetter,
      negotiable
    });

    return res.status(201).json(proposal);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// PUT update proposal status
router.put('/:id', protect, async (req, res) => {
  const { status, bidAmount, estimatedTime } = req.body;

  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (status) proposal.status = status;
    if (bidAmount) proposal.bidAmount = bidAmount;
    if (estimatedTime) proposal.estimatedTime = estimatedTime;

    const updated = await proposal.save();

    if (status === 'Hired') {
      const project = await Project.findById(proposal.projectId);
      if (project) {
        project.freelancerId = proposal.freelancerId;
        project.freelancerName = proposal.freelancerName;
        project.status = 'In Progress';
        project.statusColor = 'primary';
        project.lastUpdate = 'Contract started';
        await project.save();
      }
    }

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

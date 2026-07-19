import express from 'express';
import { Dispute } from '../models/Dispute.js';
import { Project } from '../models/Project.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET active disputes (admin gets all, users get their own)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query = { 
        $or: [{ freelancerId: req.user._id }, { clientId: req.user._id }] 
      };
    }
    const disputes = await Dispute.find(query).sort({ createdAt: -1 });
    return res.json(disputes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST raise a new dispute
router.post('/', protect, async (req, res) => {
  const { projectId, amount, description } = req.body;
  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isClient = project.clientId.toString() === req.user._id.toString();
    const isFreelancer = project.freelancerId && project.freelancerId.toString() === req.user._id.toString();

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ message: 'You are not authorized to raise a dispute for this project.' });
    }

    if (!project.freelancerId) {
      return res.status(400).json({ message: 'A dispute can only be raised on projects with an assigned freelancer.' });
    }

    const existingDispute = await Dispute.findOne({ projectId, status: 'Under Review' });
    if (existingDispute) {
      return res.status(400).json({ message: 'An active dispute is already open for this project.' });
    }

    const dispute = await Dispute.create({
      projectId,
      projectName: project.title,
      clientId: project.clientId,
      freelancerId: project.freelancerId,
      raisedBy: req.user.role === 'client' ? 'Client' : 'Freelancer',
      amount: amount || project.budget,
      description,
      status: 'Under Review'
    });

    project.statusColor = 'danger';
    project.logs.unshift({
      text: `Dispute opened by ${req.user.name} (${req.user.role}): "${description}"`
    });
    await project.save();

    return res.status(201).json(dispute);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT resolve dispute (Admin only)
router.put('/:id/resolve', protect, admin, async (req, res) => {
  const { ruling, verdict } = req.body;
  try {
    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) {
      return res.status(404).json({ message: 'Dispute not found' });
    }

    if (!ruling || !['Refund to Client', 'Release to Freelancer'].includes(ruling)) {
      return res.status(400).json({ message: 'Please specify a valid ruling outcome: "Refund to Client" or "Release to Freelancer".' });
    }

    dispute.status = 'Resolved';
    dispute.ruling = ruling;
    dispute.verdict = verdict || 'Closed by Admin.';
    const updated = await dispute.save();

    const project = await Project.findById(dispute.projectId);
    if (project) {
      project.status = 'Completed';
      project.statusColor = 'success';
      project.progress = 100;
      project.logs.unshift({
        text: `Dispute resolved by Admin. Ruling: ${ruling}. Verdict: "${verdict || 'None'}"`
      });
      await project.save();
    }

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

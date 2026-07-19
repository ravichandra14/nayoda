import express from 'express';
import { Project } from '../models/Project.js';
import { Chat } from '../models/Chat.js';
import { Transaction } from '../models/Transaction.js';
import { Notification } from '../models/Notification.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all projects (with filters)
router.get('/', async (req, res) => {
  const { status, clientId, freelancerId } = req.query;
  const query = {};

  if (status) query.status = status;
  if (clientId) query.clientId = clientId;
  if (freelancerId) query.freelancerId = freelancerId;

  try {
    const projects = await Project.find(query).sort({ createdAt: -1 });
    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET single project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (project) {
      return res.json(project);
    } else {
      return res.status(404).json({ message: 'Project not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST new project (Client only)
router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ message: 'Only clients can post projects' });
  }

  const { title, description, category, tags, location, experience, paymentType, budget, deadline, milestones, files } = req.body;

  try {
    const project = await Project.create({
      title,
      description,
      category,
      tags,
      location,
      experience,
      paymentType,
      budget,
      clientId: req.user._id,
      clientName: req.user.companyName || req.user.name,
      deadline,
      milestones,
      files,
      status: 'Pending Approval',
      statusColor: 'warning'
    });

    // Create escrow payment transaction record for client
    await Transaction.create({
      userId: req.user._id,
      name: `Escrow Funding - ${title}`,
      amount: budget,
      type: 'Escrow Funding',
      status: 'Completed'
    });

    req.user.jobsPosted = (req.user.jobsPosted || 0) + 1;
    await req.user.save();

    return res.status(201).json(project);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// PUT update project
router.put('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (project) {
      Object.assign(project, req.body);
      const updated = await project.save();
      return res.json(updated);
    } else {
      return res.status(404).json({ message: 'Project not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT milestone action
router.put('/:id/milestones/:mId', protect, async (req, res) => {
  const { action, fileName, submissionNotes, feedbackText } = req.body;

  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const milestone = project.milestones.id(req.params.mId);
    if (!milestone) {
      return res.status(404).json({ message: 'Milestone not found' });
    }

    const dateToday = new Date().toLocaleDateString([], { month: 'short', day: '2-digit' });
    const logDate = new Date().toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' });

    if (action === 'submit') {
      milestone.status = 'review';
      milestone.submittedFile = fileName || 'deliverables_v1.zip';
      milestone.submittedNotes = submissionNotes || '';
      milestone.feedback = null;

      project.logs.unshift({
        date: logDate,
        text: `Submitted deliverables for "${milestone.title}": ${milestone.submittedFile}${submissionNotes ? ` - Notes: "${submissionNotes}"` : ''}`
      });
      project.lastUpdate = 'Just now';

      // Create Notification for Client
      if (project.clientId) {
        await Notification.create({
          userId: project.clientId,
          title: 'Milestone Submitted',
          message: `${project.freelancerName || 'Freelancer'} submitted deliverables for "${milestone.title}".`,
          type: 'info',
          time: 'Just now'
        });
      }
    } 
    
    else if (action === 'approve') {
      milestone.status = 'completed';
      milestone.paid = true;
      milestone.date = dateToday;

      const completedCount = project.milestones.filter(m => m.status === 'completed').length;
      const totalCount = project.milestones.length;
      const allDone = completedCount === totalCount;

      project.progress = allDone ? 100 : Math.round((completedCount / totalCount) * 100);
      if (allDone) {
        project.status = 'Completed';
        project.statusColor = 'success';
      }

      project.logs.unshift({
        date: logDate,
        text: `Approved milestone "${milestone.title}" and released escrow payment.`
      });
      project.lastUpdate = 'Just now';

      // Create Transaction for Freelancer
      if (project.freelancerId) {
        await Transaction.create({
          userId: project.freelancerId,
          name: project.freelancerName || 'Freelancer',
          amount: milestone.amount,
          type: 'Milestone Release',
          status: 'Completed'
        });

        // Create Notification for Freelancer
        await Notification.create({
          userId: project.freelancerId,
          title: 'Milestone Payment Released',
          message: `Client approved milestone "${milestone.title}" and released payment of ${milestone.amount}.`,
          type: 'success',
          time: 'Just now'
        });
      }
    } 
    
    else if (action === 'reject') {
      milestone.status = 'pending';
      milestone.submittedFile = null;
      milestone.feedback = feedbackText || 'Changes requested';

      project.logs.unshift({
        date: logDate,
        text: `Requested changes on "${milestone.title}". Feedback: "${feedbackText}"`
      });
      project.lastUpdate = 'Just now';

      // Create Notification for Freelancer
      if (project.freelancerId) {
        await Notification.create({
          userId: project.freelancerId,
          title: 'Changes Requested',
          message: `Client requested revisions on milestone "${milestone.title}". Feedback: "${feedbackText || 'Changes requested'}"`,
          type: 'warning',
          time: 'Just now'
        });
      }
    }

    const updated = await project.save();
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST log entry
router.post('/:id/logs', protect, async (req, res) => {
  const { text } = req.body;

  try {
    const project = await Project.findById(req.params.id);
    if (project) {
      project.logs.unshift({ text });
      const updated = await project.save();
      return res.json(updated);
    } else {
      return res.status(404).json({ message: 'Project not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET project chat history
router.get('/:id/chat', protect, async (req, res) => {
  try {
    const chat = await Chat.findOne({ projectId: req.params.id });
    return res.json(chat ? chat.messages : []);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT approve project (Admin only)
router.put('/:id/approve', protect, admin, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    project.status = 'Open';
    project.statusColor = 'info';
    project.logs.unshift({
      text: 'Project approved by Admin. Now open for proposals.'
    });
    project.lastUpdate = 'Just now';
    
    // Create Notification for Client
    await Notification.create({
      userId: project.clientId,
      title: 'Project Approved',
      message: `Your project "${project.title}" has been approved and is now active.`,
      type: 'success',
      time: 'Just now'
    });

    const updated = await project.save();
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT reject project (Admin only)
router.put('/:id/reject', protect, admin, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    project.status = 'Rejected';
    project.statusColor = 'danger';
    project.logs.unshift({
      text: 'Project rejected by Admin.'
    });
    project.lastUpdate = 'Just now';

    // Create Notification for Client
    await Notification.create({
      userId: project.clientId,
      title: 'Project Rejected',
      message: `Your project "${project.title}" has been rejected by Admin.`,
      type: 'error',
      time: 'Just now'
    });

    const updated = await project.save();
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET AI project recommendations for freelancer
router.get('/recommendations/jobs', protect, async (req, res) => {
  try {
    if (req.user.role !== 'freelancer') {
      return res.status(403).json({ message: 'Only freelancers can retrieve job recommendations' });
    }

    const freelancer = req.user;
    const projects = await Project.find({ status: 'Open' });

    const scoredProjects = projects.map(proj => {
      let overlapCount = 0;
      if (proj.tags && freelancer.skills) {
        overlapCount = proj.tags.filter(tag => 
          freelancer.skills.some(skill => skill.toLowerCase() === tag.toLowerCase())
        ).length;
      }

      let score = 60; // base score
      let matchReason = `Match based on your overall experience.`;

      if (overlapCount > 0) {
        const pct = Math.round((overlapCount / (proj.tags.length || 1)) * 39); // up to 39%
        score = 60 + pct;
        const matchedSkills = proj.tags.filter(tag => 
          freelancer.skills.some(skill => skill.toLowerCase() === tag.toLowerCase())
        );
        matchReason = `Match: aligns with your skills in ${matchedSkills.join(', ')}.`;
      } else if (freelancer.title) {
        const titleWords = freelancer.title.toLowerCase().split(' ');
        const matchesTitle = titleWords.some(word => 
          word.length > 3 && (proj.title.toLowerCase().includes(word) || proj.description.toLowerCase().includes(word))
        );
        if (matchesTitle) {
          score = 80;
          matchReason = `High Match: aligns with your focus in ${freelancer.title}.`;
        }
      }

      // Add small deterministic offset based on DB ID to feel dynamic yet stable
      const seed = parseInt(proj._id.toString().substring(18), 16) || 0;
      score += (seed % 6);
      if (score > 99) score = 99;

      return {
        ...proj.toObject(),
        aiMatchScore: score,
        aiMatchReason: matchReason
      };
    });

    // Sort by AI score descending
    scoredProjects.sort((a, b) => b.aiMatchScore - a.aiMatchScore);

    return res.json(scoredProjects);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;

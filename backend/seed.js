import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { Proposal } from './models/Proposal.js';
import { Chat } from './models/Chat.js';
import { Notification } from './models/Notification.js';
import { Transaction } from './models/Transaction.js';
import { Dispute } from './models/Dispute.js';
import { Review } from './models/Review.js';

dotenv.config();

const usersData = [
  {
    id: 'alex_mercer',
    name: 'Alex Mercer',
    email: 'alex.mercer@skillsphere.com',
    password: 'password123',
    role: 'freelancer',
    title: 'Senior Frontend Engineer',
    rating: 4.7,
    reviews: 24,
    location: 'Remote',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    skills: ['React', 'CSS', 'Figma', 'UI/UX'],
    bio: 'Senior frontend engineer focused on building clean, accessible, and delightful user interfaces.'
  },
  {
    id: 'elena_rodriguez',
    name: 'Elena Rodriguez',
    email: 'elena.rodriguez@skillsphere.com',
    password: 'password123',
    role: 'freelancer',
    title: 'SEO Specialist & Writer',
    rating: 4.9,
    reviews: 38,
    location: 'Remote',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    skills: ['SEO', 'Content Strategy', 'Copywriting'],
    bio: 'SEO expert and copywriter helping brands grow their organic traffic.'
  },
  {
    id: 'jordan_smith',
    name: 'Jordan Smith',
    email: 'jordan.smith@skillsphere.com',
    password: 'password123',
    role: 'freelancer',
    title: 'Full Stack Developer',
    rating: 4.5,
    reviews: 12,
    location: 'Remote',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    skills: ['React', 'Node.js', 'MongoDB', 'Express'],
    bio: 'Experienced full stack developer passionate about scalable web architectures.'
  },
  {
    id: 'techcorp',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@techcorp.com',
    password: 'password123',
    role: 'client',
    companyName: 'TechCorp Inc.',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    rating: 4.9,
    reviews: 124,
    location: 'San Francisco, CA',
    jobsPosted: 45,
    totalSpent: '₹120k+'
  },
  {
    id: 'startupx',
    name: 'John Doe',
    email: 'john.doe@startupx.com',
    password: 'password123',
    role: 'client',
    companyName: 'StartupX',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    rating: 4.7,
    reviews: 8,
    location: 'San Francisco, CA',
    jobsPosted: 12,
    totalSpent: '₹15k+'
  },
  {
    id: 'retailgroup',
    name: 'Emma Watson',
    email: 'emma.watson@retailgroup.com',
    password: 'password123',
    role: 'client',
    companyName: 'RetailGroup Ltd',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    rating: 4.5,
    reviews: 4,
    location: 'Remote',
    jobsPosted: 5,
    totalSpent: '₹6k+'
  },
  {
    id: 'admin',
    name: 'SkillSphere Admin',
    email: 'admin@skillsphere.com',
    password: 'password123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    location: 'Remote',
    bio: 'Platform mediator and administrator.'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected to Atlas for Seeding...');

    await User.deleteMany();
    await Project.deleteMany();
    await Proposal.deleteMany();
    await Chat.deleteMany();
    await Notification.deleteMany();
    await Transaction.deleteMany();
    await Dispute.deleteMany();
    await Review.deleteMany();

    console.log('Database cleared.');

    const usersMap = {};
    for (const u of usersData) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(u.password, salt);
      const user = await User.create({
        ...u,
        password: hashedPassword
      });
      usersMap[u.id] = user;
    }
    console.log('Users seeded.');

    const projectsMap = {};
    
    // Project 1
    const p1 = await Project.create({
      title: 'E-commerce Redesign MVP',
      clientId: usersMap['techcorp']._id,
      clientName: 'TechCorp Inc.',
      freelancerId: usersMap['alex_mercer']._id,
      freelancerName: 'Alex Mercer',
      deadline: '2026-11-15',
      progress: 65,
      status: 'In Progress',
      statusColor: 'primary',
      lastUpdate: '2 hours ago',
      budget: '₹5,000',
      paymentType: 'Fixed Price',
      daysRemaining: 22,
      description: 'E-commerce Redesign MVP project to redesign the website shopping flow and cart experience.',
      files: ['wireframes_v2.fig', 'brand_guidelines.pdf'],
      milestones: [
        { title: 'UX Research & Wireframing', amount: '₹1,500', status: 'completed', date: 'Oct 10', paid: true },
        { title: 'High-Fidelity Mockups', amount: '₹2,500', status: 'review', date: 'Oct 25', submittedFile: 'homepage_mockups_final.zip', paid: false },
        { title: 'Design System & Assets Handoff', amount: '₹1,000', status: 'pending', date: 'Nov 15', submittedFile: null, paid: false }
      ],
      logs: [
        { date: 'Oct 20, 2023', text: 'Completed initial wireframes and sent to client for review.' },
        { date: 'Oct 15, 2023', text: 'Kickoff meeting with TechCorp team. Finalized requirements.' }
      ]
    });
    projectsMap[1] = p1;

    // Project 2
    const p2 = await Project.create({
      title: 'Mobile App UI Updates',
      clientId: usersMap['startupx']._id,
      clientName: 'StartupX',
      freelancerId: usersMap['alex_mercer']._id,
      freelancerName: 'Alex Mercer',
      deadline: '2026-10-30',
      progress: 20,
      status: 'Needs Action',
      statusColor: 'warning',
      lastUpdate: '1 day ago',
      budget: '₹3,500',
      paymentType: 'Fixed Price',
      daysRemaining: 6,
      description: 'Mobile App UI Updates project to redesign profile and navigation flows.',
      files: ['mobile_specs.docx', 'app_logo.png'],
      milestones: [
        { title: 'Setup & Wireframing', amount: '₹1,000', status: 'completed', date: 'Oct 15', paid: true },
        { title: 'UI Polish', amount: '₹1,500', status: 'pending', date: 'Oct 22', submittedFile: null, paid: false },
        { title: 'Handoff & Review', amount: '₹1,000', status: 'pending', date: 'Oct 30', submittedFile: null, paid: false }
      ],
      logs: [
        { date: 'Oct 18, 2023', text: 'Implemented the navigation flow and submitted for approval.' },
        { date: 'Oct 15, 2023', text: 'Initial setup of the repository and project structure.' }
      ]
    });
    projectsMap[2] = p2;

    // Project 3
    const p3 = await Project.create({
      title: 'Landing Page Conversion Optimization',
      clientId: usersMap['retailgroup']._id,
      clientName: 'RetailGroup Ltd',
      freelancerId: usersMap['elena_rodriguez']._id,
      freelancerName: 'Elena Rodriguez',
      deadline: '2023-09-10',
      progress: 100,
      status: 'Completed',
      statusColor: 'success',
      lastUpdate: '1 month ago',
      budget: '₹3,000',
      paymentType: 'Fixed Price',
      daysRemaining: 0,
      description: 'Landing Page Conversion Optimization project to analyze traffic dropoffs and improve call-to-actions.',
      files: ['landing_page_brief.pdf'],
      milestones: [
        { title: 'A/B Test Setup', amount: '₹1,000', status: 'completed', date: 'Sep 01', paid: true },
        { title: 'Performance Polish', amount: '₹1,000', status: 'completed', date: 'Sep 05', paid: true },
        { title: 'Final Report Handoff', amount: '₹1,000', status: 'completed', date: 'Sep 10', paid: true }
      ],
      logs: [
        { date: 'Sep 08, 2023', text: 'Finished optimization changes and analyzed A/B test results.' },
        { date: 'Sep 02, 2023', text: 'Completed landing page setup and started mapping copy layout changes.' }
      ]
    });
    projectsMap[3] = p3;

    // Project 4
    const p4 = await Project.create({
      title: 'Full Stack React & Node.js Developer Needed',
      clientId: usersMap['techcorp']._id,
      clientName: 'TechCorp Inc.',
      freelancerId: null,
      freelancerName: null,
      deadline: '2026-12-31',
      progress: 0,
      status: 'Open',
      statusColor: 'info',
      lastUpdate: '2 hours ago',
      budget: '₹5,000',
      paymentType: 'Fixed Price',
      daysRemaining: 90,
      files: ['backend_architecture.pdf', 'api_requirements.md'],
      description: 'We are looking for an experienced full stack developer to help us build a new feature for our SaaS platform. You will be working with React on the frontend and Node.js on the backend.\n\nThe ideal candidate has strong experience with modern React (Hooks, Context), building RESTful APIs with Express/Node, and working with PostgreSQL databases.',
      tags: ['React', 'Node.js', 'PostgreSQL', 'TypeScript', 'AWS'],
      duration: '3-6 months',
      experience: 'Expert',
      location: 'Remote',
      milestones: [
        { title: 'Project Setup & Architecture', amount: '₹1,000', status: 'pending', paid: false },
        { title: 'Frontend Components Implementation', amount: '₹2,500', status: 'pending', paid: false },
        { title: 'Backend API Integration & Testing', amount: '₹2,500', status: 'pending', paid: false }
      ]
    });
    projectsMap[4] = p4;

    // Project 5
    const p5 = await Project.create({
      title: 'UI/UX Design for Fintech Mobile App',
      clientId: usersMap['startupx']._id,
      clientName: 'StartupX',
      freelancerId: null,
      freelancerName: null,
      deadline: '2026-08-31',
      progress: 0,
      status: 'Open',
      statusColor: 'info',
      lastUpdate: '5 hours ago',
      budget: '₹3,500',
      paymentType: 'Fixed Price',
      daysRemaining: 60,
      files: ['figma_ui_brief.pdf'],
      description: 'Need a talented designer to create an intuitive and beautiful mobile app for a new fintech startup. Must have experience with Figma and mobile design patterns.',
      tags: ['Figma', 'UI/UX', 'Mobile Design'],
      duration: '1 month',
      experience: 'Intermediate',
      location: 'San Francisco, CA (Hybrid)',
      milestones: [
        { title: 'Wireframes & User Flows', amount: '₹1,500', status: 'pending', paid: false },
        { title: 'Visual Designs', amount: '₹2,000', status: 'pending', paid: false }
      ]
    });
    projectsMap[5] = p5;

    console.log('Projects seeded.');

    // Seed Proposals
    await Proposal.create([
      {
        projectId: projectsMap[4]._id,
        freelancerId: usersMap['alex_mercer']._id,
        freelancerName: 'Alex Mercer',
        freelancerTitle: 'Senior Frontend Engineer',
        freelancerLocation: 'Remote',
        freelancerRating: 4.7,
        bidAmount: '₹5,000',
        estimatedTime: '4 weeks',
        submitted: '2 hours ago',
        coverLetter: "Hi there! I've read through your requirements and I'm very interested in building your e-commerce MVP.",
        status: 'Pending',
        negotiable: true
      },
      {
        projectId: projectsMap[4]._id,
        freelancerId: usersMap['jordan_smith']._id,
        freelancerName: 'Jordan Smith',
        freelancerTitle: 'Full Stack Developer',
        freelancerLocation: 'Remote',
        freelancerRating: 4.5,
        bidAmount: '₹4,200',
        estimatedTime: '5 weeks',
        submitted: '5 hours ago',
        coverLetter: "I specialize in React and can deliver a highly performant and responsive frontend for your MVP.",
        status: 'Pending',
        negotiable: false
      }
    ]);
    console.log('Proposals seeded.');

    // Seed Chats
    await Chat.create([
      {
        projectId: projectsMap[1]._id,
        messages: [
          { sender: 'client', senderId: usersMap['techcorp']._id, text: 'Hi Sarah, how is the homepage redesign coming along?', time: '10:00 AM' },
          { sender: 'freelancer', senderId: usersMap['alex_mercer']._id, text: 'Hi! It is going well. I just finished the responsive views for the hero section.', time: '10:15 AM' },
          { sender: 'client', senderId: usersMap['techcorp']._id, text: 'Awesome, can you share the Figma link when you get a chance?', time: '10:20 AM' },
          { sender: 'freelancer', senderId: usersMap['alex_mercer']._id, text: 'I have uploaded the latest mockups.', time: '10:45 AM' }
        ]
      },
      {
        projectId: projectsMap[2]._id,
        messages: [
          { sender: 'client', senderId: usersMap['startupx']._id, text: 'Hey Alex, do we have any updates on the profile screen adjustments?', time: '2:15 PM' },
          { sender: 'freelancer', senderId: usersMap['alex_mercer']._id, text: 'Yes, I just committed the initial layout tweaks. The API is ready for integration.', time: '2:30 PM' }
        ]
      }
    ]);
    console.log('Chats seeded.');

    // Seed Notifications
    await Notification.create([
      {
        userId: usersMap['alex_mercer']._id,
        type: 'primary',
        title: 'New Bid Invitation',
        message: 'TechCorp invited you to bid on "Full Stack React & Node.js Developer Needed".'
      },
      {
        userId: usersMap['alex_mercer']._id,
        type: 'success',
        title: 'Payment Received',
        message: 'Milestone 1 funds of ₹1,500 have been released to your balance.'
      },
      {
        userId: usersMap['techcorp']._id,
        type: 'info',
        title: 'Proposal Received',
        message: 'Alex Mercer submitted a proposal for "Full Stack React & Node.js Developer Needed".'
      }
    ]);
    console.log('Notifications seeded.');

    // Seed Transactions
    await Transaction.create([
      {
        userId: usersMap['alex_mercer']._id,
        name: 'TechCorp Inc.',
        amount: '₹1,500',
        type: 'Milestone Release',
        status: 'Completed',
        date: 'Oct 10, 2023'
      },
      {
        userId: usersMap['alex_mercer']._id,
        name: 'StartupX',
        amount: '₹1,000',
        type: 'Milestone Release',
        status: 'Completed',
        date: 'Oct 15, 2023'
      }
    ]);
    console.log('Transactions seeded.');

    // Seed Disputes
    await Dispute.create([
      {
        projectId: projectsMap[2]._id,
        projectName: 'Mobile App UI Updates',
        clientId: usersMap['startupx']._id,
        freelancerId: usersMap['alex_mercer']._id,
        raisedBy: 'Client',
        status: 'Under Review',
        date: 'Oct 22, 2023',
        amount: '₹1,500',
        description: 'The freelancer delivered the homepage mockups, but they do not follow the brand guidelines provided in the initial requirements.'
      },
      {
        projectId: projectsMap[1]._id,
        projectName: 'E-commerce Redesign MVP',
        clientId: usersMap['techcorp']._id,
        freelancerId: usersMap['alex_mercer']._id,
        raisedBy: 'Freelancer',
        status: 'Resolved',
        date: 'Oct 12, 2023',
        amount: '₹1,000',
        description: 'Completed wireframes design but client is unresponsive to approving milestone.',
        ruling: 'Release to Freelancer',
        verdict: 'Mediator verified that the work was submitted in full on schedule, and client did not request edits within the required timeline.'
      }
    ]);
    // Seed Reviews for Project 3 (Landing Page Conversion Optimization)
    await Review.create([
      {
        projectId: projectsMap[3]._id,
        reviewerId: usersMap['retailgroup']._id,
        revieweeId: usersMap['elena_rodriguez']._id,
        reviewerRole: 'client',
        rating: 5,
        comment: 'Elena did an incredible job optimizing our landing page. The traffic dropoff decreased by 20%!'
      },
      {
        projectId: projectsMap[3]._id,
        reviewerId: usersMap['elena_rodriguez']._id,
        revieweeId: usersMap['retailgroup']._id,
        reviewerRole: 'freelancer',
        rating: 5,
        comment: 'Emma was a pleasure to work with. Very clear requirements and prompt milestone approvals!'
      }
    ]);
    console.log('Reviews seeded.');

    console.log('Database Seeding Successful!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDB();

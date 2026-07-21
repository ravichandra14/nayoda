import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { 
  Check, 
  Clock, 
  Upload, 
  MessageSquare, 
  AlertCircle, 
  Calendar, 
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  ExternalLink,
  Send,
  CheckCheck,
  Star,
  CheckCircle
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import io from 'socket.io-client';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './SharedPages.css';

function ProgressLogItem({ log }) {
  const [expanded, setExpanded] = useState(false);
  const text = log.text || '';
  const isLong = text.length > 160;
  const displayText = (!expanded && isLong) ? `${text.substring(0, 160)}...` : text;

  return (
    <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
        <Calendar size={12} /> {log.date}
      </div>
      <p style={{ 
        fontSize: '0.875rem', 
        margin: 0, 
        whiteSpace: 'pre-wrap', 
        overflowWrap: 'anywhere', 
        wordBreak: 'break-word',
        lineHeight: 1.5,
        color: 'var(--color-text-base)'
      }}>
        {displayText}
      </p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-primary)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
            marginTop: '0.35rem',
            display: 'inline-block'
          }}
        >
          {expanded ? 'Show Less ▲' : 'Read More ▼'}
        </button>
      )}
    </div>
  );
}

const projectsData = {
  1: {
    id: 1,
    title: 'E-commerce Redesign MVP',
    client: 'TechCorp Inc.',
    freelancer: 'Sarah Jenkins',
    deadline: 'Nov 15, 2023',
    progress: 65,
    status: 'In Progress',
    statusColor: 'primary',
    daysRemaining: 22,
    milestones: [
      { id: 1, title: 'UX Research & Wireframing', status: 'completed', date: 'Oct 10' },
      { id: 2, title: 'High-Fidelity Mockups', status: 'pending', date: 'Oct 25', submittedFile: null },
      { id: 3, title: 'Design System & Assets Handoff', status: 'pending', date: 'Nov 15', submittedFile: null }
    ],
    logs: [
      { date: 'Oct 20, 2023', text: 'Completed initial wireframes and sent to client for review.' },
      { date: 'Oct 15, 2023', text: 'Kickoff meeting with TechCorp team. Finalized requirements.' }
    ]
  },
  2: {
    id: 2,
    title: 'Mobile App UI Updates',
    client: 'StartupX',
    freelancer: 'Alex Mercer',
    deadline: 'Oct 30, 2023',
    progress: 20,
    status: 'Needs Action',
    statusColor: 'warning',
    daysRemaining: 6,
    milestones: [
      { id: 1, title: 'Setup & Wireframing', status: 'completed', date: 'Oct 15' },
      { id: 2, title: 'UI Polish', status: 'pending', date: 'Oct 22', submittedFile: null },
      { id: 3, title: 'Handoff & Review', status: 'pending', date: 'Oct 30', submittedFile: null }
    ],
    logs: [
      { date: 'Oct 18, 2023', text: 'Implemented the navigation flow and submitted for approval.' },
      { date: 'Oct 15, 2023', text: 'Initial setup of the repository and project structure.' }
    ]
  },
  3: {
    id: 3,
    title: 'Landing Page Conversion Optimization',
    client: 'RetailGroup Ltd',
    freelancer: 'Elena Rodriguez',
    deadline: 'Sep 10, 2023',
    progress: 100,
    status: 'Completed',
    statusColor: 'success',
    daysRemaining: 0,
    milestones: [
      { id: 1, title: 'A/B Test Setup', status: 'completed', date: 'Sep 01' },
      { id: 2, title: 'Performance Polish', status: 'completed', date: 'Sep 05' },
      { id: 3, title: 'Final Report Handoff', status: 'completed', date: 'Sep 10' }
    ],
    logs: [
      { date: 'Sep 08, 2023', text: 'Finished optimization changes and analyzed A/B test results.' },
      { date: 'Sep 02, 2023', text: 'Completed landing page setup and started mapping core copy layout changes.' }
    ]
  }
};

export function ProjectProgress() {
  const { id } = useParams();
  const location = useLocation();
  const isClient = location.pathname.startsWith('/client');
  const { currentUser } = useAuth();

  const [project, setProject] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  const [activeTab, setActiveTab] = useState('progress');
  const [messageText, setMessageText] = useState('');

  // Selected file states
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFileObject, setSelectedFileObject] = useState(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file.name);
      setSelectedFileObject(file);
    }
  };

  // Client feedback states
  const [showFeedbackInput, setShowFeedbackInput] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  // Log creation states
  const [showLogInput, setShowLogInput] = useState(false);
  const [logText, setLogText] = useState('');

  // Dispute states
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeAmount, setDisputeAmount] = useState('');
  const [isDisputeSubmitting, setIsDisputeSubmitting] = useState(false);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [submitRating, setSubmitRating] = useState(5);
  const [submitComment, setSubmitComment] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);

  const chatMessagesRef = useRef(null);
  const milestoneFileInputRef = useRef(null);

  const loadProjectData = async () => {
    try {
      const data = await api.projects.get(id);
      setProject(data);
      setDisputeAmount(data.budget);
      const chatData = await api.projects.getChat(id);
      setChatMessages(chatData);
      
      // Fetch reviews if project is completed
      try {
        const reviewsData = await api.reviews.getForProject(id);
        setReviews(reviewsData);
      } catch (err) {
        console.error('Failed to load reviews:', err.message);
      }
    } catch (error) {
      console.error('Failed to load project progress data:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.reviews.submit({
        projectId: id,
        rating: submitRating,
        comment: submitComment
      });
      alert('Review and rating submitted successfully!');
      setSubmitComment('');
      loadProjectData();
    } catch (error) {
      alert(`Failed to submit review: ${error.message}`);
    }
  };

  useEffect(() => {
    if (id) {
      loadProjectData();
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const s = io('http://localhost:5000');
    setSocket(s);

    s.emit('join_project', id);

    s.on('receive_message', (data) => {
      if (data.projectId === id) {
        setChatMessages(prev => [...prev, data.message]);
      }
    });

    return () => {
      s.disconnect();
    };
  }, [id]);

  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [chatMessages, activeTab]);

  useEffect(() => {
    if (!project || isLoading) return;
    if (project.status?.toLowerCase() !== 'completed') return;
    const currentUserId = currentUser?.id || currentUser?._id;
    const alreadyReviewed = Array.isArray(reviews) && reviews.some(
      r => r.reviewerId && r.reviewerId.toString() === (currentUserId || '').toString()
    );
    if (!alreadyReviewed) {
      setShowReviewModal(true);
    }
  }, [project, reviews, isLoading]);

  const getFileUrl = (file) => {
    if (!file) return '#';
    let str = typeof file === 'string' ? file : (file.url || file.path || file.filename || '');
    if (!str) return '#';
    
    // Strip any fl_attachment flag so browsers preview files inline instead of downloading
    str = str.replace('/upload/fl_attachment/', '/upload/');
    
    if (str.startsWith('http://') || str.startsWith('https://')) {
      return str;
    }

    if (str.includes('skillsphere_attachments/') || str.includes('cloudinary')) {
      const cleanId = str.replace(/^\/+/, '');
      const ext = str.split('.').pop().toLowerCase();
      const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
      const resourceType = isImage ? 'image' : 'raw';
      return `https://res.cloudinary.com/t6xrgf3f/${resourceType}/upload/${cleanId}`;
    }
    
    str = str.replace(/^\/?(uploads\/)?/, '');
    return `http://localhost:5000/uploads/${str}`;
  };

  const formatFileName = (file) => {
    if (!file) return 'deliverables.zip';
    let str = typeof file === 'string' ? file : (file.name || file.url || file.filename || '');
    if (str.includes('/')) {
      str = str.split('/').pop().split('?')[0];
    }
    str = str.replace(/^\d+-(.+)$/, '$1');
    return decodeURIComponent(str);
  };

  if (isLoading || !project) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading project progress...</div>;
  }

  const currentUserId = currentUser?.id || currentUser?._id;
  const counterpartName = isClient ? (project.freelancerName || 'Freelancer') : project.clientName;
  const counterpartRole = isClient ? 'Freelancer' : 'Client';

  const myReview = Array.isArray(reviews) ? reviews.find(r => r.reviewerId && r.reviewerId.toString() === (currentUserId || '').toString()) : null;
  const otherReview = Array.isArray(reviews) ? reviews.find(r => r.reviewerId && r.reviewerId.toString() !== (currentUserId || '').toString()) : null;
  const hasReviewed = !!myReview;

  const handleSendMessage = () => {
    if (!messageText.trim() || !socket) return;

    socket.emit('send_message', {
      projectId: id,
      sender: isClient ? 'client' : 'freelancer',
      senderId: currentUserId,
      text: messageText
    });
    setMessageText('');
  };

  const handleMilestoneFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const MAX_SIZE_MB = 25;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`File size exceeds limit (${MAX_SIZE_MB}MB). Please select a smaller deliverable file.`);
      return;
    }

    setSelectedFile(file.name);
    setSelectedFileObject(file);
  };

  const handleSubmitMilestone = async (milestoneId) => {
    if (!selectedFileObject) {
      alert('Please select a deliverable file to upload before submitting.');
      return;
    }

    setIsActionLoading(true);
    try {
      const uploadResult = await api.upload(selectedFileObject);
      const fileName = uploadResult.url || uploadResult.name;
      
      const updated = await api.projects.updateMilestone(id, milestoneId, 'submit', {
        fileName,
        submissionNotes
      });
      setProject(updated);
      setSelectedFile(null);
      setSelectedFileObject(null);
      setSubmissionNotes('');
      alert('Milestone deliverables submitted successfully for review!');
    } catch (error) {
      alert(`Submission failed: ${error.message}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleApproveMilestone = async (milestoneId) => {
    setIsActionLoading(true);
    try {
      const updated = await api.projects.updateMilestone(id, milestoneId, 'approve');
      setProject(updated);
      alert('Milestone approved and payment released!');
      
      if (updated.status?.toLowerCase() === 'completed') {
        setShowReviewModal(true);
      }
      
      loadProjectData();
    } catch (error) {
      alert(`Approval failed: ${error.message}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRequestChanges = async (milestoneId) => {
    if (!feedbackText.trim()) return;
    setIsActionLoading(true);
    try {
      const updated = await api.projects.updateMilestone(id, milestoneId, 'reject', {
        feedbackText
      });
      setProject(updated);
      setFeedbackText('');
      setShowFeedbackInput(null);
      alert('Sent revision feedback to freelancer.');
    } catch (error) {
      alert(`Revision request failed: ${error.message}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleAddLog = async () => {
    if (!logText.trim()) return;
    setIsActionLoading(true);
    try {
      const updated = await api.projects.addLog(id, logText);
      setProject(updated);
      setLogText('');
      setShowLogInput(false);
    } catch (error) {
      alert(`Failed to add log: ${error.message}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim()) {
      alert('Please provide a reason for raising the dispute.');
      return;
    }
    setIsDisputeSubmitting(true);
    try {
      await api.disputes.create({
        projectId: id,
        amount: disputeAmount || project.budget,
        description: disputeReason
      });
      alert('Dispute successfully raised! SkillSphere Admin has been notified.');
      setShowDisputeModal(false);
      setDisputeReason('');
      loadProjectData();
    } catch (error) {
      alert(`Failed to open dispute: ${error.message}`);
    } finally {
      setIsDisputeSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
      />
      <div>
        <Link to=".." relative="path" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem', textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </div>
      
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">{project.title}</h1>
          <p className="page-subtitle">{counterpartRole}: {counterpartName}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {project.status?.toLowerCase() !== 'completed' && project.status?.toLowerCase() !== 'pending approval' && project.status?.toLowerCase() !== 'rejected' && (
            <Button
              variant="outline"
              style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
              onClick={() => setShowDisputeModal(true)}
            >
              Raise Dispute
            </Button>
          )}
          <Button 
            variant="primary" 
            icon={activeTab === 'messages' ? <Clock size={16} /> : <MessageSquare size={16} />}
            onClick={() => setActiveTab(activeTab === 'messages' ? 'progress' : 'messages')}
          >
            {activeTab === 'messages' ? 'View Dashboard' : `Message ${counterpartRole}`}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
        <button
          onClick={() => setActiveTab('progress')}
          style={{
            padding: '0.5rem 1rem',
            background: 'none',
            border: 'none',
            borderBottom: `2px solid ${activeTab === 'progress' ? 'var(--color-primary)' : 'transparent'}`,
            color: activeTab === 'progress' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Project Dashboard
        </button>
        <button
          onClick={() => setActiveTab('messages')}
          style={{
            padding: '0.5rem 1rem',
            background: 'none',
            border: 'none',
            borderBottom: `2px solid ${activeTab === 'messages' ? 'var(--color-primary)' : 'transparent'}`,
            color: activeTab === 'messages' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Messages
        </button>
      </div>

      {activeTab === 'progress' ? (
        <div style={{ display: 'flex', gap: '2rem' }}>
          {/* Main Content */}
          <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {project.status?.toLowerCase() === 'completed' && (
              <Card style={{ borderLeft: '4px solid var(--color-success)', marginBottom: '1.5rem' }}>
                <CardHeader>
                  <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success)' }}>
                    <CheckCircle size={22} /> Project Engagement Wrap-up & Details
                  </h2>
                </CardHeader>
                <CardContent style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  
                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 0.5rem 0' }}>Project Description</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-base)', lineHeight: 1.5 }}>
                      {project.description || 'This redesign project involves creating interactive wireframes, design mockups, and handoff assets for the e-commerce shopping experience.'}
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', backgroundColor: 'var(--color-bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block' }}>Category</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.category || 'Web Development'}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block' }}>Total Paid (Escrow Released)</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-success)' }}>{project.budget}</span>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, margin: '0 0 0.5rem 0' }}>Handoff Deliverables</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {(project.files && project.files.length > 0 ? project.files : ['final_handoff_package.zip', 'assets_specification.pdf']).map((file, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-primary)' }}>
                          <CheckCircle size={14} color="var(--color-success)" />
                          <span>{file}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Details */}
                  {(myReview || otherReview) && (
                    <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Collaboration Feedback</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                        {myReview && (
                          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(16, 185, 129, 0.03)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Your Feedback for {counterpartName}:</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', marginBottom: '0.5rem' }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star key={star} size={12} fill={star <= myReview.rating ? '#F59E0B' : 'none'} color="#F59E0B" />
                              ))}
                            </div>
                            <p style={{ margin: 0, fontSize: '0.85rem', fontStyle: 'italic' }}>"{myReview.comment}"</p>
                          </div>
                        )}
                        {otherReview && (
                          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(59, 130, 246, 0.03)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{counterpartName}'s Feedback for You:</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', marginBottom: '0.5rem' }}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star key={star} size={12} fill={star <= otherReview.rating ? '#F59E0B' : 'none'} color="#F59E0B" />
                              ))}
                            </div>
                            <p style={{ margin: 0, fontSize: '0.85rem', fontStyle: 'italic' }}>"{otherReview.comment}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {!hasReviewed && (
                    <Button 
                      variant="primary" 
                      size="sm" 
                      style={{ width: 'fit-content' }}
                      onClick={() => setShowReviewModal(true)}
                    >
                      Leave a Rating & Review
                    </Button>
                  )}

                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Overall Progress</h2>
              </CardHeader>
              <CardContent>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600 }}>{project.progress}% Completed</span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Deadline: {project.deadline}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${project.progress}%`, height: '100%', backgroundColor: `var(--color-${project.statusColor || 'primary'})`, transition: 'width 1s ease-out' }}></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Milestone Timeline</h2>
              </CardHeader>
              <CardContent>
                <div className="timeline">
                  {project.milestones.map((m, idx) => {
                    const isSubmittable = m.status === 'pending' && project.milestones.slice(0, idx).every(item => item.status === 'completed');
                    return (
                      <div key={m._id} className={`timeline-item ${m.status}`}>
                      <div className="timeline-icon">
                        {m.status === 'completed' ? <Check size={24} /> : <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>{idx + 1}</span>}
                      </div>
                      <div className="timeline-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                          <h3 style={{ fontSize: '1.125rem', margin: 0 }}>{m.title}</h3>
                          <Badge variant={m.status === 'completed' ? 'success' : m.status === 'review' ? 'warning' : 'neutral'}>
                            {m.status === 'review' ? 'Under Review' : m.status}
                          </Badge>
                        </div>
                        
                        {m.status === 'completed' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <div style={{ fontSize: '0.875rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Check size={16} /> Approved and Paid on {m.date}
                            </div>
                            {m.submittedNotes && (
                              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-base)', fontStyle: 'italic', paddingLeft: '1.5rem' }}>
                                "{m.submittedNotes}"
                              </div>
                            )}
                          </div>
                        )}

                        {m.status === 'review' && (
                          <div>
                            <div style={{ padding: '1rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>Submitted Deliverables:</div>
                              <div style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
                                {m.submittedFile ? (
                                  <a 
                                    href={getFileUrl(m.submittedFile)} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
                                  >
                                    <Paperclip size={14} />
                                    <span>{formatFileName(m.submittedFile)}</span>
                                    <ExternalLink size={12} />
                                  </a>
                                ) : (
                                  <span><Paperclip size={14} /> deliverables_v1.zip</span>
                                )}
                              </div>
                              {m.submittedNotes && (
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-base)', marginTop: '0.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.5rem' }}>
                                  <span style={{ fontWeight: 600 }}>Notes: </span>"{m.submittedNotes}"
                                </div>
                              )}
                            </div>
                            
                            {isClient ? (
                              <div>
                                {showFeedbackInput === m._id ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <textarea
                                      value={feedbackText}
                                      onChange={(e) => setFeedbackText(e.target.value)}
                                      placeholder="Enter feedback on what needs to be changed..."
                                      rows={3}
                                      style={{
                                        width: '100%',
                                        padding: '0.5rem',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--color-border)',
                                        backgroundColor: 'var(--color-bg-base)',
                                        color: 'var(--color-text-base)',
                                        fontSize: '0.875rem',
                                        resize: 'none'
                                      }}
                                    />
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                      <Button variant="ghost" size="sm" onClick={() => setShowFeedbackInput(null)}>Cancel</Button>
                                      <Button variant="primary" size="sm" onClick={() => handleRequestChanges(m._id)}>Send Feedback</Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <Button variant="primary" size="sm" onClick={() => handleApproveMilestone(m._id)}>Approve & Release Funds</Button>
                                    <Button variant="outline" size="sm" onClick={() => setShowFeedbackInput(m._id)}>Request Changes</Button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={16} /> Deliverables sent. Awaiting review and approval from client.
                              </div>
                            )}
                          </div>
                        )}

                        {m.status === 'pending' && (
                          <div>
                            {m.feedback && (
                              <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.05)', borderLeft: '3px solid var(--color-danger)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                                <div style={{ fontWeight: 600, color: 'var(--color-danger)', marginBottom: '0.25rem' }}>Revision Requested by Client:</div>
                                <div style={{ color: 'var(--color-text-base)', fontStyle: 'italic' }}>"{m.feedback}"</div>
                              </div>
                            )}
                            {isClient ? (
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Clock size={16} /> Awaiting delivery submissions from freelancer.
                              </div>
                            ) : (
                              <div>
                                 {isSubmittable ? (
                                   <div>
                                     <p style={{ fontSize: '0.875rem', color: 'var(--color-text-base)', marginBottom: '1rem' }}>Upload deliverables to submit this milestone for review.</p>
                                     <input 
                                       type="file" 
                                       ref={milestoneFileInputRef} 
                                       onChange={handleMilestoneFileSelect} 
                                       style={{ display: 'none' }} 
                                     />
                                     <div 
                                       onClick={() => !isActionLoading && milestoneFileInputRef.current?.click()}
                                       style={{ 
                                         border: '2px dashed var(--color-border)', 
                                         borderRadius: 'var(--radius-md)', 
                                         padding: '1.5rem', 
                                         textAlign: 'center', 
                                         backgroundColor: selectedFile ? 'rgba(99, 102, 241, 0.05)' : 'var(--color-bg-base)',
                                         cursor: isActionLoading ? 'not-allowed' : 'pointer',
                                         opacity: isActionLoading ? 0.6 : 1,
                                         transition: 'all 0.2s ease',
                                         marginBottom: '1rem'
                                       }}
                                     >
                                       <Upload size={24} style={{ color: selectedFile ? 'var(--color-primary)' : 'var(--color-text-muted)', marginBottom: '0.5rem' }} />
                                       {selectedFile ? (
                                         <div>
                                           <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-primary)' }}>{selectedFile}</div>
                                           <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>Click to replace file</div>
                                         </div>
                                       ) : (
                                         <div>
                                           <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>Click to select deliverable file</div>
                                           <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Supported: .zip, .png, .pdf, .docx (Max 25MB)</div>
                                         </div>
                                       )}
                                     </div>
                                     <div style={{ margin: '1rem 0' }}>
                                       <label className="input-label" style={{ fontSize: '0.875rem', marginBottom: '0.25rem', display: 'block' }}>Submission Description / Notes</label>
                                       <textarea
                                         value={submissionNotes}
                                         onChange={(e) => setSubmissionNotes(e.target.value)}
                                         placeholder="Add a description of the work completed or notes for the client..."
                                         rows={3}
                                         disabled={isActionLoading}
                                         style={{
                                           width: '100%',
                                           padding: '0.5rem',
                                           borderRadius: 'var(--radius-md)',
                                           border: '1px solid var(--color-border)',
                                           backgroundColor: 'var(--color-bg-base)',
                                           color: 'var(--color-text-base)',
                                           fontSize: '0.875rem',
                                           resize: 'none'
                                         }}
                                       />
                                     </div>
                                     <div style={{ display: 'flex', gap: '1rem' }}>
                                       <Button 
                                         variant="primary" 
                                         size="sm" 
                                         disabled={!selectedFile || isActionLoading} 
                                         onClick={() => handleSubmitMilestone(m._id)}
                                       >
                                         {isActionLoading ? 'Uploading Deliverables...' : 'Submit Milestone'}
                                       </Button>
                                       {selectedFile && !isActionLoading && (
                                         <Button variant="outline" size="sm" onClick={() => { setSelectedFile(null); setSelectedFileObject(null); }}>Clear File</Button>
                                       )}
                                     </div>
                                   </div>
                                ) : (
                                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                    Awaiting completion of previous milestones.
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Card>
              <CardHeader>
                <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Deadline Countdown</h3>
              </CardHeader>
              <CardContent style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                  {project.daysRemaining}
                </div>
                <div style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Days remaining</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Progress Logs</h3>
              </CardHeader>
              <CardContent style={{ padding: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '420px', overflowY: 'auto' }}>
                  {project.logs && project.logs.length > 0 ? (
                    project.logs.map((log, index) => (
                      <ProgressLogItem key={index} log={log} />
                    ))
                  ) : (
                    <div style={{ padding: '1.25rem', color: 'var(--color-text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
                      No progress logs added yet.
                    </div>
                  )}
                </div>

                {!isClient && (
                  <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)' }}>
                    {showLogInput ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <textarea
                          value={logText}
                          onChange={(e) => setLogText(e.target.value)}
                          placeholder="What did you work on today?"
                          rows={3}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'var(--color-bg-base)',
                            color: 'var(--color-text-base)',
                            fontSize: '0.875rem',
                            resize: 'none'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <Button variant="ghost" size="sm" onClick={() => setShowLogInput(false)}>Cancel</Button>
                          <Button variant="primary" size="sm" onClick={handleAddLog}>Save</Button>
                        </div>
                      </div>
                    ) : (
                      <Button variant="outline" size="sm" fullWidth onClick={() => setShowLogInput(true)}>Add Progress Log</Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="chat-container" style={{ height: '550px' }}>
          <div className="chat-main">
            <div className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="chat-avatar" style={{ width: '40px', height: '40px' }}>
                  {counterpartName.substring(0, 2).toUpperCase()}
                  <div className="online-indicator"></div>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>{counterpartName}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Online</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><Phone size={18} /></Button>
                <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><Video size={18} /></Button>
                <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><MoreVertical size={18} /></Button>
              </div>
            </div>

            <div className="chat-messages" ref={chatMessagesRef}>
              <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '1rem 0' }}>Today</div>
              {chatMessages.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                  No messages yet. Send a message to start the conversation!
                </div>
              ) : (
                chatMessages.map(msg => {
                  const isSent = (isClient && msg.sender === 'client') || (!isClient && msg.sender === 'freelancer');
                  const type = isSent ? 'sent' : 'received';
                  return (
                    <div key={msg.id} className={`message ${type}`}>
                      <div className="message-bubble">{msg.text}</div>
                      <div className="message-time">
                        {msg.time} 
                        {type === 'sent' && (
                          <span style={{ marginLeft: '4px', color: 'var(--color-primary)' }}>
                            <CheckCheck size={14} />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="chat-input-area">
              <Button variant="ghost" size="sm" style={{ padding: '0.5rem', color: 'var(--color-text-muted)' }}><Paperclip size={20} /></Button>
              <input 
                type="text" 
                placeholder="Type your message here..." 
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                style={{ flex: 1, border: 'none', outline: 'none', backgroundColor: 'transparent', color: 'var(--color-text-base)', fontSize: '0.875rem' }}
              />
              <Button variant="ghost" size="sm" style={{ padding: '0.5rem', color: 'var(--color-text-muted)' }}><Smile size={20} /></Button>
              <Button variant="primary" size="sm" style={{ padding: '0.5rem 1rem' }} icon={<Send size={16} />} onClick={handleSendMessage}>Send</Button>
            </div>
          </div>
        </div>
      )}

      {showDisputeModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'var(--color-bg-surface)', padding: '2rem',
            borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '500px',
            boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)' }}>
                <AlertCircle size={22} /> Open Mediation Dispute
              </h2>
              <button 
                onClick={() => setShowDisputeModal(false)}
                disabled={isDisputeSubmitting}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--color-text-muted)' }}
              >
                &times;
              </button>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
              Opening a dispute freezes active contract milestones. An administrator will step in to review messages, work logs, and mediation statements to arbitrate a final decision.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <Input 
                label="Disputed Contract Value (₹)" 
                value={disputeAmount} 
                onChange={(e) => setDisputeAmount(e.target.value)} 
                fullWidth 
                required
              />

              <div className="input-group">
                <label className="input-label">Dispute Reason / Explanation</label>
                <textarea
                  className="input-field"
                  rows="5"
                  placeholder="Provide details on why you are raising this dispute. Include details about submitted deliverables or brand guides..."
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  style={{
                    padding: '0.75rem', width: '100%', borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)', outline: 'none', fontSize: '0.875rem',
                    backgroundColor: 'transparent', color: 'var(--color-text-base)', resize: 'vertical'
                  }}
                ></textarea>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <Button 
                variant="outline" 
                onClick={() => setShowDisputeModal(false)}
                disabled={isDisputeSubmitting}
                fullWidth
              >
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleRaiseDispute} 
                isLoading={isDisputeSubmitting}
                style={{ backgroundColor: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                fullWidth
              >
                File Dispute
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal popup */}
      {showReviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <Card style={{ width: '100%', maxWidth: '500px', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }}>
            <CardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-border)' }}>
              <h2 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success)' }}>
                <CheckCircle size={22} /> Leave Feedback & Review
              </h2>
              <button 
                onClick={() => setShowReviewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: '1.25rem' }}
              >
                ✕
              </button>
            </CardHeader>
            <CardContent style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ fontSize: '0.95rem', color: 'var(--color-text-base)', lineHeight: 1.5 }}>
                Share your rating and feedback collaborating with <strong>{counterpartName}</strong> on this engagement:
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center', margin: '0.5rem 0' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Star Rating</div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSubmitRating(star)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <Star 
                        size={32} 
                        fill={star <= submitRating ? '#F59E0B' : 'none'} 
                        color="#F59E0B" 
                        style={{ transition: 'all 0.1s ease' }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label className="input-label" style={{ fontSize: '0.85rem' }}>Review Comments</label>
                <textarea
                  className="input-field"
                  rows="3"
                  required
                  placeholder={`Write your feedback on working with ${counterpartName}...`}
                  value={submitComment}
                  onChange={(e) => setSubmitComment(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.5rem', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid var(--color-border)', 
                    backgroundColor: 'var(--color-bg-base)', 
                    color: 'var(--color-text-base)',
                    resize: 'vertical',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <Button 
                  onClick={async () => {
                    if (!submitComment.trim()) {
                      alert('Please enter a feedback comment.');
                      return;
                    }
                    try {
                      await api.reviews.submit({
                        projectId: id,
                        rating: submitRating,
                        comment: submitComment
                      });
                      alert('Review submitted successfully!');
                      setShowReviewModal(false);
                      setSubmitComment('');
                      loadProjectData();
                    } catch (error) {
                      alert(`Failed to submit review: ${error.message}`);
                    }
                  }}
                  variant="primary" 
                  fullWidth
                >
                  Submit Review
                </Button>
                <Button 
                  onClick={() => setShowReviewModal(false)}
                  variant="outline" 
                  fullWidth
                >
                  Skip for Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

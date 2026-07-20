import React, { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, Star, Calendar, DollarSign, Tag, User,
  FileText, Award, Clock, Package, MessageSquare, ThumbsUp
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './SharedPages.css';

function StarRating({ rating, size = 16 }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(star => (
        <Star
          key={star}
          size={size}
          fill={star <= rating ? '#F59E0B' : 'none'}
          color={star <= rating ? '#F59E0B' : '#D1D5DB'}
        />
      ))}
    </div>
  );
}

function CompletedLogItem({ log }) {
  const [expanded, setExpanded] = useState(false);
  const text = log.text || '';
  const isLong = text.length > 150;
  const displayText = (!expanded && isLong) ? `${text.substring(0, 150)}...` : text;

  return (
    <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <Clock size={11} /> {log.date}
      </div>
      <p style={{ 
        margin: 0, 
        fontSize: '0.825rem', 
        lineHeight: 1.5, 
        whiteSpace: 'pre-wrap', 
        overflowWrap: 'anywhere', 
        wordBreak: 'break-word',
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
            marginTop: '0.25rem',
            display: 'inline-block'
          }}
        >
          {expanded ? 'Show Less ▲' : 'Read More ▼'}
        </button>
      )}
    </div>
  );
}

export function CompletedProject() {
  const { id } = useParams();
  const location = useLocation();
  const isClient = location.pathname.startsWith('/client');
  const { currentUser } = useAuth();

  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submitRating, setSubmitRating] = useState(5);
  const [submitComment, setSubmitComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const currentUserId = currentUser?.id || currentUser?._id;

  const loadData = async () => {
    try {
      const [projData, reviewsData] = await Promise.all([
        api.projects.get(id),
        api.reviews.getForProject(id).catch(() => [])
      ]);
      setProject(projData);
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
    } catch (err) {
      console.error('Failed to load completed project:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Auto-show review modal if not yet reviewed
  useEffect(() => {
    if (!project || isLoading) return;
    const alreadyReviewed = reviews.some(
      r => r.reviewerId?.toString() === (currentUserId || '').toString()
    );
    if (!alreadyReviewed) {
      // Small delay so page renders first
      const t = setTimeout(() => setShowReviewModal(true), 600);
      return () => clearTimeout(t);
    }
  }, [project, reviews, isLoading]);

  const handleSubmitReview = async () => {
    if (!submitComment.trim()) {
      alert('Please write a feedback comment.');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.reviews.submit({ projectId: id, rating: submitRating, comment: submitComment });
      setShowReviewModal(false);
      setSubmitComment('');
      loadData();
    } catch (err) {
      alert(`Failed to submit review: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: '48px', height: '48px', border: '3px solid var(--color-border)', borderTopColor: 'var(--color-success)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <span style={{ color: 'var(--color-text-muted)' }}>Loading project details...</span>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Project not found</h2>
        <Link to={isClient ? '/client/projects' : '/freelancer/projects'}>
          <Button variant="primary" style={{ marginTop: '1rem' }}>Back to Projects</Button>
        </Link>
      </div>
    );
  }

  const myReview = reviews.find(r => r.reviewerId?.toString() === (currentUserId || '').toString());
  const otherReview = reviews.find(r => r.reviewerId?.toString() !== (currentUserId || '').toString());
  const hasReviewed = !!myReview;
  const counterpartName = isClient ? (project.freelancerName || 'Freelancer') : (project.clientName || 'Client');
  const backPath = isClient ? '/client/projects' : '/freelancer/projects';

  const completionDate = project.updatedAt
    ? new Date(project.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : project.deadline;

  const totalPaid = project.milestones?.reduce((sum, m) => {
    const num = parseFloat((m.amount || '0').replace(/[^0-9.]/g, ''));
    return sum + (m.paid ? num : 0);
  }, 0) || 0;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '3rem' }}>

      {/* Back Navigation */}
      <Link to={backPath} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem', textDecoration: 'none', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back to My Projects
      </Link>

      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(5,150,105,0.06) 100%)',
        border: '1px solid rgba(16,185,129,0.25)',
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div style={{ width: '36px', height: '36px', backgroundColor: 'var(--color-success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={20} color="white" />
            </div>
            <Badge variant="success">✓ Completed</Badge>
          </div>
          <h1 style={{ fontSize: '1.75rem', margin: '0 0 0.5rem 0', lineHeight: 1.25 }}>{project.title}</h1>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: '0.75rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <User size={14} /> {isClient ? 'Freelancer' : 'Client'}: <strong style={{ color: 'var(--color-text-base)' }}>{counterpartName}</strong>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={14} /> Completed: <strong style={{ color: 'var(--color-text-base)' }}>{completionDate}</strong>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Tag size={14} /> {project.category || 'Web Development'}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Total Budget</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-success)', fontFamily: 'var(--font-display)' }}>{project.budget}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>Escrow Released ✓</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>

        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Project Description */}
          <Card>
            <CardHeader>
              <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} color="var(--color-primary)" /> Project Overview
              </h2>
            </CardHeader>
            <CardContent style={{ padding: '1.25rem' }}>
              <p style={{ margin: 0, lineHeight: 1.7, color: 'var(--color-text-base)', fontSize: '0.9rem' }}>
                {project.description}
              </p>
              {project.tags?.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  {project.tags.map(tag => (
                    <span key={tag} style={{ padding: '0.2rem 0.65rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Milestone Timeline */}
          <Card>
            <CardHeader>
              <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={18} color="var(--color-primary)" /> Milestone Completion Timeline
              </h2>
            </CardHeader>
            <CardContent style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {project.milestones?.map((m, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.85rem 1rem',
                    backgroundColor: m.status === 'completed' ? 'rgba(16,185,129,0.05)' : 'var(--color-bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${m.status === 'completed' ? 'rgba(16,185,129,0.2)' : 'var(--color-border)'}`
                  }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                      backgroundColor: m.status === 'completed' ? 'var(--color-success)' : 'var(--color-bg-base)',
                      border: `2px solid ${m.status === 'completed' ? 'var(--color-success)' : 'var(--color-border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {m.status === 'completed' && <CheckCircle size={14} color="white" />}
                      {m.status !== 'completed' && <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{idx + 1}</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.title}</div>
                      {m.date && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>Due: {m.date}</div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: m.paid ? 'var(--color-success)' : 'var(--color-text-muted)' }}>{m.amount}</div>
                      <div style={{ fontSize: '0.7rem', color: m.paid ? 'var(--color-success)' : 'var(--color-text-muted)' }}>{m.paid ? '✓ Paid' : 'Unpaid'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Deliverables */}
          {project.files?.length > 0 && (
            <Card>
              <CardHeader>
                <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={18} color="var(--color-primary)" /> Handoff Deliverables
                </h2>
              </CardHeader>
              <CardContent style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {project.files.map((file, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.85rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                      <CheckCircle size={14} color="var(--color-success)" />
                      <span style={{ fontSize: '0.875rem', color: 'var(--color-primary)', fontWeight: 500 }}>{file}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Reviews Section */}
          <Card>
            <CardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.1rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={18} color="var(--color-primary)" /> Collaboration Reviews
              </h2>
              {!hasReviewed && (
                <Button variant="primary" size="sm" onClick={() => setShowReviewModal(true)}>
                  Leave a Review
                </Button>
              )}
            </CardHeader>
            <CardContent style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {reviews.length === 0 && !showReviewModal && (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                  <Star size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
                  <p style={{ margin: 0 }}>No reviews yet for this project.</p>
                </div>
              )}

              {myReview && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Your Review for {counterpartName}</div>
                    <StarRating rating={myReview.rating} size={14} />
                  </div>
                  <p style={{ margin: 0, fontSize: '0.875rem', fontStyle: 'italic', color: 'var(--color-text-base)' }}>"{myReview.comment}"</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                    {new Date(myReview.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              )}

              {otherReview && (
                <div style={{ padding: '1rem', backgroundColor: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{counterpartName}'s Review for You</div>
                    <StarRating rating={otherReview.rating} size={14} />
                  </div>
                  <p style={{ margin: 0, fontSize: '0.875rem', fontStyle: 'italic', color: 'var(--color-text-base)' }}>"{otherReview.comment}"</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                    {new Date(otherReview.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Project Summary Card */}
          <Card>
            <CardHeader>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>Project Summary</h3>
            </CardHeader>
            <CardContent style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { label: 'Status', value: <Badge variant="success">Completed</Badge> },
                { label: 'Budget', value: <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>{project.budget}</span> },
                { label: 'Payment Type', value: project.paymentType },
                { label: 'Category', value: project.category || 'Web Development' },
                { label: 'Experience', value: project.experience },
                { label: 'Location', value: project.location || 'Remote' },
                { label: 'Milestones', value: `${project.milestones?.filter(m => m.status === 'completed').length || 0} / ${project.milestones?.length || 0} done` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                  <span style={{ fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Progress Card */}
          <Card>
            <CardHeader>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>Completion Progress</h3>
            </CardHeader>
            <CardContent style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600 }}>{project.progress}% Complete</span>
                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>✓ Done</span>
              </div>
              <div style={{ height: '10px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '5px', overflow: 'hidden' }}>
                <div style={{ width: `${project.progress}%`, height: '100%', backgroundColor: 'var(--color-success)', borderRadius: '5px', transition: 'width 1s ease-out' }} />
              </div>
            </CardContent>
          </Card>

          {/* Activity Log */}
          {project.logs?.length > 0 && (
            <Card>
              <CardHeader>
                <h3 style={{ fontSize: '1rem', margin: 0 }}>Activity Log</h3>
              </CardHeader>
              <CardContent style={{ padding: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '380px', overflowY: 'auto' }}>
                  {project.logs.map((log, idx) => (
                    <CompletedLogItem key={idx} log={log} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(10, 15, 30, 0.7)',
          backdropFilter: 'blur(6px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          zIndex: 9999, padding: '1rem'
        }}>
          <div style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)',
            boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
            width: '100%',
            maxWidth: '480px',
            overflow: 'hidden',
            animation: 'fadeIn 0.25s ease'
          }}>
            {/* Modal Header */}
            <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.08))', padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <ThumbsUp size={18} color="var(--color-success)" />
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Rate Your Experience</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  How was your collaboration with <strong style={{ color: 'var(--color-text-base)' }}>{counterpartName}</strong>?
                </p>
              </div>
              <button onClick={() => setShowReviewModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: '1.25rem', lineHeight: 1, padding: '0.25rem' }}>✕</button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Star Picker */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.65rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Star Rating</div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setSubmitRating(star)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem', transition: 'transform 0.1s ease', transform: (hoverRating || submitRating) >= star ? 'scale(1.2)' : 'scale(1)' }}
                    >
                      <Star
                        size={36}
                        fill={(hoverRating || submitRating) >= star ? '#F59E0B' : 'none'}
                        color={(hoverRating || submitRating) >= star ? '#F59E0B' : '#9CA3AF'}
                      />
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                  {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'][hoverRating || submitRating]}
                </div>
              </div>

              {/* Comment */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--color-text-base)' }}>Your Feedback</label>
                <textarea
                  rows={4}
                  placeholder={`Describe your experience working with ${counterpartName}...`}
                  value={submitComment}
                  onChange={e => setSubmitComment(e.target.value)}
                  style={{
                    width: '100%', padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg-base)',
                    color: 'var(--color-text-base)',
                    fontSize: '0.875rem', resize: 'vertical',
                    outline: 'none', lineHeight: 1.5, boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Button variant="primary" fullWidth onClick={handleSubmitReview} isLoading={isSubmitting}>
                  Submit Review
                </Button>
                <Button variant="outline" onClick={() => setShowReviewModal(false)} style={{ flexShrink: 0 }}>
                  Later
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

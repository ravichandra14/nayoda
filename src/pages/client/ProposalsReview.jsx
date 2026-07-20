import React, { useState, useEffect } from 'react';
import { Star, MapPin, IndianRupee, Clock, User, CheckCircle, XCircle, MessageSquare, Handshake, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './ClientPages.css';

export function ProposalsReview() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [showCounterModal, setShowCounterModal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [counterAmount, setCounterAmount] = useState('');
  const [counterMessage, setCounterMessage] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const [projects, setProjects] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      const projectsData = await api.projects.list({ clientId: currentUser.id });
      setProjects(projectsData);
      const proposalsData = await api.proposals.list();
      setProposals(proposalsData);
    } catch (error) {
      console.error('Failed to load proposals review:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p._id);
  const allProposals = proposals.filter(p => clientProjectIds.includes(p.projectId) && p.status !== 'Rejected');

  const filteredProposals = allProposals.filter(p => {
    if (activeTab === 'shortlisted') return p.status === 'Shortlisted';
    return p.status === 'Pending' || p.status === 'Counter-Offered' || p.status === 'Shortlisted';
  });

  const handleCounterClick = (proposal) => {
    setSelectedProposal(proposal);
    setCounterAmount(proposal.bidAmount ? proposal.bidAmount.replace(/[^0-9,.]/g, '') : '');
    setCounterMessage('');
    setShowCounterModal(true);
  };

  const submitCounterOffer = async () => {
    if (!counterAmount.trim()) return;
    
    try {
      await api.proposals.update(selectedProposal._id, {
        status: 'Counter-Offered',
        bidAmount: `₹${counterAmount.replace(/[^0-9,.]/g, '')}`
      });
      alert('Counter-Offer Sent Successfully!');
      setShowCounterModal(false);
      loadData();
    } catch (error) {
      alert(`Failed to submit counter offer: ${error.message}`);
    }
  };

  const handleReject = async (proposalId) => {
    try {
      await api.proposals.update(proposalId, { status: 'Rejected' });
      alert('Proposal rejected.');
      loadData();
    } catch (error) {
      alert(`Failed to reject proposal: ${error.message}`);
    }
  };

  const handleAccept = async (proposal) => {
    try {
      await api.proposals.update(proposal._id, { status: 'Hired' });
      alert(`You have accepted proposal. Escrow is now funded.`);
      navigate(`/client/projects/${proposal.projectId}`);
    } catch (error) {
      alert(`Failed to accept proposal: ${error.message}`);
    }
  };

  const handleShortlist = async (proposalId) => {
    try {
      await api.proposals.update(proposalId, { status: 'Shortlisted' });
      alert('Freelancer shortlisted.');
      loadData();
    } catch (error) {
      alert(`Failed to shortlist: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading proposals...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Review Proposals</h1>
          <p className="page-subtitle">Manage incoming bids and select freelancers for your active listings.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('all')}
          style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', backgroundColor: activeTab === 'all' ? 'var(--color-primary)' : 'var(--color-bg-surface)', border: activeTab === 'all' ? 'none' : '1px solid var(--color-border)', color: activeTab === 'all' ? 'white' : 'var(--color-text-base)', fontWeight: 500, cursor: 'pointer' }}
        >
          All Proposals ({allProposals.length})
        </button>
        <button 
          onClick={() => setActiveTab('shortlisted')}
          style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', backgroundColor: activeTab === 'shortlisted' ? 'var(--color-primary)' : 'var(--color-bg-surface)', border: activeTab === 'shortlisted' ? 'none' : '1px solid var(--color-border)', color: activeTab === 'shortlisted' ? 'white' : 'var(--color-text-base)', fontWeight: 500, cursor: 'pointer' }}
        >
          Shortlisted ({allProposals.filter(p => p.status === 'Shortlisted').length})
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {filteredProposals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            <User size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No proposals to review</h3>
            <p>You have reviewed all incoming bids for your jobs.</p>
          </div>
        ) : (
          filteredProposals.map(proposal => {
            const project = projects.find(p => p._id === proposal.projectId);
            return (
              <Card key={proposal._id} className="proposal-card">
                <div className="proposal-header">
                  <div className="freelancer-header">
                    <div className="freelancer-avatar" style={{ width: '56px', height: '56px' }}>
                      <User size={28} color="var(--color-text-muted)" />
                    </div>
                    <div>
                      <h3 className="freelancer-name" style={{ fontSize: '1.125rem' }}>
                        {proposal.freelancerName}
                        <CheckCircle size={16} color="var(--color-success)" />
                      </h3>
                      <div className="freelancer-title">{proposal.freelancerTitle}</div>
                      <div className="freelancer-stats" style={{ marginTop: '0.25rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Star size={14} fill="#F59E0B" color="#F59E0B" /> {proposal.freelancerRating}
                        </span>
                        <span>{proposal.freelancerSuccessRate} Success</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <MapPin size={14} /> {proposal.freelancerLocation}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', marginTop: '0.25rem', fontWeight: 600 }}>
                        Job: {project ? project.title : 'React/Node Project'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="proposal-bid">
                    <div className="bid-amount">{proposal.bidAmount}</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{proposal.estimatedTime}</div>
                    <div className="bid-time">Submitted {proposal.submitted}</div>
                    {proposal.negotiable && (
                      <Badge variant="info" style={{ marginTop: '0.5rem', display: 'inline-flex' }}>Open to Negotiation</Badge>
                    )}
                    {proposal.status === 'Counter-Offered' && (
                      <Badge variant="warning" style={{ marginTop: '0.5rem', display: 'inline-flex' }}>Counter-Offered</Badge>
                    )}
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.6, color: 'var(--color-text-base)' }}>
                    "{proposal.coverLetter}"
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                  <Button variant="ghost" size="sm" icon={<MessageSquare size={16} />} onClick={() => navigate(`/client/projects/${proposal.projectId}`)}>Message</Button>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <Button variant="outline" size="sm" icon={<XCircle size={16} />} style={{ color: 'var(--color-danger)', borderColor: 'var(--color-border)' }} onClick={() => handleReject(proposal._id)}>Reject</Button>
                    {proposal.status !== 'Shortlisted' && (
                      <Button variant="outline" size="sm" onClick={() => handleShortlist(proposal._id)}>Shortlist</Button>
                    )}
                    {proposal.negotiable && (
                      <Button variant="outline" size="sm" icon={<Handshake size={16} />} onClick={() => handleCounterClick(proposal)}>Counter-Offer</Button>
                    )}
                    <Button variant="primary" size="sm" icon={<CheckCircle size={16} />} onClick={() => handleAccept(proposal)}>Accept Proposal</Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Counter Offer Modal for Client */}
      <div className={`proposal-panel ${showCounterModal ? 'open' : ''}`} style={{
        position: 'fixed', top: '50%', left: '50%', width: '90%', maxWidth: '500px',
        backgroundColor: 'var(--color-bg-surface)', boxShadow: 'var(--shadow-xl)',
        borderRadius: 'var(--radius-lg)', zIndex: 100,
        transform: showCounterModal ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
        opacity: showCounterModal ? 1 : 0, pointerEvents: showCounterModal ? 'auto' : 'none',
        transition: 'all 0.2s ease-in-out', display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Make a Counter-Offer</h2>
          <button onClick={() => setShowCounterModal(false)} style={{ color: 'var(--color-text-muted)' }}>&times;</button>
        </div>

        {selectedProposal && (
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Freelancer</div>
                <div style={{ fontWeight: 600 }}>{selectedProposal.freelancerName}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Original Bid</div>
                <div style={{ fontWeight: 600, textDecoration: 'line-through' }}>{selectedProposal.bidAmount}</div>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Your Counter-Offer Amount</label>
              <Input 
                type="number" 
                placeholder="Enter new amount" 
                icon={<IndianRupee size={18} />} 
                value={counterAmount}
                onChange={(e) => setCounterAmount(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Message to Freelancer</label>
              <textarea
                className="input-field"
                rows="4"
                placeholder="Explain why you are offering this amount..."
                value={counterMessage}
                onChange={(e) => setCounterMessage(e.target.value)}
              ></textarea>
            </div>
          </div>
        )}

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '1rem', justifyContent: 'flex-end', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '0 0 var(--radius-lg) var(--radius-lg)' }}>
          <Button variant="ghost" onClick={() => setShowCounterModal(false)}>Cancel</Button>
          <Button variant="primary" icon={<Send size={16} />} onClick={submitCounterOffer}>Send Offer</Button>
        </div>
      </div>

      {showCounterModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90, transition: 'opacity 0.2s ease-in-out' }} onClick={() => setShowCounterModal(false)}></div>
      )}
    </div>
  );
}

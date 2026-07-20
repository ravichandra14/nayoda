import React, { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, XCircle, MoreVertical, MessageCircle, IndianRupee, Send, Check, X, AlertCircle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './FreelancerPages.css';

export function Proposals() {
  const { currentUser } = useAuth();
  const [showCounterModal, setShowCounterModal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState(null);

  const [proposalsList, setProposalsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      const data = await api.proposals.list({ freelancerId: currentUser.id });
      setProposalsList(data);
      const projData = await api.projects.list();
      setProjectsList(projData);
    } catch (error) {
      console.error('Failed to load proposals:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const formatRupees = (val) => {
    if (!val) return '₹0';
    const clean = val.replace(/^\$/, '₹');
    return clean.startsWith('₹') ? clean : `₹${clean}`;
  };

  const proposals = proposalsList.map(p => {
    const project = projectsList.find(proj => proj._id === p.projectId);
    
    let statusColor = 'warning';
    let icon = <Clock size={16} />;
    
    if (p.status === 'Accepted' || p.status === 'Hired') {
      statusColor = 'success';
      icon = <CheckCircle size={16} />;
    } else if (p.status === 'Counter-Offered') {
      statusColor = 'info';
      icon = <MessageCircle size={16} />;
    } else if (p.status === 'Rejected') {
      statusColor = 'danger';
      icon = <XCircle size={16} />;
    } else if (p.status === 'Shortlisted') {
      statusColor = 'primary';
      icon = <CheckCircle size={16} />;
    }
    
    return {
      _id: p._id,
      jobTitle: project ? project.title : 'Unknown Project',
      client: project ? project.clientName : 'Unknown Client',
      submitted: p.submitted || 'Just now',
      bid: formatRupees(p.bidAmount),
      status: p.status,
      statusColor,
      icon,
      counterAmount: p.counterAmount ? formatRupees(p.counterAmount) : formatRupees(p.bidAmount),
      counterMessage: p.counterMessage || ''
    };
  });

  const activeProposalsCount = proposals.filter(p => p.status === 'Pending' || p.status === 'Counter-Offered' || p.status === 'Shortlisted').length;
  const hiredCount = proposals.filter(p => p.status === 'Accepted' || p.status === 'Hired').length;
  const totalSubmittedCount = proposals.length;

  const handleReviewCounter = (prop) => {
    setSelectedProposal(prop);
    setShowCounterModal(true);
  };

  const handleAction = async (action) => {
    try {
      if (action === 'Accepted Counter-Offer') {
        await api.proposals.update(selectedProposal._id, { status: 'Hired' });
      } else {
        await api.proposals.update(selectedProposal._id, { status: 'Rejected' });
      }
      alert(`${action} successful!`);
      setShowCounterModal(false);
      loadData();
    } catch (error) {
      alert(`Action failed: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading proposals...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Proposals</h1>
          <p className="page-subtitle">Track the status of your submitted bids and negotiations.</p>
        </div>
        <Button variant="primary">Find More Work</Button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <Card style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>{activeProposalsCount}</div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Active Proposals</div>
        </Card>
        <Card style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-success)' }}>{hiredCount}</div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Hired</div>
        </Card>
        <Card style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>{totalSubmittedCount}</div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Total Submitted</div>
        </Card>
      </div>

      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Job Details</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Date Submitted</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Bid Amount</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Status</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map(prop => (
                <tr key={prop._id} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ fontWeight: 600, marginBottom: '0.25rem', color: 'var(--color-text-base)' }}>{prop.jobTitle}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Client: {prop.client}</div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {prop.submitted}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>
                    {prop.bid}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <Badge variant={prop.statusColor} style={{ gap: '0.25rem' }}>
                      {prop.icon} {prop.status}
                    </Badge>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      {prop.status === 'Counter-Offered' && (
                        <Button variant="primary" size="sm" onClick={() => handleReviewCounter(prop)}>Review Counter</Button>
                      )}
                      <Button variant="ghost" size="sm" style={{ padding: '0.25rem' }}><MoreVertical size={16} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Counter Offer Review Modal */}
      <div className={`proposal-panel ${showCounterModal ? 'open' : ''}`} style={{
        position: 'fixed', top: '50%', left: '50%', width: '90%', maxWidth: '500px',
        backgroundColor: 'var(--color-bg-surface)', boxShadow: 'var(--shadow-xl)',
        borderRadius: 'var(--radius-lg)', zIndex: 100,
        transform: showCounterModal ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
        opacity: showCounterModal ? 1 : 0, pointerEvents: showCounterModal ? 'auto' : 'none',
        transition: 'all 0.2s ease-in-out', display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Review Counter-Offer</h2>
          <button onClick={() => setShowCounterModal(false)} style={{ color: 'var(--color-text-muted)' }}>&times;</button>
        </div>

        {selectedProposal && (
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Your Original Bid</span>
                <span style={{ fontWeight: 600, textDecoration: 'line-through', color: 'var(--color-text-muted)' }}>{selectedProposal.bid}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 500 }}>Client's Counter-Offer</span>
                <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '1.125rem' }}>{selectedProposal.counterAmount}</span>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Message from {selectedProposal.client}</h3>
              <div style={{ padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontStyle: 'italic', fontSize: '0.875rem', lineHeight: 1.5 }}>
                "{selectedProposal.counterMessage}"
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Want to counter back? (Optional)</label>
              <Input type="number" placeholder="Enter new amount" icon={<IndianRupee size={18} />} />
            </div>
          </div>
        )}

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '0 0 var(--radius-lg) var(--radius-lg)', flexWrap: 'wrap' }}>
          <Button variant="ghost" onClick={() => setShowCounterModal(false)}>Cancel</Button>
          <Button variant="danger" icon={<X size={16} />} onClick={() => handleAction('Rejected Counter-Offer')}>Decline</Button>
          <Button variant="outline" icon={<Send size={16} />} onClick={() => handleAction('Sent new Counter-Offer')}>Counter Again</Button>
          <Button variant="primary" icon={<Check size={16} />} onClick={() => handleAction('Accepted Counter-Offer')}>Accept Offer</Button>
        </div>
      </div>

      {showCounterModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90, transition: 'opacity 0.2s ease-in-out' }} onClick={() => setShowCounterModal(false)}></div>
      )}
    </div>
  );
}

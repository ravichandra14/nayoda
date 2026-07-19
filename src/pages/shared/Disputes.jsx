import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldAlert, Award, Calendar, IndianRupee, User, Plus } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './SharedPages.css';

export function Disputes() {
  const { currentUser } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [selectedDisputeId, setSelectedDisputeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Form states for raising dispute
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [activeProjects, setActiveProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [disputeAmount, setDisputeAmount] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const data = await api.disputes.list();
      setDisputes(data);
      if (data.length > 0 && !selectedDisputeId) {
        setSelectedDisputeId(data[0]._id);
      }

      // Load active projects for dropdown
      const projects = await api.projects.list();
      const active = projects.filter(p => p.status === 'In Progress' || p.status === 'Needs Action');
      setActiveProjects(active);
      if (active.length > 0) {
        setSelectedProjectId(active[0]._id);
        setDisputeAmount(active[0].budget);
      }
    } catch (error) {
      console.error('Failed to load disputes data:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDisputeId]);

  const activeDispute = disputes.find(d => d._id === selectedDisputeId) || disputes[0];

  const handleProjectSelect = (e) => {
    const pId = e.target.value;
    setSelectedProjectId(pId);
    const proj = activeProjects.find(p => p._id === pId);
    if (proj) {
      setDisputeAmount(proj.budget);
    }
  };

  const handleRaiseDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProjectId) {
      alert('Please select a project to dispute.');
      return;
    }
    if (!disputeReason.trim()) {
      alert('Please provide a reason for the dispute.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.disputes.create({
        projectId: selectedProjectId,
        amount: disputeAmount,
        description: disputeReason
      });
      alert('Dispute raised successfully! Platform Admin has been notified.');
      setShowRaiseModal(false);
      setDisputeReason('');
      loadData();
    } catch (error) {
      alert(`Failed to raise dispute: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading Arbitration Center...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Platform Arbitration Panel</h1>
          <p className="page-subtitle">Track and review raised dispute cases under platform review.</p>
        </div>
        {activeProjects.length > 0 && (
          <Button 
            variant="primary" 
            onClick={() => setShowRaiseModal(true)} 
            icon={<Plus size={16} />}
          >
            Raise New Dispute
          </Button>
        )}
      </div>

      <div style={{ display: 'flex', flex: 1, gap: '1.5rem', minHeight: 0 }}>
        {/* Disputes List (Left Sidebar) */}
        <div style={{ width: '320px', flexShrink: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {disputes.length === 0 ? (
            <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No disputes active or resolved.
            </Card>
          ) : (
            disputes.map((d) => (
              <div
                key={d._id}
                onClick={() => setSelectedDisputeId(d._id)}
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: selectedDisputeId === d._id ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-surface)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: selectedDisputeId === d._id ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>{d.projectName}</h4>
                  <Badge variant={d.status === 'Resolved' ? 'success' : 'danger'}>
                    {d.status}
                  </Badge>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  <span>Disputed Escrow:</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{d.amount}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dispute Details & Chat Console (Right Panel) */}
        {activeDispute ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowY: 'auto' }}>
            <Card style={{ borderLeft: '4px solid var(--color-danger)', height: 'fit-content' }}>
              <CardHeader style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-danger)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertTriangle size={20} /> Case File Details: {activeDispute.projectName}
                  </h3>
                  <Badge variant={activeDispute.status === 'Resolved' ? 'success' : 'warning'}>
                    {activeDispute.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', fontSize: '0.875rem' }}>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Raised By</div>
                    <div style={{ fontWeight: 600 }}>{activeDispute.raisedBy}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Disputed Escrow Value</div>
                    <div style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{activeDispute.amount}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Date Lodged</div>
                    <div style={{ fontWeight: 600 }}>{activeDispute.date || new Date(activeDispute.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Arbitrator</div>
                    <div style={{ fontWeight: 600 }}>SkillSphere Platform Admin</div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--color-text-base)' }}>Case Narrative Explanation:</h4>
                  <p style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0, fontStyle: 'italic', color: 'var(--color-text-base)' }}>
                    "{activeDispute.description}"
                  </p>
                </div>

                {activeDispute.status === 'Resolved' && (
                  <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem', backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success)', fontWeight: 700, fontSize: '0.95rem' }}>
                      <Award size={20} /> Official Arbitration Verdict
                    </div>
                    <div style={{ fontSize: '0.875rem' }}>
                      <strong>Ruling Allocation Outcome:</strong> <Badge variant="success">{activeDispute.ruling}</Badge>
                    </div>
                    <div style={{ fontSize: '0.875rem', marginTop: '0.25rem', lineHeight: 1.5 }}>
                      <strong>Verdict Explanation:</strong> {activeDispute.verdict}
                    </div>
                  </div>
                )}

                {activeDispute.status === 'Under Review' && (
                  <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem', backgroundColor: 'rgba(245, 158, 11, 0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-warning-dark)' }}>
                    <AlertTriangle size={18} /> This case is currently under active review. The platform administrator is evaluating contract milestone logs. A final decision will be posted shortly.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Card style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              <ShieldAlert size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>Mediation Workspace</h3>
              <p>Select a dispute case on the left, or raise a new dispute to request platform review.</p>
            </Card>
          </div>
        )}
      </div>

      {/* Raise Dispute Modal */}
      {showRaiseModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <form onSubmit={handleRaiseDisputeSubmit} style={{
            backgroundColor: 'var(--color-bg-surface)', padding: '2rem',
            borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '500px',
            boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-danger)' }}>
                <AlertTriangle size={22} /> Request Case Arbitration
              </h2>
              <button 
                type="button"
                onClick={() => setShowRaiseModal(false)}
                disabled={isSubmitting}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--color-text-muted)' }}
              >
                &times;
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
              Enter details below. Submitting raises an official ticket. An administrator will review details and issue a final ruling to release or refund the escrow funds.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="input-group">
                <label className="input-label">Select Active Project</label>
                <select 
                  className="input-field"
                  value={selectedProjectId}
                  onChange={handleProjectSelect}
                  required
                  style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'transparent', color: 'var(--color-text-base)' }}
                >
                  {activeProjects.map(p => (
                    <option key={p._id} value={p._id}>{p.title} (Freelancer: {p.freelancerName || 'N/A'})</option>
                  ))}
                </select>
              </div>

              <Input 
                label="Escrow Disputed Amount (₹)" 
                value={disputeAmount} 
                onChange={(e) => setDisputeAmount(e.target.value)} 
                fullWidth 
                required
              />

              <div className="input-group">
                <label className="input-label">Dispute grievance detail</label>
                <textarea
                  className="input-field"
                  rows="5"
                  placeholder="Provide explicit details concerning deliverables, unresponsive behavior, or missing requirements..."
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  required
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
                type="button"
                variant="outline" 
                onClick={() => setShowRaiseModal(false)}
                disabled={isSubmitting}
                fullWidth
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                variant="primary" 
                isLoading={isSubmitting}
                style={{ backgroundColor: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                fullWidth
              >
                File Dispute
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

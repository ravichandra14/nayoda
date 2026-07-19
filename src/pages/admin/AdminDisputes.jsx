import React, { useState, useEffect } from 'react';
import { AlertTriangle, Award, Scale, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';

export function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [selectedDisputeId, setSelectedDisputeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Resolution states
  const [ruling, setRuling] = useState('Refund to Client');
  const [verdictText, setVerdictText] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  const loadDisputes = async () => {
    try {
      const data = await api.disputes.list();
      setDisputes(data);
      if (data.length > 0 && !selectedDisputeId) {
        setSelectedDisputeId(data[0]._id);
      }
    } catch (error) {
      console.error('Failed to load admin disputes:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDisputes();
  }, [selectedDisputeId]);

  const activeDispute = disputes.find(d => d._id === selectedDisputeId) || disputes[0];

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!activeDispute) return;
    if (!verdictText.trim()) {
      alert('Please enter a verdict explanation for the ruling.');
      return;
    }

    setIsResolving(true);
    try {
      await api.admin.disputes.resolve(activeDispute._id, ruling, verdictText);
      alert('Resolution ruling submitted successfully! The dispute has been settled.');
      setVerdictText('');
      loadDisputes();
    } catch (error) {
      alert(`Failed to resolve dispute: ${error.message}`);
    } finally {
      setIsResolving(false);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading Disputes arbitration board...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem', flexShrink: 0 }}>
        <div>
          <h1 className="page-title">Dispute Arbitration Center</h1>
          <p className="page-subtitle">Moderate open disputes, review contractor claims, and arbitrate final rulings.</p>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: '1.5rem', minHeight: 0 }}>
        {/* Disputes List (Left Sidebar) */}
        <div style={{ width: '320px', flexShrink: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {disputes.length === 0 ? (
            <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No disputes reported on the platform.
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
                  <span>By: {d.raisedBy}</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>{d.amount}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dispute Details & Ruling Console (Right Panel) */}
        {activeDispute ? (
          <div style={{ flex: 1, display: 'flex', gap: '1.5rem', minHeight: 0 }}>
            {/* Case Details */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem', overflowY: 'auto' }}>
              <Card style={{ borderLeft: '4px solid var(--color-danger)' }}>
                <CardHeader style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-danger)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <AlertTriangle size={20} /> Case File: {activeDispute.projectName}
                    </h3>
                    <Badge variant={activeDispute.status === 'Resolved' ? 'success' : 'warning'}>{activeDispute.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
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
                      <div style={{ color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Arbitration Case Status</div>
                      <div style={{ fontWeight: 600 }}>{activeDispute.status}</div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>Filing Explanation Reason:</h4>
                    <p style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, fontStyle: 'italic', color: 'var(--color-text-base)' }}>
                      "{activeDispute.description}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Ruling Actions */}
            <div style={{ width: '400px', display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
              <Card>
                <CardHeader style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Scale size={18} /> Official Ruling Verdict
                  </h3>
                </CardHeader>
                <CardContent style={{ padding: '1.5rem' }}>
                  {activeDispute.status === 'Resolved' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success)', fontWeight: 700, fontSize: '0.95rem' }}>
                          <Award size={20} /> Case Resolved
                        </div>
                        <div style={{ fontSize: '0.85rem' }}>
                          <strong>Allocation Ruling Outcome:</strong> <Badge variant="success">{activeDispute.ruling}</Badge>
                        </div>
                        <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', lineHeight: 1.4 }}>
                          <strong>Arbitration Verdict:</strong> {activeDispute.verdict}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleResolveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div className="input-group">
                        <label className="input-label">Select Resolution Ruling</label>
                        <select 
                          className="input-field"
                          value={ruling}
                          onChange={(e) => setRuling(e.target.value)}
                          style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'transparent', color: 'var(--color-text-base)' }}
                        >
                          <option value="Refund to Client">Refund to Client</option>
                          <option value="Release to Freelancer">Release to Freelancer</option>
                        </select>
                      </div>

                      <div className="input-group">
                        <label className="input-label">Verdict explanation details</label>
                        <textarea
                          className="input-field"
                          rows="6"
                          placeholder="Provide the context and reasoning for your arbitration verdict..."
                          value={verdictText}
                          onChange={(e) => setVerdictText(e.target.value)}
                          required
                          style={{
                            padding: '0.75rem', width: '100%', borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)', outline: 'none', fontSize: '0.85rem',
                            backgroundColor: 'transparent', color: 'var(--color-text-base)', resize: 'vertical'
                          }}
                        ></textarea>
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        isLoading={isResolving}
                        fullWidth
                      >
                        Submit Ruling Verdict
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Card style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              <ShieldAlert size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>Platform Cases</h3>
              <p>Choose an open dispute ticket on the left to review claims and issue rulings.</p>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { IndianRupee, CheckCircle, Clock, AlertTriangle, FileText, Lock } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './ClientPages.css';

export function PaymentEscrow() {
  const { currentUser } = useAuth();
  const [projectsList, setProjectsList] = useState([]);
  const [transactionsList, setTransactionsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState('');

  const loadData = async () => {
    try {
      const projs = await api.projects.list();
      setProjectsList(projs);
      const trans = await api.transactions.list();
      setTransactionsList(trans);
    } catch (error) {
      console.error('Failed to load escrow data:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const clientProjects = projectsList;
  const activeProjects = clientProjects.filter(p => p.status === 'In Progress');

  useEffect(() => {
    if (activeProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(activeProjects[0]._id);
    } else if (clientProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(clientProjects[0]._id);
    }
  }, [clientProjects, activeProjects, selectedProjectId]);

  const project = clientProjects.find(p => p._id === selectedProjectId) || activeProjects[0] || clientProjects[0];
  const transactionHistory = transactionsList;

  // Helper to parse amount strings like "$1,500" into numeric values
  const parseAmount = (amtStr) => {
    if (!amtStr) return 0;
    return parseFloat(amtStr.replace(/[^0-9.]/g, '')) || 0;
  };

  // Calculate top stats dynamically
  let escrowBalance = 0;
  let pendingApprovalsCount = 0;
  let totalPaidYTD = 0;

  clientProjects.forEach(p => {
    if (p.milestones) {
      p.milestones.forEach(m => {
        if (!m.paid) {
          escrowBalance += parseAmount(m.amount);
        } else {
          totalPaidYTD += parseAmount(m.amount);
        }
        if (m.status === 'review') {
          pendingApprovalsCount++;
        }
      });
    }
  });

  const handleReleasePayment = async (milestoneId) => {
    if (!project) return;
    try {
      await api.projects.updateMilestone(project._id, milestoneId, 'approve');
      alert(`Released payment successfully successfully!`);
      loadData();
    } catch (error) {
      alert(`Failed to release payment: ${error.message}`);
    }
  };

  const handleRequestChanges = async (milestoneId) => {
    if (!project) return;
    const feedback = prompt("Please enter instructions on what needs to be changed:");
    if (!feedback) return;

    try {
      await api.projects.updateMilestone(project._id, milestoneId, 'reject', {
        feedbackText: feedback
      });
      alert("Changes requested successfully.");
      loadData();
    } catch (error) {
      alert(`Failed to request changes: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading payment & escrow information...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments & Escrow</h1>
          <p className="page-subtitle">Manage project milestones, release payments, and view transaction history.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <Card className="stat-card" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
          <div className="stat-header">
            <span>Total Escrow Balance</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-accent)' }}><Lock size={20} /></div>
          </div>
          <div>
            <div className="stat-value">₹{escrowBalance.toLocaleString()}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Secured funds for active milestones</div>
          </div>
        </Card>
        
        <Card className="stat-card">
          <div className="stat-header">
            <span>Pending Approvals</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}><Clock size={20} /></div>
          </div>
          <div>
            <div className="stat-value">{pendingApprovalsCount}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Milestones requiring review</div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-header">
            <span>Total Paid</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}><IndianRupee size={20} /></div>
          </div>
          <div>
            <div className="stat-value">₹{totalPaidYTD.toLocaleString()}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Total milestone releases</div>
          </div>
        </Card>
      </div>

      {activeProjects.length > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Select Project:</span>
          <select 
            value={selectedProjectId} 
            onChange={(e) => setSelectedProjectId(e.target.value)}
            style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-base)' }}
          >
            {activeProjects.map(p => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
          </select>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {project ? (
          <Card>
            <CardHeader style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', margin: 0, marginBottom: '0.25rem' }}>Active Project Milestones</h2>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{project.title} • Freelancer: {project.freelancerName || 'N/A'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Total Contract Amount</div>
                  <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{project.budget}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent style={{ padding: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {project.milestones && project.milestones.map((m, idx) => (
                  <div key={m._id} style={{ padding: '1.5rem', borderBottom: idx !== project.milestones.length - 1 ? '1px solid var(--color-border)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: m.status === 'review' ? 'rgba(245, 158, 11, 0.05)' : 'transparent' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: m.paid ? 'var(--color-success)' : 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                        {m.paid ? <CheckCircle size={20} /> : (idx + 1)}
                      </div>
                      <div>
                        <h4 style={{ fontWeight: 600, fontSize: '1.125rem' }}>{m.title}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                          <span style={{ fontWeight: 700, color: 'var(--color-text-base)' }}>{m.amount}</span>
                          <Badge variant={m.paid ? 'success' : m.status === 'review' ? 'warning' : 'neutral'}>
                            {m.paid ? 'Completed' : m.status === 'review' ? 'In Review' : 'Pending'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      {m.paid && <span style={{ color: 'var(--color-success)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={18} /> Paid</span>}
                      {!m.paid && m.status === 'review' && (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <Button variant="outline" onClick={() => handleRequestChanges(m._id)}>Request Changes</Button>
                          <Button variant="primary" onClick={() => handleReleasePayment(m._id)}>Approve & Release Payment</Button>
                        </div>
                      )}
                      {!m.paid && m.status !== 'review' && (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Escrowed</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No active contracts found. Hire a freelancer to view escrow status.
          </Card>
        )}

        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Transactions</h2>
          </CardHeader>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-subtle)' }}>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Date</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Transaction ID</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Type</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Recipient</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Amount</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactionHistory.map(trx => (
                  <tr key={trx._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{trx.date || new Date(trx.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', fontFamily: 'monospace' }}>{trx._id}</td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>{trx.type}</td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>{trx.name}</td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>{trx.amount}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <Badge variant="success" style={{ gap: '0.25rem' }}><CheckCircle size={12} /> {trx.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

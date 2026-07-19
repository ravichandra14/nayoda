import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Users, Briefcase, AlertTriangle, FileText, ArrowRight, Activity, Clock } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';

export function AdminHome() {
  const [stats, setStats] = useState({
    usersCount: 0,
    projectsCount: 0,
    pendingApprovalsCount: 0,
    disputesCount: 0,
  });
  const [pendingProjects, setPendingProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      // Load all projects
      const projects = await api.projects.list();
      // Load all disputes
      const disputes = await api.disputes.list();
      // Load all users
      const users = await api.admin.users.list();

      const pending = projects.filter(p => p.status === 'Pending Approval');

      setPendingProjects(pending);
      setStats({
        usersCount: users.length,
        projectsCount: projects.length,
        pendingApprovalsCount: pending.length,
        disputesCount: disputes.filter(d => d.status === 'Under Review').length
      });
    } catch (error) {
      console.error('Failed to load admin home data:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.admin.projects.approve(id);
      alert('Project approved successfully! It is now active and visible to freelancers.');
      loadData();
    } catch (error) {
      alert(`Approval failed: ${error.message}`);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this project listing?')) return;
    try {
      await api.admin.projects.reject(id);
      alert('Project listing rejected.');
      loadData();
    } catch (error) {
      alert(`Rejection failed: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading Admin Console...</div>;
  }

  const statCards = [
    { title: 'Total Registered Users', value: stats.usersCount, icon: <Users size={22} />, color: 'var(--color-primary)' },
    { title: 'Total Projects Posted', value: stats.projectsCount, icon: <Briefcase size={22} />, color: 'var(--color-accent)' },
    { title: 'Awaiting Approval', value: stats.pendingApprovalsCount, icon: <Clock size={22} />, color: 'var(--color-warning)' },
    { title: 'Open Dispute Cases', value: stats.disputesCount, icon: <AlertTriangle size={22} />, color: 'var(--color-danger)' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Command Center</h1>
          <p className="page-subtitle">Oversee the SkillSphere platform, approve new projects, and monitor disputes.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {statCards.map((stat, index) => (
          <Card key={index} className="stat-card">
            <div className="stat-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>{stat.title}</span>
              <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', color: stat.color, backgroundColor: 'var(--color-bg-subtle)' }}>
                {stat.icon}
              </div>
            </div>
            <div className="stat-value" style={{ fontSize: '2rem', fontWeight: 700 }}>{stat.value}</div>
          </Card>
        ))}
      </div>

      {/* Pending Project Approvals */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={20} color="var(--color-warning)" /> Pending Project Approvals ({pendingProjects.length})
        </h2>

        {pendingProjects.length === 0 ? (
          <Card style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <CheckCircle size={48} style={{ margin: '0 auto 1rem', color: 'var(--color-success)', opacity: 0.8 }} />
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem', fontWeight: 600 }}>All Clear!</h3>
            <p>No projects are currently awaiting approval. Any newly posted listings will appear here.</p>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {pendingProjects.map((project) => (
              <Card key={project._id} style={{ overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, margin: '0 0 0.5rem 0' }}>{project.title}</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      <span>Client: <strong>{project.clientName}</strong></span>
                      <span>•</span>
                      <span>Category: <strong>{project.category}</strong></span>
                      <span>•</span>
                      <span>Budget: <strong style={{ color: 'var(--color-success)' }}>{project.budget}</strong></span>
                      <span>•</span>
                      <span>Type: <strong>{project.paymentType}</strong></span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <Button 
                      variant="outline" 
                      onClick={() => handleReject(project._id)} 
                      style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                      icon={<XCircle size={16} />}
                    >
                      Reject
                    </Button>
                    <Button 
                      variant="primary" 
                      onClick={() => handleApprove(project._id)}
                      icon={<CheckCircle size={16} />}
                    >
                      Approve & Publish
                    </Button>
                  </div>
                </div>

                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Project Description</h4>
                    <p style={{ fontSize: '0.875rem', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap' }}>{project.description}</p>
                  </div>

                  {project.milestones && project.milestones.length > 0 && (
                    <div>
                      <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Funding Milestones ({project.milestones.length})</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                        {project.milestones.map((m, idx) => (
                          <div key={idx} style={{ flex: 1, minWidth: '200px', padding: '0.75rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg-subtle)' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{m.title}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                              <span>Amount: <strong style={{ color: 'var(--color-text-base)' }}>{m.amount}</strong></span>
                              <Badge variant="warning">Mock Escrow Secured</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

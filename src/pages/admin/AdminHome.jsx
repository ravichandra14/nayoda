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

      {/* Project Approvals Summary Card */}
      <Card style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%)', border: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', backgroundColor: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-primary)' }}>
            <FileText size={32} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 0.25rem 0' }}>Project Approvals Queue</h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>
              {stats.pendingApprovalsCount > 0 
                ? `You have ${stats.pendingApprovalsCount} project submission${stats.pendingApprovalsCount !== 1 ? 's' : ''} awaiting moderation.`
                : 'All client project submissions have been reviewed and published.'}
            </p>
          </div>
        </div>

        <a href="/admin/project-approvals">
          <Button variant="primary" icon={<ArrowRight size={18} />}>
            Manage Project Approvals ({stats.pendingApprovalsCount})
          </Button>
        </a>
      </Card>
    </div>
  );
}

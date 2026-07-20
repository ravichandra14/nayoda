import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  Users, 
  IndianRupee, 
  Activity, 
  Star, 
  MapPin, 
  CheckCircle, 
  MessageSquare,
  ArrowRight,
  User,
  FileText
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './ClientPages.css';

function RecentActivityItem({ item }) {
  const [expanded, setExpanded] = useState(false);
  const text = item.text || '';
  const isLong = text.length > 130;
  const displayText = (!expanded && isLong) ? `${text.substring(0, 130)}...` : text;

  return (
    <div style={{ display: 'flex', gap: '1rem', padding: '1.25rem 0', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ color: 'var(--color-primary)', marginTop: '0.25rem', flexShrink: 0 }}>{item.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ 
          fontSize: '0.875rem', 
          lineHeight: 1.5, 
          margin: 0, 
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
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.35rem' }}>{item.time}</div>
      </div>
    </div>
  );
}

export function ClientHome() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [aiTalents, setAiTalents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const projectsData = await api.projects.list({ clientId: currentUser.id });
        setProjects(projectsData);
        const proposalsData = await api.proposals.list();
        setProposals(proposalsData);
        
        try {
          const talentsData = await api.auth.getAITalents();
          setAiTalents(talentsData);
        } catch (err) {
          console.error('Failed to load AI talents:', err.message);
        }
      } catch (error) {
        console.error('Failed to load client data:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading dashboard data...</div>;
  }

  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p._id);
  const clientProposals = proposals.filter(p => clientProjectIds.includes(p.projectId));
  const pendingProposals = clientProposals.filter(p => p.status === 'Pending' || p.status === 'Counter-Offered');

  // Calculate total spent based on paid milestones
  let totalSpentAmount = 0;
  clientProjects.forEach(p => {
    if (p.milestones) {
      p.milestones.forEach(m => {
        if (m.paid) {
          const val = parseFloat(m.amount.replace(/[^0-9.]/g, '')) || 0;
          totalSpentAmount += val;
        }
      });
    }
  });

  const activeProjectsCount = clientProjects.filter(p => p.status === 'In Progress').length;
  const ongoingProjectsCount = clientProjects.filter(p => p.status === 'In Progress' || p.status === 'Needs Action').length;

  const stats = [
    { title: 'Active Projects', value: activeProjectsCount.toString(), icon: <Briefcase size={20} />, trend: 'Ongoing contracts', isPositive: true, path: '/client/projects' },
    { title: 'Pending Proposals', value: pendingProposals.length.toString(), icon: <Users size={20} />, trend: 'Awaiting your review', isPositive: true, path: '/client/proposals' },
    { title: 'Total Spent', value: `₹${totalSpentAmount.toLocaleString()}`, icon: <IndianRupee size={20} />, trend: 'Lifetime spent', isPositive: true, path: '/client/payments' },
    { title: 'Ongoing Projects', value: ongoingProjectsCount.toString(), icon: <Activity size={20} />, trend: 'All on track', isPositive: true, path: '/client/projects' },
  ];

  const recommendedFreelancers = aiTalents.slice(0, 3);

  // Fetch recent activity logs from projects
  const recentActivity = [];
  clientProjects.forEach(p => {
    if (p.logs) {
      p.logs.slice(0, 2).forEach((l, idx) => {
        recentActivity.push({
          id: `${p._id}-${idx}`,
          text: `Project "${p.title}": ${l.text}`,
          time: l.date,
          icon: <CheckCircle size={16} />
        });
      });
    }
  });

  if (recentActivity.length === 0) {
    recentActivity.push(
      { id: 1, text: 'You received new proposals for your listings.', time: '4 hours ago', icon: <Users size={16} /> }
    );
  }


  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {currentUser?.name ? currentUser.name.split(' ')[0] : 'Client'}</h1>
          <p className="page-subtitle">Manage your projects, review proposals, and hire talent.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/client/proposals">
            <Button variant="outline" icon={<FileText size={18} />}>Review Proposals</Button>
          </Link>
          <Link to="/client/post-project">
            <Button variant="primary" icon={<Briefcase size={18} />}>Post a New Project</Button>
          </Link>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
        {stats.map((stat, idx) => (
          <Card 
            key={idx} 
            className="stat-card"
            style={{ cursor: stat.path ? 'pointer' : 'default' }}
            onClick={() => stat.path && navigate(stat.path)}
          >
            <div className="stat-header">
              <span>{stat.title}</span>
              <div className="stat-icon">{stat.icon}</div>
            </div>
            <div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-trend" style={{ color: 'var(--color-text-muted)' }}>
                <span>{stat.trend}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div>
            <div className="section-title">
              <span>🌟 Top Recommended Freelancers</span>
              <Link to="/client/browse" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Browse all <ArrowRight size={14} style={{ verticalAlign: 'middle' }} /></Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {recommendedFreelancers.map(freelancer => (
                <Card key={freelancer._id || freelancer.id} className="freelancer-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                    <div className="freelancer-header" style={{ border: 'none', padding: 0 }}>
                      <div className="freelancer-avatar">
                        {freelancer.avatar ? (
                          <img src={freelancer.avatar} alt={freelancer.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{freelancer.name.substring(0, 2).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="freelancer-info">
                        <h3 className="freelancer-name" style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.25rem', margin: 0 }}>
                          {freelancer.name}
                          <CheckCircle size={14} color="var(--color-success)" />
                        </h3>
                        <div className="freelancer-title">{freelancer.title || 'Freelancer'}</div>
                        <div className="freelancer-stats" style={{ fontSize: '0.8rem' }}>
                          <span className="freelancer-rate">{freelancer.rate || '₹3,500/day'}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                            <Star size={12} fill="#F59E0B" color="#F59E0B" /> {freelancer.rating || '5.0'}
                          </span>
                        </div>
                      </div>
                    </div>
                    {freelancer.aiMatchScore && (
                      <Badge variant="success">{freelancer.aiMatchScore}% Match</Badge>
                    )}
                  </div>

                  {freelancer.aiMatchReason && (
                    <div style={{ 
                      fontSize: '0.8rem', 
                      color: 'var(--color-success)', 
                      backgroundColor: 'rgba(16, 185, 129, 0.05)', 
                      padding: '0.5rem 0.75rem', 
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 500,
                      lineHeight: 1.4
                    }}>
                      🤖 AI Rationale: {freelancer.aiMatchReason}
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    <MapPin size={14} /> {freelancer.location}
                  </div>
                  
                  <div className="freelancer-skills">
                    {freelancer.skills && freelancer.skills.map(skill => (
                      <span key={skill} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto', paddingTop: '1rem' }}>
                    <Button variant="outline" size="sm" fullWidth icon={<MessageSquare size={14} />}>Message</Button>
                    <Button variant="primary" size="sm" fullWidth>Invite to Job</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
          
          <div>
            <div className="section-title">
              <span>Active Job Listings requiring your attention</span>
            </div>
            {clientProjects.filter(p => p.status === 'Open').length === 0 ? (
              <Card style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <p style={{ marginBottom: '1rem' }}>You don't have any open job listings right now.</p>
                <Link to="/client/post-project">
                  <Button variant="outline" size="sm">Post a New Job</Button>
                </Link>
              </Card>
            ) : (
              clientProjects.filter(p => p.status === 'Open').map(proj => {
                const projProposalsCount = proposals.filter(p => p.projectId === proj._id).length;
                return (
                  <Card key={proj._id} style={{ marginBottom: '1.5rem' }}>
                    <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ fontWeight: 600, fontSize: '1.125rem' }}>{proj.title}</h4>
                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>Posted {new Date(proj.createdAt || Date.now()).toLocaleDateString()} • {proj.paymentType} ({proj.budget})</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: '1.25rem' }}>{projProposalsCount}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Total Proposals</div>
                      </div>
                    </div>
                    <div style={{ padding: '1rem 1.5rem', backgroundColor: 'var(--color-bg-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.875rem' }}>
                        {projProposalsCount > 0 
                          ? "You have candidates matching your requirements." 
                          : "Awaiting incoming freelancer proposals."}
                      </span>
                      <Link to="/client/proposals">
                        <Button variant="outline" size="sm" disabled={projProposalsCount === 0}>Review Proposals</Button>
                      </Link>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        <div>
          <Card>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, margin: 0 }}>Recent Activity</h3>
            </div>
            <div style={{ padding: '0 1.5rem', maxHeight: '420px', overflowY: 'auto' }}>
              {recentActivity.map(item => (
                <RecentActivityItem key={item.id} item={item} />
              ))}
            </div>
            <div style={{ padding: '1rem', textAlign: 'center' }}>
              <Button variant="ghost" size="sm">View all activity</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

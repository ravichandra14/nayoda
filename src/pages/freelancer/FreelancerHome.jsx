import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BadgeCheck, 
  Eye, 
  FileText, 
  IndianRupee, 
  Award, 
  TrendingUp, 
  ArrowRight,
  Clock,
  MapPin,
  Star,
  Bell
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './FreelancerPages.css';

export function FreelancerHome() {
  const { currentUser } = useAuth();
  const [proposalsList, setProposalsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [transactionsList, setTransactionsList] = useState([]);
  const [notificationsList, setNotificationsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const propsData = await api.proposals.list({ freelancerId: currentUser.id });
        setProposalsList(propsData);
        
        const projData = await api.projects.list({ status: 'Open' });
        setProjectsList(projData);

        try {
          const aiData = await api.projects.getAIRecommendations();
          setAiRecommendations(aiData);
        } catch (err) {
          console.error('Failed to load AI recommendations:', err.message);
        }

        const transData = await api.transactions.list();
        setTransactionsList(transData);

        const notifData = await api.notifications.list();
        setNotificationsList(notifData);
      } catch (error) {
        console.error('Failed to load freelancer dashboard data:', error.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentUser) {
      loadHomeData();
    }
  }, [currentUser]);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading freelancer dashboard...</div>;
  }

  const activeProposalsCount = proposalsList.filter(p => p.status === 'Pending' || p.status === 'Counter-Offered').length;
  
  // Calculate total earned dynamically
  let earnings = 0;
  transactionsList.forEach(t => {
    if (t.type === 'Milestone Release') {
      const val = parseFloat(t.amount.replace(/[^0-9.]/g, '')) || 0;
      earnings += val;
    }
  });

  const stats = [
    { title: 'Profile Views', value: '1,245', icon: <Eye size={20} />, trend: '+12%', isPositive: true },
    { title: 'Active Proposals', value: activeProposalsCount.toString(), icon: <FileText size={20} />, trend: 'In review/negotiation', isPositive: true },
    { title: 'Total Earned', value: `₹${earnings.toLocaleString()}`, icon: <IndianRupee size={20} />, trend: '+15% lifetime', isPositive: true },
    { title: 'Job Success Rate', value: '98%', icon: <Award size={20} />, trend: '+1% rating', isPositive: true },
  ];

  // Recommended open projects (AI-recommended list)
  const recommendedProjects = aiRecommendations.length > 0 ? aiRecommendations.slice(0, 3) : projectsList.slice(0, 3);

  // Dynamic notifications from db
  const notifications = notificationsList.slice(0, 3);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {currentUser?.name ? currentUser.name.split(' ')[0] : 'Freelancer'} 
            <BadgeCheck className="verification-badge" size={24} />
          </h1>
          <p className="page-subtitle">Here's what's happening with your freelance business today.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="outline" icon={<Eye size={18} />}>View Profile</Button>
          <Link to="/freelancer/browse">
            <Button variant="primary">Find Work</Button>
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <Card key={idx} className="stat-card">
            <div className="stat-header">
              <span>{stat.title}</span>
              <div className="stat-icon">{stat.icon}</div>
            </div>
            <div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-trend ${stat.isPositive ? 'trend-up' : 'trend-down'}`}>
                <TrendingUp size={14} />
                <span>{stat.trend} this month</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="trending-banner">
        <div className="trending-content">
          <h3>🚀 Trending Skills in your Area</h3>
          <p>Clients are actively looking for these skills right now.</p>
          <div className="trending-tags">
            <span className="trending-tag">React Native</span>
            <span className="trending-tag">AI Integration</span>
            <span className="trending-tag">Figma</span>
          </div>
        </div>
        <Button variant="secondary" style={{ backgroundColor: 'white', color: 'var(--color-primary)' }}>
          Update Profile
        </Button>
      </div>

      <div className="dashboard-grid">
        <div>
          <div className="section-title">
            <span>✨ AI-Recommended Projects</span>
            <Link to="/freelancer/browse" style={{ fontSize: '0.875rem', fontWeight: 500 }}>View all <ArrowRight size={14} style={{ verticalAlign: 'middle' }} /></Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recommendedProjects.map(project => (
              <Card key={project._id} className="gig-card" hoverable>
                <div className="gig-header">
                  <h3 className="gig-title">{project.title}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                    <div className="gig-budget">{project.budget}</div>
                    {project.aiMatchScore && (
                      <Badge variant="success">{project.aiMatchScore}% Match</Badge>
                    )}
                  </div>
                </div>
                 <div className="gig-meta">
                  <span className="meta-item"><FileText size={14} /> {project.paymentType || project.type}</span>
                  <span className="meta-item"><Clock size={14} /> {project.duration || 'Flexible'}</span>
                  <span className="meta-item"><MapPin size={14} /> {project.location}</span>
                </div>
                <div className="gig-tags">
                  {project.tags && project.tags.map(tag => (
                    <span key={tag} className="gig-tag">{tag}</span>
                  ))}
                </div>

                {project.aiMatchReason && (
                  <div style={{ 
                    fontSize: '0.8rem', 
                    color: 'var(--color-success)', 
                    backgroundColor: 'rgba(16, 185, 129, 0.05)', 
                    padding: '0.5rem 0.75rem', 
                    borderRadius: 'var(--radius-sm)',
                    marginTop: '0.5rem',
                    fontWeight: 500,
                    lineHeight: 1.4
                  }}>
                    🤖 AI Reasoning: {project.aiMatchReason}
                  </div>
                )}

                <div className="gig-footer">
                  <div className="client-info">
                    <span className="client-rating"><Star size={14} fill="currentColor" /> {project.clientRating || '5.0'}</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>• {new Date(project.createdAt || Date.now()).toLocaleDateString()}</span>
                  </div>
                  <Link to={`/freelancer/browse/${project._id}`}>
                    <Button variant="primary" size="sm">Apply Now</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <div className="section-title">
            <span>Recent Notifications</span>
          </div>
          <Card>
            <div style={{ padding: '0 1.5rem' }}>
              {notifications.map(notif => (
                <div key={notif._id} className="feed-item">
                  <div className="feed-icon" style={{ 
                    color: notif.type === 'success' ? 'var(--color-success)' : 
                           notif.type === 'info' ? 'var(--color-info)' : 'var(--color-primary)' 
                  }}>
                    <Bell size={18} />
                  </div>
                  <div className="feed-content">
                    <h4>{notif.title}</h4>
                    <p>{notif.message}</p>
                    <div className="feed-time">{notif.time || new Date(notif.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', textAlign: 'center' }}>
              <Link to="/freelancer/notifications" style={{ fontSize: '0.875rem', fontWeight: 500 }}>View all notifications</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

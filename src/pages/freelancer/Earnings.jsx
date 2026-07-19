import React, { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, Download, Eye, Award, BarChart2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './FreelancerPages.css';

export function Earnings() {
  const { currentUser } = useAuth();
  const [transactionsList, setTransactionsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadEarnings = async () => {
      try {
        const trans = await api.transactions.list();
        setTransactionsList(trans);
        const projects = await api.projects.list();
        setProjectsList(projects);
      } catch (error) {
        console.error('Failed to load earnings analytics:', error.message);
      } finally {
        setIsLoading(false);
      }
    };
    loadEarnings();
  }, []);

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading earnings & analytics...</div>;
  }

  // Calculate dynamic statistics
  let totalEarned = 0;
  transactionsList.forEach(t => {
    if (t.type === 'Milestone Release') {
      const amt = parseFloat(t.amount.replace(/[^0-9.]/g, '')) || 0;
      totalEarned += amt;
    }
  });

  let pendingPayout = 0;
  const freelancerProjects = projectsList.filter(p => p.freelancerId === currentUser?.id);
  freelancerProjects.forEach(p => {
    if (p.milestones) {
      p.milestones.forEach(m => {
        const amt = parseFloat(m.amount.replace(/[^0-9.]/g, '')) || 0;
        if (m.status === 'review' || (m.status === 'pending' && !m.paid)) {
          pendingPayout += amt;
        }
      });
    }
  });

  // Base fallback if they are new or have zero transactions
  let availableToWithdraw = Math.round(totalEarned * 0.10);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Earnings & Analytics</h1>
          <p className="page-subtitle">Track your revenue, profile views, and success rate.</p>
        </div>
        <Button variant="outline" icon={<Download size={18} />}>Download Report</Button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '2rem' }}>
        <Card className="stat-card">
          <div className="stat-header">
            <span>Total Earned</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}><IndianRupee size={20} /></div>
          </div>
          <div>
            <div className="stat-value">₹{totalEarned.toLocaleString()}</div>
            <div className="stat-trend trend-up">Lifetime earnings</div>
          </div>
        </Card>
        
        <Card className="stat-card">
          <div className="stat-header">
            <span>Pending Payout</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' }}><IndianRupee size={20} /></div>
          </div>
          <div>
            <div className="stat-value">₹{pendingPayout.toLocaleString()}</div>
            <div className="stat-trend" style={{ color: 'var(--color-text-muted)' }}>From active milestones</div>
          </div>
        </Card>
        
        <Card className="stat-card">
          <div className="stat-header">
            <span>Available to Withdraw</span>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-accent)' }}><IndianRupee size={20} /></div>
          </div>
          <div>
            <div className="stat-value">₹{availableToWithdraw.toLocaleString()}</div>
            <Button variant="primary" size="sm" style={{ marginTop: '0.5rem' }}>Withdraw Now</Button>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Monthly Revenue</h3>
            <select style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-base)' }}>
              <option>This Year</option>
              <option>Last Year</option>
            </select>
          </div>
          <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', gap: '2%', paddingBottom: '2rem', position: 'relative' }}>
            {/* Mock Chart */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '2rem', height: '1px', backgroundColor: 'var(--color-border)' }}></div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '6rem', height: '1px', backgroundColor: 'var(--color-border)', opacity: 0.5 }}></div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '10rem', height: '1px', backgroundColor: 'var(--color-border)', opacity: 0.5 }}></div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: '14rem', height: '1px', backgroundColor: 'var(--color-border)', opacity: 0.5 }}></div>
            
            {/* Bars */}
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => {
              const height = [40, 60, 45, 80, 55, 75, 90, 65, 85, 100, 30, 10][i];
              return (
                <div key={month} style={{ flex: 1, height: `₹${height}%`, backgroundColor: 'var(--color-accent)', borderRadius: '4px 4px 0 0', position: 'relative', zIndex: 10, transition: 'height 0.5s ease-out' }}>
                  <div style={{ position: 'absolute', bottom: '-1.5rem', left: '50%', transform: 'translateX(-50%)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{month}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Profile Analytics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}><Eye size={16} /></div>
                  <div>
                    <div style={{ fontWeight: 500 }}>Profile Views</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Last 30 days</div>
                  </div>
                </div>
                <div style={{ fontWeight: 600 }}>1,245 <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 400 }}>+12%</span></div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}><Award size={16} /></div>
                  <div>
                    <div style={{ fontWeight: 500 }}>Success Rate</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Lifetime</div>
                  </div>
                </div>
                <div style={{ fontWeight: 600 }}>98% <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 400 }}>+1%</span></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)' }}><BarChart2 size={16} /></div>
                  <div>
                    <div style={{ fontWeight: 500 }}>Conversion Rate</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Proposals to hires</div>
                  </div>
                </div>
                <div style={{ fontWeight: 600 }}>18.5% <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)', fontWeight: 400 }}>-2%</span></div>
              </div>
            </div>
          </Card>
          
          <Card style={{ padding: '1.5rem', flex: 1 }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Top Earning Skills</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  <span>React.js</span>
                  <span style={{ fontWeight: 500 }}>₹6,500</span>
                </div>
                <div style={{ height: '6px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '52%', height: '100%', backgroundColor: 'var(--color-primary)' }}></div>
                </div>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  <span>Node.js</span>
                  <span style={{ fontWeight: 500 }}>₹4,200</span>
                </div>
                <div style={{ height: '6px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '34%', height: '100%', backgroundColor: 'var(--color-accent)' }}></div>
                </div>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  <span>UI/UX Design</span>
                  <span style={{ fontWeight: 500 }}>₹1,750</span>
                </div>
                <div style={{ height: '6px', backgroundColor: 'var(--color-bg-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '14%', height: '100%', backgroundColor: 'var(--color-info)' }}></div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  ShieldCheck, 
  Sparkles, 
  IndianRupee, 
  Users, 
  Star, 
  ArrowRight, 
  CheckCircle2, 
  Code, 
  Layers, 
  Smartphone, 
  Cpu, 
  PenTool, 
  BarChart, 
  Moon, 
  Sun, 
  Lock,
  Clock,
  Zap,
  Globe
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

export function LandingPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [theme, setTheme] = useState(document.documentElement.getAttribute('data-theme') || 'light');

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const categories = [
    { title: 'Web & Full Stack', icon: <Code size={24} />, count: '1,240 Open Jobs', tag: 'Web Development' },
    { title: 'AI & Machine Learning', icon: <Cpu size={24} />, count: '450 Open Jobs', tag: 'AI & Machine Learning' },
    { title: 'Mobile App Dev', icon: <Smartphone size={24} />, count: '890 Open Jobs', tag: 'Mobile Apps' },
    { title: 'UI/UX & Design', icon: <PenTool size={24} />, count: '670 Open Jobs', tag: 'Design & Creative' },
    { title: 'Data & Analytics', icon: <BarChart size={24} />, count: '320 Open Jobs', tag: 'Data & Analytics' },
    { title: 'DevOps & Cloud', icon: <Layers size={24} />, count: '510 Open Jobs', tag: 'DevOps' },
  ];

  const testimonials = [
    {
      quote: "SkillSphere made hiring an expert React Native developer effortless. The milestone escrow feature gave us complete confidence.",
      author: "Priya Sharma",
      role: "CTO, TechPulse India",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
    },
    {
      quote: "As a freelance full-stack engineer, I love the transparent proposals and guaranteed payouts in ₹. My monthly earnings doubled!",
      author: "Rohan Verma",
      role: "Senior Full Stack Freelancer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
    },
    {
      quote: "The AI matching algorithm suggested perfect candidates within minutes of posting our MVP project. Incredible platform!",
      author: "Vikram Mehta",
      role: "Founder, InnovateLabs",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
    }
  ];

  return (
    <div className="landing-container animate-fade-in">
      {/* Top Navbar */}
      <nav className="landing-navbar">
        <Link to="/" className="landing-brand">
          <Briefcase size={28} color="var(--color-primary)" />
          <span>SkillSphere</span>
        </Link>

        <ul className="landing-nav-links">
          <li><a href="#features" className="landing-nav-link">Features</a></li>
          <li><a href="#categories" className="landing-nav-link">Categories</a></li>
          <li><a href="#how-it-works" className="landing-nav-link">How It Works</a></li>
          <li><a href="#testimonials" className="landing-nav-link">Testimonials</a></li>
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            onClick={toggleTheme} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-text-base)', 
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center'
            }}
            aria-label="Toggle dark mode"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {currentUser ? (
            <Button 
              variant="primary" 
              onClick={() => navigate(currentUser.role === 'client' ? '/client' : '/freelancer')}
            >
              Go to Dashboard
            </Button>
          ) : (
            <>
              <Link to="/auth/login">
                <Button variant="ghost">Log In</Button>
              </Link>
              <Link to="/auth/register">
                <Button variant="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-badge-pill">
          <Sparkles size={16} /> Powered by AI Skill Matching & Milestone Escrow
        </div>

        <h1 className="hero-title">
          Connect with Top 1% Talent & Land High-Paying Projects
        </h1>

        <p className="hero-subtitle">
          SkillSphere is India's premier freelance workspace platform. Hire verified experts or find top client projects with 100% secure escrow payments and instant payouts in ₹.
        </p>

        <div className="hero-cta-group">
          {currentUser ? (
            <Button 
              className="btn-hero-primary"
              onClick={() => navigate(currentUser.role === 'client' ? '/client/post-project' : '/freelancer/browse')}
            >
              {currentUser.role === 'client' ? 'Post a New Project' : 'Explore Open Projects'} <ArrowRight size={18} />
            </Button>
          ) : (
            <>
              <Link to="/auth/register?role=client">
                <button className="btn-hero-primary">
                  Hire Top Talent <ArrowRight size={18} />
                </button>
              </Link>
              <Link to="/auth/register?role=freelancer">
                <button className="btn-hero-secondary">
                  Earn as a Freelancer
                </button>
              </Link>
            </>
          )}
        </div>

        {/* Stats Banner */}
        <div className="stats-banner">
          <div className="stat-item">
            <div className="stat-number">10,000+</div>
            <div className="stat-label">Active Professionals</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">₹5 Cr+</div>
            <div className="stat-label">Paid via Escrow</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">99.8%</div>
            <div className="stat-label">On-Time Completion</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">4.9 ★</div>
            <div className="stat-label">Average Client Rating</div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section id="categories" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Explore Opportunities</span>
          <h2 className="section-heading">Popular Project Categories</h2>
          <p className="section-subheading">
            Whether you need custom web applications, AI models, or mobile apps, find vetted specialists across all tech verticals.
          </p>
        </div>

        <div className="features-grid">
          {categories.map((cat, idx) => (
            <div 
              key={idx} 
              className="feature-card" 
              style={{ cursor: 'pointer' }}
              onClick={() => navigate('/freelancer/browse')}
            >
              <div className="feature-icon-wrapper">
                {cat.icon}
              </div>
              <h3>{cat.title}</h3>
              <p style={{ margin: '0.5rem 0' }}>{cat.count}</p>
              <div style={{ color: 'var(--color-primary)', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Browse jobs <ArrowRight size={14} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="landing-section" style={{ backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-lg)' }}>
        <div className="section-header-center">
          <span className="section-tag">Built for Excellence</span>
          <h2 className="section-heading">Why Businesses & Freelancers Choose Us</h2>
          <p className="section-subheading">
            Enterprise-grade security, transparent milestone tracking, and AI candidate matching designed for seamless collaboration.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <ShieldCheck size={26} />
            </div>
            <h3>100% Escrow Protection</h3>
            <p>Clients fund milestones upfront. Payments are safely held in escrow and released only when work is reviewed and approved.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Sparkles size={26} />
            </div>
            <h3>AI Match Engine</h3>
            <p>Smart algorithms match freelancer skill sets directly against client project requirements for high match accuracy.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <IndianRupee size={26} />
            </div>
            <h3>Direct Rupee Payouts</h3>
            <p>Seamless currency localization in ₹. Instant bank transfers, wallet payouts, and zero hidden exchange conversion fees.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Star size={26} />
            </div>
            <h3>Verified Project Ratings</h3>
            <p>Transparent individual project ratings and client reviews automatically computed to highlight top talent reputation.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="landing-section">
        <div className="section-header-center">
          <span className="section-tag">Simple Workflow</span>
          <h2 className="section-heading">How SkillSphere Works</h2>
          <p className="section-subheading">Four easy steps to launch your project or start earning.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <div style={{ color: 'var(--color-primary)', marginBottom: '0.75rem' }}><Briefcase size={28} /></div>
            <h3 className="step-title">Post a Job or Browse</h3>
            <p className="step-desc">Clients publish project specifications; freelancers explore active listings tailored to their skills.</p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <div style={{ color: 'var(--color-primary)', marginBottom: '0.75rem' }}><Zap size={28} /></div>
            <h3 className="step-title">Proposals & Negotiation</h3>
            <p className="step-desc">Receive competitive bids, evaluate AI match scores, and negotiate custom milestone terms.</p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <div style={{ color: 'var(--color-primary)', marginBottom: '0.75rem' }}><Lock size={28} /></div>
            <h3 className="step-title">Fund Escrow & Work</h3>
            <p className="step-desc">Clients deposit milestone funds securely. Freelancers deliver project assets with real-time logs.</p>
          </div>

          <div className="step-card">
            <span className="step-number">04</span>
            <div style={{ color: 'var(--color-primary)', marginBottom: '0.75rem' }}><CheckCircle2 size={28} /></div>
            <h3 className="step-title">Approve & Release</h3>
            <p className="step-desc">Client reviews deliverables, approves milestone release, and both parties leave rating feedback.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="landing-section" style={{ backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-lg)' }}>
        <div className="section-header-center">
          <span className="section-tag">User Stories</span>
          <h2 className="section-heading">Loved by Clients & Freelancers</h2>
          <p className="section-subheading">Here is what professionals across India say about working on SkillSphere.</p>
        </div>

        <div className="testimonials-grid">
          {testimonials.map((item, idx) => (
            <div key={idx} className="testimonial-card">
              <p className="testimonial-quote">"{item.quote}"</p>
              <div className="testimonial-author">
                <img src={item.avatar} alt={item.author} className="author-avatar" />
                <div className="author-info">
                  <h4>{item.author}</h4>
                  <span>{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="landing-section">
        <div className="cta-banner">
          <h2>Ready to Transform the Way You Work?</h2>
          <p>Join thousands of businesses and freelancers collaborating securely on SkillSphere today.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/auth/register?role=client">
              <Button size="lg" style={{ backgroundColor: 'white', color: 'var(--color-primary)', fontWeight: 700 }}>
                Hire Top Talent
              </Button>
            </Link>
            <Link to="/auth/register?role=freelancer">
              <Button size="lg" variant="outline" style={{ borderColor: 'white', color: 'white', fontWeight: 600 }}>
                Find Freelance Work
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-col" style={{ minWidth: '220px' }}>
            <div className="landing-brand" style={{ marginBottom: '1rem' }}>
              <Briefcase size={24} color="var(--color-primary)" />
              <span>SkillSphere</span>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>
              India's leading freelance marketplace with AI matching, milestone escrow protection, and verified ratings.
            </p>
          </div>

          <div className="footer-col">
            <h4>For Clients</h4>
            <ul>
              <li><Link to="/auth/register?role=client">Post a Job</Link></li>
              <li><Link to="/auth/login">Browse Freelancers</Link></li>
              <li><a href="#features">Payment Escrow</a></li>
              <li><a href="#how-it-works">Enterprise Solutions</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>For Freelancers</h4>
            <ul>
              <li><Link to="/freelancer/browse">Find Projects</Link></li>
              <li><Link to="/auth/register?role=freelancer">Create Profile</Link></li>
              <li><a href="#features">Direct Payouts</a></li>
              <li><a href="#categories">Top Categories</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><a href="#features">Security & Escrow</a></li>
              <li><a href="#testimonials">Reviews & Ratings</a></li>
              <li><Link to="/auth/login">Support & Help</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} SkillSphere Platform Inc. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Escrow Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Briefcase, 
  Home, 
  Search, 
  FileText, 
  MessageSquare, 
  TrendingUp, 
  Calendar, 
  Settings, 
  Bell, 
  AlertTriangle,
  CreditCard,
  User,
  X
} from 'lucide-react';
import './Sidebar.css';

export function Sidebar({ role, isOpen, onClose }) {
  const freelancerLinks = [
    { name: 'Dashboard', path: '/freelancer', icon: <Home size={20} /> },
    { name: 'Find Projects', path: '/freelancer/browse', icon: <Search size={20} /> },
    { name: 'My Proposals', path: '/freelancer/proposals', icon: <FileText size={20} /> },
    { name: 'Active Projects', path: '/freelancer/projects', icon: <Briefcase size={20} /> },
    { name: 'Earnings', path: '/freelancer/earnings', icon: <TrendingUp size={20} /> },
    { name: 'Availability', path: '/freelancer/availability', icon: <Calendar size={20} /> },
    { name: 'Disputes', path: '/freelancer/disputes', icon: <AlertTriangle size={20} /> },
  ];

  const clientLinks = [
    { name: 'Dashboard', path: '/client', icon: <Home size={20} /> },
    { name: 'Find Freelancers', path: '/client/browse', icon: <Search size={20} /> },
    { name: 'Post Project', path: '/client/post-project', icon: <Briefcase size={20} /> },
    { name: 'Review Proposals', path: '/client/proposals', icon: <FileText size={20} /> },
    { name: 'My Projects', path: '/client/projects', icon: <Briefcase size={20} /> },
    { name: 'Payments & Escrow', path: '/client/payments', icon: <CreditCard size={20} /> },
    { name: 'Disputes', path: '/client/disputes', icon: <AlertTriangle size={20} /> },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: <Home size={20} /> },
    { name: 'Project Approvals', path: '/admin/project-approvals', icon: <FileText size={20} /> },
    { name: 'User Management', path: '/admin/users', icon: <User size={20} /> },
    { name: 'Disputes', path: '/admin/disputes', icon: <AlertTriangle size={20} /> },
  ];

  const links = role === 'freelancer' ? freelancerLinks : (role === 'client' ? clientLinks : adminLinks);

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose}></div>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-logo">
            <Briefcase size={28} className="brand-icon" />
            <span>SkillSphere</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {links.map((link) => (
              <li key={link.name} className="nav-item">
                <NavLink 
                  to={link.path} 
                  end={link.path === '/freelancer' || link.path === '/client' || link.path === '/admin'}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <ul className="nav-list">
            <li className="nav-item">
              <NavLink to={`/${role}/settings`} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <Settings size={20} />
                <span>Settings</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
}

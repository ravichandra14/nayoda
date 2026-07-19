import React, { useState } from 'react';
import { Menu, Search, Bell, User, Moon, Sun, ChevronDown, LogOut, Settings } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

export function Header({ toggleSidebar, role }) {
  const { currentUser, logout } = useAuth();
  const [theme, setTheme] = useState(document.documentElement.getAttribute('data-theme') || 'light');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  if (!currentUser) return null;

  const displayName = currentUser.role === 'client' ? (currentUser.companyName || currentUser.name || 'Client') : (currentUser.name || 'Freelancer');
  const nameParts = (currentUser.name || 'User').split(' ');
  const shortName = currentUser.role === 'client' ? (currentUser.companyName || currentUser.name || 'Client') : nameParts[0] + ' ' + (nameParts[1] ? nameParts[1][0] + '.' : '');

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <div className="search-bar">
          <Search size={20} className="search-icon" />
          <input type="text" placeholder="Search..." className="search-input" />
        </div>
      </div>
      
      <div className="header-right">
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <div className="notification-wrapper">
          <button className="icon-btn">
            <Bell size={20} />
            <span className="badge-indicator"></span>
          </button>
        </div>
        
        <div className="profile-dropdown-container">
          <button className="profile-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div className="avatar" style={{ overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt={currentUser.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <User size={20} />
              )}
            </div>
            <span className="user-name">{shortName}</span>
            <ChevronDown size={16} className={`chevron ${dropdownOpen ? 'open' : ''}`} />
          </button>
          
          {dropdownOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <strong>{displayName}</strong>
                <span className="user-role">{currentUser.role === 'freelancer' ? 'Freelancer' : 'Client'}</span>
              </div>
              <div className="dropdown-divider"></div>
              <Link to={`/${role}/settings`} className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                <Settings size={16} /> Profile Settings
              </Link>
              <button className="dropdown-item text-danger" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import React, { useState, useEffect } from 'react';
import { Camera, Plus, Trash2, Upload, Briefcase, MapPin, FileText, CheckCircle, Lock, Shield } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import './FreelancerPages.css';

export function ProfileBuilder() {
  const { currentUser, refreshUser } = useAuth();
  
  // Fields state
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [title, setTitle] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  
  // Resume state
  const [resume, setResume] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [isUploadingResume, setIsUploadingResume] = useState(false);

  // Portfolio projects state
  const [portfolio, setPortfolio] = useState([]);
  const [projTitle, setProjTitle] = useState('');
  const [projLink, setProjLink] = useState('');
  const [projDesc, setProjDesc] = useState('');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Sync state with currentUser on load
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setLocation(currentUser.location || '');
      setBio(currentUser.bio || '');
      setAvatar(currentUser.avatar || '');
      setTitle(currentUser.title || '');
      setHourlyRate(currentUser.hourlyRate || '₹1,500/hr');
      setCompanyName(currentUser.companyName || '');
      setSkills(currentUser.skills || []);
      setResume(currentUser.resume || '');
      setResumeName(currentUser.resumeName || '');
      setPortfolio(currentUser.portfolio || []);
    }
  }, [currentUser]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadRes = await api.upload(file);
      setAvatar(uploadRes.url || uploadRes.name);
      alert('Avatar uploaded successfully!');
    } catch (error) {
      alert(`Avatar upload failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploadingResume(true);
    try {
      const uploadRes = await api.upload(file);
      setResume(uploadRes.url);
      setResumeName(uploadRes.name || file.name);
      alert('Resume uploaded successfully via Cloudinary!');
    } catch (error) {
      alert(`Resume upload failed: ${error.message}`);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleRemoveResume = () => {
    setResume('');
    setResumeName('');
  };

  const handleAddPortfolioProject = () => {
    if (!projTitle.trim()) {
      alert('Please enter a project title.');
      return;
    }
    const newProj = {
      title: projTitle.trim(),
      link: projLink.trim() || '#',
      description: projDesc.trim()
    };
    setPortfolio([...portfolio, newProj]);
    setProjTitle('');
    setProjLink('');
    setProjDesc('');
  };

  const handleRemovePortfolioProject = (indexToRemove) => {
    setPortfolio(portfolio.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        name,
        location,
        bio,
        avatar,
        title,
        hourlyRate,
        companyName,
        skills,
        resume,
        resumeName,
        portfolio
      };
      await api.auth.updateProfile(payload);
      await refreshUser();
      alert('Profile updated successfully!');
    } catch (error) {
      alert(`Failed to save profile: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Please fill out all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('New password and confirm password do not match.');
      return;
    }
    if (newPassword.length < 6) {
      alert('New password must be at least 6 characters long.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.auth.changePassword({ currentPassword, newPassword });
      alert('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      alert(`Failed to update password: ${error.message}`);
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!currentUser) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading user details...</div>;
  }

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">Update your profile parameters to look professional to counterparts.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <h2 className="section-title" style={{ margin: 0 }}>Basic Information</h2>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ 
                  width: '120px', height: '120px', borderRadius: '50%', 
                  backgroundColor: 'var(--color-bg-subtle)', border: '2px dashed var(--color-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden', position: 'relative'
                }}>
                  {avatar ? (
                    <img src={avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '2rem', color: 'var(--color-text-muted)' }}>{getInitials(name)}</span>
                  )}
                  {isUploading && (
                    <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem' }}>
                      Uploading...
                    </div>
                  )}
                </div>
                <label className="button button-outline button-sm" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                  <Camera size={14} /> Upload Image
                  <input type="file" onChange={handleAvatarUpload} accept="image/*" style={{ display: 'none' }} />
                </label>
              </div>
              
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '250px' }}>
                <Input 
                  label="Display Name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  fullWidth 
                />
                
                {currentUser.role === 'freelancer' ? (
                  <>
                    <Input 
                      label="Professional Title" 
                      placeholder="e.g. Senior Full Stack Engineer" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                    />
                    <Input 
                      label="Hourly Salary / Rate (₹)" 
                      placeholder="e.g. ₹1,800/hr" 
                      value={hourlyRate} 
                      onChange={(e) => setHourlyRate(e.target.value)} 
                    />
                  </>
                ) : (
                  <Input 
                    label="Company Name" 
                    placeholder="e.g. TechCorp Inc." 
                    value={companyName} 
                    onChange={(e) => setCompanyName(e.target.value)} 
                  />
                )}

                <Input 
                  label="Location" 
                  placeholder="e.g. San Francisco, CA" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                />

                <div className="input-group">
                  <label className="input-label">Biography / About</label>
                  <textarea 
                    className="input-field" 
                    rows="4" 
                    placeholder="Write a brief professional description..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Freelancer Specifics: Skills Editor */}
        {currentUser.role === 'freelancer' && (
          <Card>
            <CardHeader>
              <h2 className="section-title" style={{ margin: 0 }}>Professional Skills</h2>
            </CardHeader>
            <CardContent>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <Input 
                    placeholder="Add a skill tag (e.g. React, Python)" 
                    value={newSkill} 
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                </div>
                <Button variant="outline" onClick={handleAddSkill}>Add</Button>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {skills.map(skill => (
                  <div key={skill} style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.5rem', 
                    padding: '0.5rem 1rem', backgroundColor: 'var(--color-bg-subtle)', 
                    borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)'
                  }}>
                    <span style={{ fontWeight: 500 }}>{skill}</span>
                    <button 
                      onClick={() => handleRemoveSkill(skill)}
                      style={{ color: 'var(--color-text-muted)', marginLeft: '0.5rem', cursor: 'pointer', border: 'none', background: 'none' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {skills.length === 0 && (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No skills tags listed yet. Add tags above.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Freelancer Specifics: Resume & Portfolio Projects */}
        {currentUser.role === 'freelancer' && (
          <>
            {/* Resume Upload Card */}
            <Card>
              <CardHeader>
                <h2 className="section-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={20} color="var(--color-primary)" />
                  Resume / CV Document
                </h2>
              </CardHeader>
              <CardContent>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
                  Upload your professional Resume (PDF, DOCX, or Image). Clients can inspect and download your resume directly from your profile.
                </p>

                {resume ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <FileText size={24} color="var(--color-primary)" />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{resumeName || 'Freelancer_Resume.pdf'}</div>
                        <a href={resume} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: 'var(--color-primary)', textDecoration: 'underline' }}>
                          View Document Link (Cloudinary)
                        </a>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleRemoveResume} icon={<Trash2 size={14} />}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg-subtle)' }}>
                    <Upload size={32} color="var(--color-text-muted)" style={{ marginBottom: '0.75rem' }} />
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, margin: '0 0 0.25rem 0' }}>Upload your Resume file</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '0 0 1rem 0' }}>PDF, DOCX, PNG, JPG (Cloudinary Storage)</p>
                    <label className="button button-primary button-sm" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Upload size={16} /> {isUploadingResume ? 'Uploading to Cloudinary...' : 'Select Resume File'}
                      <input type="file" onChange={handleResumeUpload} accept=".pdf,.doc,.docx,image/*" style={{ display: 'none' }} disabled={isUploadingResume} />
                    </label>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Portfolio Projects & Links Manager */}
            <Card>
              <CardHeader>
                <h2 className="section-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Briefcase size={20} color="var(--color-primary)" />
                  Portfolio Projects & Links
                </h2>
              </CardHeader>
              <CardContent>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
                  Add live project links (GitHub, Behance, Live Demos) to showcase to clients on your profile.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--color-bg-subtle)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--color-border)' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>Add New Project Link</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <Input 
                      placeholder="Project Title (e.g. E-Commerce App)" 
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                    />
                    <Input 
                      placeholder="Project URL (e.g. https://github.com/...)" 
                      value={projLink}
                      onChange={(e) => setProjLink(e.target.value)}
                    />
                  </div>
                  <Input 
                    placeholder="Brief Description (e.g. Built with React, Node.js, and Stripe)" 
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button variant="primary" size="sm" onClick={handleAddPortfolioProject} icon={<Plus size={16} />}>
                      Add Project to Profile
                    </Button>
                  </div>
                </div>

                {/* List of Portfolio Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {portfolio.map((proj, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-bg-base)' }}>
                      <div style={{ flex: 1, paddingRight: '1rem' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                          {proj.title}
                        </div>
                        {proj.link && (
                          <a href={proj.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'inline-block', marginBottom: '0.5rem', wordBreak: 'break-all' }}>
                            🔗 {proj.link}
                          </a>
                        )}
                        {proj.description && (
                          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-base)', lineHeight: 1.4 }}>
                            {proj.description}
                          </p>
                        )}
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleRemovePortfolioProject(idx)} icon={<Trash2 size={14} />}>
                        Delete
                      </Button>
                    </div>
                  ))}

                  {portfolio.length === 0 && (
                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem 0' }}>
                      No portfolio project links added yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Project Rating & Feedback Summary */}
        <Card>
          <CardHeader style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="section-title" style={{ margin: 0 }}>Reputation & Project Ratings</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#F59E0B', fontWeight: 700, fontSize: '1.1rem' }}>
              ⭐ {currentUser.rating || '5.0'}
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 400 }}>
                ({currentUser.reviews || 0} reviews)
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', backgroundColor: 'var(--color-bg-subtle)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ textAlign: 'center', paddingRight: '1.5rem', borderRight: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                  {currentUser.rating || '5.0'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                  Average Rating
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Calculated from Completed Contract Engagements
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Your rating is automatically computed across all reviews submitted by your project counterparts upon completion.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security & Password Settings (All Roles) */}
        <Card>
          <CardHeader>
            <h2 className="section-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={20} color="var(--color-primary)" />
              Security & Password
            </h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '500px' }}>
              <Input 
                type="password"
                label="Current Password" 
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                icon={<Lock size={16} />}
                fullWidth
              />

              <Input 
                type="password"
                label="New Password" 
                placeholder="Enter new password (min. 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                icon={<Lock size={16} />}
                fullWidth
              />

              <Input 
                type="password"
                label="Confirm New Password" 
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                icon={<Lock size={16} />}
                fullWidth
              />

              <div style={{ marginTop: '0.5rem' }}>
                <Button variant="primary" type="submit" disabled={isChangingPassword} icon={<Lock size={16} />}>
                  {isChangingPassword ? 'Updating Password...' : 'Update Password'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

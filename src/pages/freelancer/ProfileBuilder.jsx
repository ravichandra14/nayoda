import React, { useState, useEffect } from 'react';
import { Camera, Plus, Trash2, Upload, Briefcase, MapPin, FileText, CheckCircle } from 'lucide-react';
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
  const [companyName, setCompanyName] = useState('');
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  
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
      setCompanyName(currentUser.companyName || '');
      setSkills(currentUser.skills || []);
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
        companyName,
        skills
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
                  <Input 
                    label="Professional Title" 
                    placeholder="e.g. Senior Full Stack Engineer" 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                  />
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
      </div>
    </div>
  );
}

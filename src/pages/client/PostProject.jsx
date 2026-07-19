import React, { useState } from 'react';
import { Plus, Trash2, Upload, MapPin, IndianRupee, Clock, Search, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './ClientPages.css';

export function PostProject() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const fileInputRef = React.useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [cardName, setCardName] = useState(currentUser?.name || '');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('Remote');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [paymentType, setPaymentType] = useState('Fixed Price');
  const [budget, setBudget] = useState('');
  const [milestones, setMilestones] = useState([
    { id: 1, title: '', amount: '', deadline: '' }
  ]);

  const addMilestone = () => {
    setMilestones([...milestones, { id: Date.now(), title: '', amount: '', deadline: '' }]);
  };

  const removeMilestone = (id) => {
    setMilestones(milestones.filter(m => m.id !== id));
  };

  const updateMilestone = (id, field, value) => {
    setMilestones(milestones.map(m => m.id === id ? { ...m, [field]: value } : m));
  };

  const handlePublish = () => {
    if (!title.trim() || !description.trim() || !budget.trim()) {
      alert('Please fill out the Title, Description, and Budget fields.');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleExecutePayment = async () => {
    setPaymentLoading(true);
    setIsPublishing(true);

    try {
      const uploadedFileUrls = [];
      for (const file of selectedFiles) {
        const uploadResult = await api.upload(file);
        uploadedFileUrls.push(uploadResult.url);
      }

      const newProject = {
        title,
        description,
        category,
        tags: skills.split(',').map(s => s.trim()).filter(Boolean),
        location,
        experience: experienceLevel,
        paymentType,
        budget: paymentType === 'Fixed Price' ? `₹${budget}` : `₹${budget}/hr`,
        files: uploadedFileUrls,
        deadline: milestones[milestones.length - 1]?.deadline || '2026-12-31',
        milestones: milestones.map((m, idx) => ({
          title: m.title || `Milestone ${idx + 1}`,
          amount: `₹${m.amount || '0'}`,
          status: 'pending',
          paid: false
        }))
      };

      await api.projects.create(newProject);
      alert('Escrow payment funded & project submitted for Admin approval!');
      setShowPaymentModal(false);
      navigate('/client');
    } catch (error) {
      alert(`Failed to publish project: ${error.message}`);
    } finally {
      setIsPublishing(false);
      setPaymentLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Post a New Project</h1>
          <p className="page-subtitle">Fill out the details below to attract the best talent.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="outline" onClick={() => navigate('/client')} disabled={isPublishing}>Cancel</Button>
          <Button variant="primary" onClick={handlePublish} isLoading={isPublishing}>Publish Project</Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>1. Project Details</h2>
          </CardHeader>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Input 
              label="Project Title" 
              placeholder="e.g. Need a full stack developer for e-commerce MVP" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth 
            />

            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea
                className="input-field"
                rows="6"
                placeholder="Describe your project, requirements, and what the freelancer will be doing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Category</label>
                <select 
                  className="input-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Web Development</option>
                  <option>Mobile Development</option>
                  <option>Design</option>
                  <option>Writing</option>
                  <option>Marketing</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <Input 
                  label="Required Skills (Tags, comma separated)" 
                  placeholder="e.g. React, Node.js, PostgreSQL" 
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  fullWidth 
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div style={{ flex: 1 }}>
                <Input 
                  label="Location Requirement" 
                  placeholder="e.g. Remote, or specific city" 
                  icon={<MapPin size={18} />} 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  fullWidth 
                />
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Experience Level</label>
                <select 
                  className="input-field"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option>Entry Level</option>
                  <option>Intermediate</option>
                  <option>Expert</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>2. Budget & Milestones</h2>
          </CardHeader>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label className="input-label">Payment Type</label>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="paymentType" 
                      checked={paymentType === 'Fixed Price'} 
                      onChange={() => setPaymentType('Fixed Price')} 
                    /> Fixed Price
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="paymentType" 
                      checked={paymentType === 'Hourly'} 
                      onChange={() => setPaymentType('Hourly')} 
                    /> Hourly
                  </label>
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <Input 
                  label={paymentType === 'Fixed Price' ? 'Total Budget' : 'Hourly Rate (₹)'} 
                  placeholder="0.00" 
                  icon={<IndianRupee size={18} />} 
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  fullWidth 
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <label className="input-label" style={{ margin: 0 }}>Milestones (Optional)</label>
                <Button variant="outline" size="sm" icon={<Plus size={16} />} onClick={addMilestone}>Add Milestone</Button>
              </div>

              <div className="milestone-builder">
                {milestones.map((m, index) => (
                  <div key={m.id} className="milestone-item">
                    <div className="milestone-number">{index + 1}</div>
                    <div style={{ flex: 1, display: 'flex', gap: '1rem' }}>
                      <div style={{ flex: 2 }}>
                        <input 
                          className="input-field" 
                          placeholder="Milestone Description" 
                          style={{ padding: '0.5rem 1rem' }} 
                          value={m.title}
                          onChange={(e) => updateMilestone(m.id, 'title', e.target.value)}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input 
                          className="input-field" 
                          placeholder="Amount (₹)" 
                          type="number" 
                          style={{ padding: '0.5rem 1rem' }} 
                          value={m.amount}
                          onChange={(e) => updateMilestone(m.id, 'amount', e.target.value)}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input 
                          className="input-field" 
                          type="date" 
                          style={{ padding: '0.5rem 1rem' }} 
                          value={m.deadline}
                          onChange={(e) => updateMilestone(m.id, 'deadline', e.target.value)}
                        />
                      </div>
                    </div>
                    {milestones.length > 1 && (
                      <button 
                        style={{ color: 'var(--color-danger)', padding: '0.5rem', marginTop: '0.25rem', background: 'none', border: 'none', cursor: 'pointer' }} 
                        onClick={() => removeMilestone(m.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>3. Attachments & Invitations</h2>
          </CardHeader>
          <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Project Files</label>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                style={{ display: 'none' }} 
                multiple 
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-md)', padding: '2.5rem',
                  textAlign: 'center', cursor: 'pointer', backgroundColor: 'var(--color-bg-subtle)',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
              >
                <Upload size={32} style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }} />
                <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.25rem' }}>
                  {selectedFiles.length > 0 ? `Selected ${selectedFiles.length} file(s)` : 'Drag & drop files here or click to select'}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>PDF, DOCX, ZIP, or Images up to 50MB</p>
              </div>
              {selectedFiles.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-bg-subtle)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
                      <span style={{ fontWeight: 500 }}>{file.name}</span>
                      <button 
                        type="button" 
                        onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))}
                        style={{ color: 'var(--color-danger)', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.75rem' }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Invite Specific Freelancers</label>
              <Input placeholder="Search by name or email to invite..." icon={<Search size={18} />} fullWidth />
            </div>
          </CardContent>
        </Card>
      </div>

      {showPaymentModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'var(--color-bg-surface)', padding: '2rem',
            borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '480px',
            boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={20} color="var(--color-success)" /> Deposit Escrow Funds
              </h2>
              <button 
                onClick={() => setShowPaymentModal(false)}
                disabled={paymentLoading}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.25rem', color: 'var(--color-text-muted)' }}
              >
                &times;
              </button>
            </div>
            
            <div style={{ padding: '1rem', backgroundColor: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1, marginRight: '1rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Project Title</div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '240px' }}>{title}</div>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-success)', flexShrink: 0 }}>
                {paymentType === 'Fixed Price' ? `$${budget}` : `$${budget}/hr`}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="input-label" style={{ fontSize: '0.8rem', marginBottom: '0.25rem', display: 'block' }}>Payment Method</label>
                <div style={{ padding: '0.75rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, fontSize: '0.875rem' }}>
                  <IndianRupee size={18} color="var(--color-primary)" /> Mock Credit/Debit Card
                </div>
              </div>

              <Input 
                label="Cardholder Name" 
                value={cardName} 
                onChange={(e) => setCardName(e.target.value)} 
                fullWidth 
                required
              />

              <Input 
                label="Card Number" 
                value={cardNumber} 
                onChange={(e) => setCardNumber(e.target.value)} 
                fullWidth 
                required
              />

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <Input 
                    label="Expiry Date" 
                    value={cardExpiry} 
                    onChange={(e) => setCardExpiry(e.target.value)} 
                    fullWidth 
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <Input 
                    label="CVV" 
                    type="password" 
                    value={cardCvv} 
                    onChange={(e) => setCardCvv(e.target.value)} 
                    fullWidth 
                    required
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button 
                variant="primary" 
                onClick={handleExecutePayment} 
                isLoading={paymentLoading}
                fullWidth
              >
                Authorize & Fund Escrow: {paymentType === 'Fixed Price' ? `$${budget}` : `$${budget}/hr`}
              </Button>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                <Lock size={12} /> Funds will be held in secure escrow mediation until milestones are completed.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

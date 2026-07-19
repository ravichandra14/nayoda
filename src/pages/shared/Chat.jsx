import React, { useState } from 'react';
import { Search, MoreVertical, Phone, Video, Paperclip, Send, Smile, Check, CheckCheck } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import './SharedPages.css';

export function Chat() {
  const [message, setMessage] = useState('');

  const contacts = [
    { id: 1, name: 'Sarah Jenkins', role: 'UX Designer', lastMsg: 'I have uploaded the latest mockups.', time: '10:45 AM', unread: 2, online: true },
    { id: 2, name: 'TechCorp Inc.', role: 'Client', lastMsg: 'Looks great! Lets proceed.', time: 'Yesterday', unread: 0, online: false },
    { id: 3, name: 'Alex Mercer', role: 'Frontend Dev', lastMsg: 'The API is ready for integration.', time: 'Mon', unread: 0, online: true }
  ];

  const messages = [
    { id: 1, text: 'Hi Sarah, how is the homepage redesign coming along?', time: '10:00 AM', type: 'sent', status: 'read' },
    { id: 2, text: 'Hi! It is going well. I just finished the responsive views for the hero section.', time: '10:15 AM', type: 'received' },
    { id: 3, text: 'Awesome, can you share the Figma link when you get a chance?', time: '10:20 AM', type: 'sent', status: 'read' },
    { id: 4, text: 'I have uploaded the latest mockups.', time: '10:45 AM', type: 'received' },
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Messages</h1>
        </div>
      </div>

      <div className="chat-container">
        {/* Sidebar */}
        <div className="chat-sidebar">
          <div className="chat-search">
            <Input placeholder="Search messages..." icon={<Search size={18} />} fullWidth />
          </div>
          <div className="chat-list">
            {contacts.map((contact, idx) => (
              <div key={contact.id} className={`chat-contact ${idx === 0 ? 'active' : ''}`}>
                <div className="chat-avatar">
                  {contact.name.substring(0, 2).toUpperCase()}
                  {contact.online && <div className="online-indicator"></div>}
                </div>
                <div className="chat-contact-info">
                  <div className="chat-contact-header">
                    <span className="chat-contact-name">{contact.name}</span>
                    <span className="chat-contact-time">{contact.time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="chat-contact-preview">{contact.lastMsg}</span>
                    {contact.unread > 0 && (
                      <span style={{ backgroundColor: 'var(--color-danger)', color: 'white', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', fontWeight: 600 }}>{contact.unread}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="chat-main">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="chat-avatar" style={{ width: '40px', height: '40px' }}>
                SJ
                <div className="online-indicator"></div>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', margin: 0 }}>Sarah Jenkins</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>Online</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><Phone size={18} /></Button>
              <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><Video size={18} /></Button>
              <Button variant="ghost" size="sm" style={{ padding: '0.5rem' }}><MoreVertical size={18} /></Button>
            </div>
          </div>

          <div className="chat-messages">
            <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '1rem 0' }}>Today</div>
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.type}`}>
                <div className="message-bubble">{msg.text}</div>
                <div className="message-time">
                  {msg.time} 
                  {msg.type === 'sent' && (
                    <span style={{ marginLeft: '4px', color: msg.status === 'read' ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                      {msg.status === 'read' ? <CheckCheck size={14} /> : <Check size={14} />}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input-area">
            <Button variant="ghost" size="sm" style={{ padding: '0.5rem', color: 'var(--color-text-muted)' }}><Paperclip size={20} /></Button>
            <input 
              type="text" 
              placeholder="Type your message here..." 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', backgroundColor: 'transparent', color: 'var(--color-text-base)', fontSize: '0.875rem' }}
            />
            <Button variant="ghost" size="sm" style={{ padding: '0.5rem', color: 'var(--color-text-muted)' }}><Smile size={20} /></Button>
            <Button variant="primary" size="sm" style={{ padding: '0.5rem 1rem' }} icon={<Send size={16} />}>Send</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

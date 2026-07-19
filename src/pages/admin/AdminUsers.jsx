import React, { useState, useEffect } from 'react';
import { Search, Trash2, Filter, Shield, User, Star, MapPin } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { api } from '../../utils/api';

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const loadUsers = async () => {
    try {
      const data = await api.admin.users.list();
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you absolutely sure you want to remove user "${name}"? This action is permanent and cannot be undone.`)) return;
    try {
      await api.admin.users.delete(id);
      alert('User removed successfully.');
      loadUsers();
    } catch (error) {
      alert(`Deletion failed: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading User Directory...</div>;
  }

  // Filter users based on query and role selection
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">View, search, and manage credentials and accounts of clients and freelancers.</p>
        </div>
      </div>

      <Card>
        <CardContent style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', borderBottom: '1px solid var(--color-border)' }}>
          {/* Search Input */}
          <div style={{ flex: 1, minWidth: '250px' }}>
            <Input 
              placeholder="Search users by name or email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search size={18} />}
              fullWidth
            />
          </div>

          {/* Role Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Filter size={16} /> Filter by Role:
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {['all', 'client', 'freelancer', 'admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  style={{
                    padding: '0.375rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    border: '1px solid var(--color-border)',
                    backgroundColor: roleFilter === role ? 'var(--color-primary)' : 'var(--color-bg-surface)',
                    color: roleFilter === role ? 'white' : 'var(--color-text-base)',
                    transition: 'all 0.2s'
                  }}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </CardContent>

        {/* Directory Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-subtle)', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>User Profile</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Role</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Location</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Stats</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Rating</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-text-muted)', fontSize: '0.875rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    No users matching the filters were found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id || user._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {/* User profile */}
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-bg-subtle)' }}>
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <User size={18} color="var(--color-text-muted)" />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--color-text-base)' }}>{user.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{user.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <Badge variant={user.role === 'admin' ? 'danger' : user.role === 'client' ? 'primary' : 'success'}>
                        {user.role === 'admin' ? 'Admin' : user.role === 'client' ? 'Client' : 'Freelancer'}
                      </Badge>
                    </td>

                    {/* Location */}
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-text-muted)' }}>
                        <MapPin size={14} /> {user.location || 'Remote'}
                      </div>
                    </td>

                    {/* Stats */}
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      {user.role === 'client' ? (
                        <span>Posted: <strong>{user.jobsPosted || 0}</strong> jobs</span>
                      ) : user.role === 'freelancer' ? (
                        <span>Skills: <strong>{user.skills ? user.skills.length : 0}</strong></span>
                      ) : (
                        <span>Mediator</span>
                      )}
                    </td>

                    {/* Rating */}
                    <td style={{ padding: '1rem 1.5rem' }}>
                      {user.role !== 'admin' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 600 }}>
                          <Star size={14} fill="#F59E0B" color="#F59E0B" /> {user.rating?.toFixed(1) || '5.0'}
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>N/A</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleDelete(user.id || user._id, user.name)}
                          style={{
                            padding: '0.5rem',
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            borderRadius: 'var(--radius-md)',
                            transition: 'background-color 0.2s',
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          title="Delete User Account"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

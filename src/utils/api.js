const API_BASE = 'http://localhost:5000/api';

const getHeaders = () => {
  const headers = {
    'Content-Type': 'application/json'
  };
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const contentType = res.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    throw new Error(data?.message || data || 'Request failed');
  }
  return data;
};

export const api = {
  auth: {
    login: async (email, password) => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return handleResponse(res);
    },
    register: async (userData) => {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      return handleResponse(res);
    },
    googleLogin: async (googleData) => {
      const res = await fetch(`${API_BASE}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(googleData)
      });
      return handleResponse(res);
    },
    getMe: async () => {
      const res = await fetch(`${API_BASE}/auth/me`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    updateProfile: async (profileData) => {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(profileData)
      });
      return handleResponse(res);
    },
    changePassword: async (passwordData) => {
      const res = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(passwordData)
      });
      return handleResponse(res);
    },
    getUser: async (id) => {
      const res = await fetch(`${API_BASE}/auth/users/${id}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    getAITalents: async () => {
      const res = await fetch(`${API_BASE}/auth/users/recommendations/freelancers`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    }
  },
  projects: {
    list: async (filters = {}) => {
      const params = new URLSearchParams(filters);
      const res = await fetch(`${API_BASE}/projects?${params.toString()}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    getAIRecommendations: async () => {
      const res = await fetch(`${API_BASE}/projects/recommendations/jobs`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    get: async (id) => {
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    create: async (projectData) => {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(projectData)
      });
      return handleResponse(res);
    },
    update: async (id, projectData) => {
      const res = await fetch(`${API_BASE}/projects/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(projectData)
      });
      return handleResponse(res);
    },
    updateMilestone: async (id, mId, action, details = {}) => {
      const res = await fetch(`${API_BASE}/projects/${id}/milestones/${mId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ action, ...details })
      });
      return handleResponse(res);
    },
    getChat: async (id) => {
      const res = await fetch(`${API_BASE}/projects/${id}/chat`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    addLog: async (id, text) => {
      const res = await fetch(`${API_BASE}/projects/${id}/logs`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ text })
      });
      return handleResponse(res);
    }
  },
  proposals: {
    list: async (filters = {}) => {
      const params = new URLSearchParams(filters);
      const res = await fetch(`${API_BASE}/proposals?${params.toString()}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    submit: async (proposalData) => {
      const res = await fetch(`${API_BASE}/proposals`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(proposalData)
      });
      return handleResponse(res);
    },
    update: async (id, data) => {
      const res = await fetch(`${API_BASE}/proposals/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      });
      return handleResponse(res);
    }
  },
  transactions: {
    list: async () => {
      const res = await fetch(`${API_BASE}/transactions`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    }
  },
  notifications: {
    list: async () => {
      const res = await fetch(`${API_BASE}/notifications`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    markRead: async (id) => {
      const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PUT',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    markAllRead: async () => {
      const res = await fetch(`${API_BASE}/notifications/read/all`, {
        method: 'PUT',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    clearAll: async () => {
      const res = await fetch(`${API_BASE}/notifications`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return handleResponse(res);
    }
  },
  disputes: {
    list: async () => {
      const res = await fetch(`${API_BASE}/disputes`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    create: async (disputeData) => {
      const res = await fetch(`${API_BASE}/disputes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(disputeData)
      });
      return handleResponse(res);
    },
    sendMessage: async (id, text) => {
      const res = await fetch(`${API_BASE}/disputes/${id}/messages`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ text })
      });
      return handleResponse(res);
    }
  },
  freelancers: {
    list: async (filters = {}) => {
      const params = new URLSearchParams(filters);
      const res = await fetch(`${API_BASE}/auth/freelancers?${params.toString()}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    }
  },
  admin: {
    users: {
      list: async () => {
        const res = await fetch(`${API_BASE}/auth/users`, {
          method: 'GET',
          headers: getHeaders()
        });
        return handleResponse(res);
      },
      delete: async (id) => {
        const res = await fetch(`${API_BASE}/auth/users/${id}`, {
          method: 'DELETE',
          headers: getHeaders()
        });
        return handleResponse(res);
      }
    },
    projects: {
      approve: async (id) => {
        const res = await fetch(`${API_BASE}/projects/${id}/approve`, {
          method: 'PUT',
          headers: getHeaders()
        });
        return handleResponse(res);
      },
      reject: async (id) => {
        const res = await fetch(`${API_BASE}/projects/${id}/reject`, {
          method: 'PUT',
          headers: getHeaders()
        });
        return handleResponse(res);
      }
    },
    disputes: {
      resolve: async (id, ruling, verdict) => {
        const res = await fetch(`${API_BASE}/disputes/${id}/resolve`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ ruling, verdict })
        });
        return handleResponse(res);
      }
    }
  },
  reviews: {
    getForProject: async (projectId) => {
      const res = await fetch(`${API_BASE}/reviews/project/${projectId}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    getForUser: async (userId) => {
      const res = await fetch(`${API_BASE}/reviews/user/${userId}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return handleResponse(res);
    },
    submit: async (reviewData) => {
      const res = await fetch(`${API_BASE}/reviews`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(reviewData)
      });
      return handleResponse(res);
    }
  },
  upload: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const headers = {};
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers,
      body: formData
    });
    return handleResponse(res);
  }
};

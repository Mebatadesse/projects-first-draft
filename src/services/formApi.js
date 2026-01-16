import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('insa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ UPDATED: Submit form - Works with new backend
export const submitForm = async (formSubmission) => {
  try {
    console.log('🚀 Submitting form:', {
      formId: formSubmission.formId,
      formName: formSubmission.formName,
      user: formSubmission.user
    });
    
    const response = await apiClient.post('/requests', formSubmission);
    
    return {
      success: true,
      data: response.data.data,
      requestId: response.data.data?._id,
      message: response.data.message || 'Request submitted successfully'
    };
  } catch (error) {
    console.error('❌ Form submission error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to submit form'
    };
  }
};

// ✅ UPDATED: Get requester's own requests - USING NEW ENDPOINT
export const getMyRequests = async (requesterEmail) => {
  try {
    console.log(`📋 Fetching requests for: ${requesterEmail}`);
    
    // Use the new endpoint for all requester requests
    const response = await apiClient.get(`/requests/requester/${requesterEmail}`);
    
    if (response.data.success) {
      const myRequests = response.data.data || [];
      console.log(`✅ Found ${myRequests.length} requests`);
      
      return {
        success: true,
        data: myRequests,
        categorized: response.data.categorized,
        stats: response.data.stats,
        count: myRequests.length
      };
    } else {
      throw new Error(response.data.message || 'Failed to fetch requests');
    }
  } catch (error) {
    console.error('Get my requests error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch requests',
      data: []
    };
  }
};

// ✅ UPDATED: Get requester requests by ID (legacy support)
export const getRequesterRequests = async (requesterId) => {
  try {
    console.log(`📋 [Legacy] Fetching requests for requester ID: ${requesterId}`);
    
    // First get user by ID to get email, then use email endpoint
    const userResponse = await apiClient.get(`/users/${requesterId}`);
    if (!userResponse.data.success) {
      throw new Error('User not found');
    }
    
    const userEmail = userResponse.data.data.email;
    return getMyRequests(userEmail);
    
  } catch (error) {
    console.error('Get requester requests error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch requests',
      allRequests: [],
      recentRequests: []
    };
  }
};

// ✅ ✅✅ CRITICAL FIX: Get my queue - FIXED userEmail parameter
export const getMyQueue = async (userId, userRole, userDivision, tab = 'dashboard', showAll = false, userEmail) => {
  try {
    console.log(`🚪 ${userRole} ${userEmail} from ${userDivision} loading ${tab}...`);
    
    // ✅ FIXED: Always use the actual userEmail passed from component
    // Don't fall back to division@insa.gov.et
    if (!userEmail) {
      console.error('❌ userEmail is required but missing!');
      return {
        success: false,
        error: 'userEmail is required',
        data: []
      };
    }
    
    const response = await apiClient.post('/requests/my-queue', {
      userId,
      userRole,
      userDivision,
      userEmail: userEmail, // ✅ CRITICAL: Use the actual user email
      tab,  // 'dashboard', 'pending-approval', 'my-queue', 'forwarded', 'completed'
      showAll
    });
    
    if (response.data.success) {
      console.log(`📄 Found ${response.data.count || 0} requests`);
      
      // Debug log to see what we got
      if (response.data.data && response.data.data.length > 0) {
        console.log('📊 Sample request:', {
          id: response.data.data[0]._id,
          formName: response.data.data[0].formName,
          status: response.data.data[0].status,
          requester: response.data.data[0].requesterName,
          visibleToApprover: response.data.data[0].visibleToApprover
        });
      }
      
      return {
        success: true,
        data: response.data.data || [],
        count: response.data.count || 0,
        message: response.data.message
      };
    } else {
      console.error('API Error:', response.data.message);
      return {
        success: false,
        error: response.data.message || 'Failed to fetch queue',
        data: []
      };
    }
  } catch (error) {
    console.error('❌ Get my queue error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch queue',
      data: []
    };
  }
};

// ✅ UPDATED: Make decision on a request - Works with new workflow
export const decideRequest = async (requestId, action, comment, decidedBy, targetDivision = null) => {
  try {
    console.log(`📝 ${decidedBy.name} (${decidedBy.division}) ${action}ing request ${requestId}`);
    
    const decisionData = {
      action,  // 'forward', 'reject', 'complete'
      comment: comment || '',
      decidedBy,
      targetDivision
    };
    
    const response = await apiClient.post(`/requests/${requestId}/decide`, decisionData);
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    console.error('Decide request error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to process decision'
    };
  }
};

// ✅ UPDATED: Get dashboard stats - NEW ENDPOINT
export const getDashboardStats = async (role, division, userId) => {
  try {
    console.log(`📊 Getting stats for ${role} from ${division}`);
    
    // Use new endpoint with query params
    const response = await apiClient.get(`/stats/overview?role=${role}&division=${division}&userId=${userId}`);
    
    if (response.data.success) {
      return {
        success: true,
        data: response.data.data
      };
    } else {
      return {
        success: false,
        error: response.data.message
      };
    }
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch stats'
    };
  }
};

// ✅ NEW: Get dashboard data (with recent requests and stats)
export const getDashboardData = async (userEmail) => {
  try {
    console.log(`📊 Getting dashboard data for: ${userEmail}`);
    
    const response = await apiClient.post('/stats/dashboard', {
      userEmail
    });
    
    if (response.data.success) {
      return {
        success: true,
        data: response.data.data
      };
    } else {
      return {
        success: false,
        error: response.data.message
      };
    }
  } catch (error) {
    console.error('Get dashboard data error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch dashboard data'
    };
  }
};

// ✅ Activate request for review
export const activateRequest = async (requestId, approver) => {
  try {
    console.log(`🔓 Approver ${approver.name} activating request ${requestId}`);
    
    const response = await apiClient.post(`/requests/${requestId}/activate`, {
      approver
    });
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message
    };
  } catch (error) {
    console.error('Activate request error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to activate request'
    };
  }
};

// ✅ Login function
export const loginUser = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', {
      email,
      password
    });
    
    if (response.data.success && response.data.token) {
      localStorage.setItem('insa_token', response.data.token);
      localStorage.setItem('insa_user', JSON.stringify(response.data.user));
    }
    
    return {
      success: response.data.success,
      user: response.data.user,
      token: response.data.token,
      message: response.data.message
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Login failed'
    };
  }
};

// ✅ Logout function
export const logoutUser = () => {
  localStorage.removeItem('insa_token');
  localStorage.removeItem('insa_user');
  return { success: true };
};

// ✅ Get current user from localStorage
export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('insa_user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
};

// ✅ Get user by email
export const getUserByEmail = async (email) => {
  try {
    const response = await apiClient.get(`/users/${email}`);
    
    if (response.data.success) {
      return {
        success: true,
        data: response.data.data
      };
    } else {
      return {
        success: false,
        error: response.data.message
      };
    }
  } catch (error) {
    console.error('Get user by email error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch user'
    };
  }
};

// ✅ Get all users
export const getAllUsers = async () => {
  try {
    const response = await apiClient.get('/users');
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('Get all users error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch users'
    };
  }
};

// ✅ Get approvers list
export const getApprovers = async () => {
  try {
    const response = await apiClient.get('/users/approvers');
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error('Get approvers error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch approvers'
    };
  }
};

// ✅ Get single request details
export const getRequestById = async (requestId) => {
  try {
    const response = await apiClient.get(`/requests/${requestId}`);
    
    if (response.data.success) {
      return {
        success: true,
        data: response.data.data
      };
    } else {
      return {
        success: false,
        error: response.data.message
      };
    }
  } catch (error) {
    console.error('Get request by ID error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch request'
    };
  }
};

// ✅ Get all requests with filters (for admin)
export const getAllRequests = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `/requests${queryParams ? `?${queryParams}` : ''}`;
    
    const response = await apiClient.get(url);
    
    return {
      success: true,
      data: response.data.data,
      count: response.data.count
    };
  } catch (error) {
    console.error('Get all requests error:', error);
    return {
      success: false,
      error: error.response?.data?.message || 'Failed to fetch requests'
    };
  }
};

// ✅ Test API connection
export const testApiConnection = async () => {
  try {
    const response = await apiClient.get('/test');
    return {
      success: true,
      message: response.data.message,
      timestamp: response.data.timestamp
    };
  } catch (error) {
    console.error('Test API connection error:', error);
    return {
      success: false,
      error: 'API connection failed'
    };
  }
};

// ✅ Health check
export const checkHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return {
      success: true,
      status: response.data.status,
      database: response.data.database,
      time: response.data.time
    };
  } catch (error) {
    console.error('Health check error:', error);
    return {
      success: false,
      error: 'Health check failed'
    };
  }
};

// ✅ NEW: Auto-activate request after submission (Optional)
export const autoActivateRequest = async (requestId, division) => {
  try {
    console.log(`⚡ Auto-activating request ${requestId} for ${division}`);
    
    // Get the approver for this division
    const approvers = await getApprovers();
    if (approvers.success) {
      const approver = approvers.data.find(a => a.division === division);
      
      if (approver) {
        return await activateRequest(requestId, {
          id: approver._id,
          name: approver.name,
          role: approver.role,
          division: approver.division
        });
      }
    }
    
    return {
      success: false,
      error: `No approver found for ${division} division`
    };
  } catch (error) {
    console.error('Auto-activate request error:', error);
    return {
      success: false,
      error: 'Failed to auto-activate request'
    };
  }
};

export default {
  submitForm,
  getMyQueue,
  getMyRequests,
  getRequesterRequests,
  decideRequest,
  getDashboardStats,
  getDashboardData,
  activateRequest,
  autoActivateRequest, // NEW
  loginUser,
  logoutUser,
  getCurrentUser,
  getUserByEmail,
  getAllUsers,
  getApprovers,
  getRequestById,
  getAllRequests,
  testApiConnection,
  checkHealth
};
import React, { useState, useEffect, useCallback } from 'react';
import DynamicForms from '../DynamicForms';
import FormManager from './FormManager';
import FormViewer from './FormViewer';
import { getMyQueue, getDashboardData, getMyRequests } from '../services/formApi';
import './RequesterDashboard.css';

const RequesterDashboard = ({ user, activeTab }) => {
  const currentUser = user;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestFilters, setRequestFilters] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    dateRange: 'all'
  });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [error, setError] = useState(null);
  const [requestSearchTerm, setRequestSearchTerm] = useState('');
  const [favoriteForms, setFavoriteForms] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    pending: 0,
    inReview: 0,
    completed: 0,
    rejected: 0,
    total: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  
  // NEW: Drafts state
  const [drafts, setDrafts] = useState([]);
  const [draftSearchTerm, setDraftSearchTerm] = useState('');
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState(null);
  
  const BACKEND_URL = 'http://localhost:5001/api';

  // Cleanup effect
  useEffect(() => {
    return () => {
      document.body.classList.remove('form-full-page-mode');
    };
  }, []);

  // Load drafts from localStorage
  useEffect(() => {
    if (currentUser?.email) {
      loadDrafts();
    }
  }, [currentUser]);

  // Load drafts function
  const loadDrafts = useCallback(() => {
    if (!currentUser?.email) return;
    
    const savedDrafts = localStorage.getItem(`insa_drafts_${currentUser.email}`);
    if (savedDrafts) {
      try {
        const parsedDrafts = JSON.parse(savedDrafts);
        setDrafts(parsedDrafts);
        console.log(`📝 Loaded ${parsedDrafts.length} drafts for ${currentUser.email}`);
      } catch (error) {
        console.error('Error loading drafts:', error);
      }
    }
  }, [currentUser]);

  // Save drafts to localStorage
  const saveDrafts = useCallback((updatedDrafts) => {
    if (currentUser?.email) {
      localStorage.setItem(`insa_drafts_${currentUser.email}`, JSON.stringify(updatedDrafts));
      setDrafts(updatedDrafts);
    }
  }, [currentUser]);

  // Handle back from custom component
  const handleBackFromCustomComponent = () => {
    setSelectedComponent(null);
    document.body.classList.remove('form-full-page-mode');
    loadMyRequests();
    loadDrafts(); // Reload drafts when returning
    showTempNotification('Returned to dashboard', 'info');
  };

  // Show temporary notification banner
  const showTempNotification = useCallback((message, type = 'info') => {
    setNotificationMessage({ text: message, type });
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
      setNotificationMessage('');
    }, 3000);
  }, []);

  // Generate forms using DYNAMIC FormManager
  const generateForms = () => {
    return FormManager.generateForms(currentUser, handleBackFromCustomComponent, BACKEND_URL);
  };

  const availableForms = generateForms();
  const categoryGroups = FormManager.categoryGroups;

  // Initialize favorite forms from localStorage
  useEffect(() => {
    FormManager.initializeFavoriteForms(currentUser, setFavoriteForms);
  }, [currentUser]);

  // Save favorite forms to localStorage
  useEffect(() => {
    FormManager.saveFavoriteForms(currentUser, favoriteForms);
  }, [favoriteForms, currentUser]);

    // ✅ NEW: Load notifications from backend
    const loadNotifications = useCallback(async () => {
      try {
        setNotificationsLoading(true);
        console.log(`📢 Loading notifications for: ${currentUser.email}`);
        
        const response = await fetch(`${BACKEND_URL}/notifications/user/${currentUser.email}`);
        const result = await response.json();
        
        if (result.success) {
          setNotifications(result.data || []);
          // Calculate unread count
          const unread = result.data.filter(n => !n.read).length;
          setUnreadCount(unread);
          console.log(`✅ Loaded ${result.data.length} notifications (${unread} unread)`);
        } else {
          console.warn('Failed to load notifications:', result.error);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
      } finally {
        setNotificationsLoading(false);
      }
    }, [currentUser, BACKEND_URL]);
  
    // ✅ NEW: Mark notification as read
    const markNotificationAsRead = async (notificationId) => {
      try {
        const response = await fetch(`${BACKEND_URL}/notifications/${notificationId}/read`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.email })
        });
        
        const result = await response.json();
        if (result.success) {
          // Update local state
          setNotifications(prev => 
            prev.map(n => 
              n._id === notificationId ? { ...n, read: true, readAt: new Date() } : n
            )
          );
          setUnreadCount(prev => prev > 0 ? prev - 1 : 0);
        }
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    };
  
    // ✅ NEW: Mark all notifications as read
    const markAllAsRead = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/notifications/mark-all-read`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.email })
        });
        
        const result = await response.json();
        if (result.success) {
          // Update all notifications to read
          setNotifications(prev => 
            prev.map(n => ({ ...n, read: true, readAt: new Date() }))
          );
          setUnreadCount(0);
          showTempNotification('All notifications marked as read', 'info');
        }
      } catch (error) {
        console.error('Error marking all as read:', error);
      }
    };
  
    // ✅ NEW: Clear all notifications
    const clearAllNotifications = async () => {
      if (!window.confirm('Are you sure you want to clear all notifications?')) return;
      
      try {
        const response = await fetch(`${BACKEND_URL}/notifications/clear-all`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser.email })
        });
        
        const result = await response.json();
        if (result.success) {
          setNotifications([]);
          setUnreadCount(0);
          showTempNotification('All notifications cleared', 'info');
        }
      } catch (error) {
        console.error('Error clearing notifications:', error);
      }
    };
  
    // ✅ NEW: Handle notification click (for returned requests - allow editing)
    const handleNotificationClick = (notification) => {
      // Mark as read first
      if (!notification.read) {
        markNotificationAsRead(notification._id);
      }
      
      // If it's a returned notification, navigate to edit the request
      if (notification.type === 'returned') {
        const request = requests.find(r => r._id === notification.requestId);
        if (request) {
          handleEditRequest(request);
        } else {
          showTempNotification('Request not found. Please reload your requests.', 'error');
        }
      } else if (notification.requestId) {
        // For other notifications, just show the request
        const request = requests.find(r => r._id === notification.requestId);
        if (request) {
          handleViewForm(request);
        }
      }
    };
  
    // ✅ NEW: Get notification icon based on type
    const getNotificationIcon = (type) => {
      const icons = {
        'approved': '✅',
        'rejected': '❌',
        'returned': '↩️',
        'completed': '🏁',
        'forwarded': '➡️',
        'review': '🔍',
        'default': '📢'
      };
      return icons[type] || icons.default;
    };
  
    // ✅ NEW: Get notification message based on type
    const getNotificationMessage = (notification) => {
      const { type, requestId, formName, division } = notification;
      const shortId = requestId ? `#${requestId.substr(-6)}` : '';
      
      const messages = {
        'approved': `Your request ${shortId} "${formName}" has been approved by ${division}`,
        'rejected': `Your request ${shortId} "${formName}" has been rejected by ${division}`,
        'returned': `Your request ${shortId} "${formName}" has been returned by ${division} for edits`,
        'completed': `Your request ${shortId} "${formName}" has been completed`,
        'forwarded': `Your request ${shortId} "${formName}" has been forwarded to ${division}`,
        'review': `Your request ${shortId} "${formName}" is under review by ${division}`,
        'default': `Update on your request ${shortId}`
      };
      
      return messages[type] || messages.default;
    };

  // ✅ UPDATED: Load MY REQUESTS from backend with NEW workflow
  const loadMyRequests = useCallback(async (tab = 'my-requests') => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔄 Loading ${tab} for: ${currentUser.email} (${currentUser.division})`);
      
      let result;
      
      if (tab === 'dashboard') {
        // For dashboard, load dashboard data (includes stats and recent requests)
        const dashboardResult = await getDashboardData(currentUser.email);
        if (dashboardResult.success) {
          // Filter out demo requests
          const userRequests = dashboardResult.data?.recentRequests || [];
          const filteredRequests = userRequests.filter(request => 
            request.requesterEmail === currentUser.email
          );
          
          setRequests(filteredRequests);
          setDashboardStats(dashboardResult.data?.stats || {
            pending: 0,
            inReview: 0,
            completed: 0,
            rejected: 0,
            total: 0
          });
        } else {
          throw new Error(dashboardResult.error);
        }
      } else {
        // For other tabs, use the my-queue endpoint with specific tab
        result = await getMyQueue(
          currentUser.id,
          currentUser.role,
          currentUser.division,
          tab, // 'my-requests', 'pending', 'in-review', etc.
          true, // showAll for requester
          currentUser.email
        );
        
        if (result.success) {
          // Filter out demo requests and only show current user's requests
          const allRequests = result.data || [];
          const userRequests = allRequests.filter(request => 
            request.requesterEmail === currentUser.email
          );
          
          setRequests(userRequests);
          
          // Calculate stats from the loaded requests
          calculateDashboardStats(userRequests);
          
          console.log(`✅ Loaded ${userRequests.length} requests for ${currentUser.name}`);
        } else {
          throw new Error(result.error);
        }
      }
    } catch (error) {
      console.error('❌ Error loading requests:', error);
      setError(error.message || 'Failed to load requests');
      showTempNotification('Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentUser, showTempNotification]);

  // Helper function to filter out rejected/cancelled requests
  const filterNonRejectedRequests = (requestsList) => {
    return requestsList.filter(request => 
      request.status !== 'rejected' && request.status !== 'cancelled'
    );
  };

  // ✅ NEW: Calculate dashboard stats from requests (excluding rejected for recent display)
  const calculateDashboardStats = (requests) => {
    const stats = {
      pending: requests.filter(r => r.status === 'pending').length,
      inReview: requests.filter(r => r.status?.includes('under-')).length,
      completed: requests.filter(r => r.status === 'completed').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
      cancelled: requests.filter(r => r.status === 'cancelled').length,
      total: requests.length
    };
    
    setDashboardStats(stats);
    console.log('📊 Dashboard stats calculated for', currentUser.name, ':', stats);
  };

  // ✅ UPDATED: Load ALL requests for requester (for All Requests sidebar)
  const loadAllRequests = useCallback(async () => {
    try {
      console.log(`📋 Loading ALL requests for: ${currentUser.email}`);
      
      const result = await getMyRequests(currentUser.email);
      
      if (result.success) {
        // Filter out demo requests and only show current user's requests
        const allRequests = result.data || [];
        const userRequests = allRequests.filter(request => 
          request.requesterEmail === currentUser.email
        );
        
        setRequests(userRequests);
        
        if (result.stats) {
          setDashboardStats(result.stats);
        } else {
          calculateDashboardStats(userRequests);
        }
        
        console.log(`✅ Loaded ${userRequests.length} total requests for ${currentUser.name}`);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error loading all requests:', error);
      setError(error.message || 'Failed to load requests');
    }
  }, [currentUser]);

    // ✅ UPDATED: Load data based on active tab
    useEffect(() => {
      if (!currentUser?.email) return;
      
      console.log(`📊 Loading ${activeTab} for ${currentUser.email}`);
      
      switch(activeTab) {
        case 'notifications':
          loadNotifications(); // Load notifications when this tab is active
          break;
        case 'dashboard':
          loadMyRequests('dashboard');
          loadNotifications(); // Also load notifications for dashboard
          break;
        case 'my-requests':
          loadAllRequests();
          break;
        case 'create-request':
          // Just load stats for the dashboard section
          if (dashboardStats.total === 0) {
            loadMyRequests('dashboard');
          }
          break;
        case 'draft':
          // Load drafts when draft tab is active
          loadDrafts();
          break;
        default:
          // For other tabs, load appropriate data
          if (activeTab === 'pending' || activeTab === 'in-review' || 
            activeTab === 'completed' || activeTab === 'rejected') {
            loadMyRequests(activeTab);
          }
          break;
      }
    }, [activeTab, currentUser, loadMyRequests, loadAllRequests, loadDrafts, loadNotifications]);

  // Filter forms based on category group and search
  const filteredForms = FormManager.filterForms(availableForms, selectedCategoryGroup, searchTerm);

  // Sort forms by favorites
  const sortedForms = FormManager.sortFormsByFavorites(filteredForms, favoriteForms);

  // ✅ UPDATED: Filter and sort requests with NEW workflow statuses
  const filteredRequests = requests
    .filter(request => {
      if (!request) return false;
      
      const matchesStatus = requestFilters.status === 'all' || 
                           (request.status === requestFilters.status);
      const matchesPriority = requestFilters.priority === 'all' || 
                             (request.priority === requestFilters.priority);
      
      // For category, check formName or formType
      const matchesCategory = requestFilters.category === 'all' || 
                             (request.formName && request.formName.toLowerCase().includes(requestFilters.category.toLowerCase())) ||
                             (request.formType && request.formType.toLowerCase() === requestFilters.category.toLowerCase());
      
      return matchesStatus && matchesCategory && matchesPriority;
    })
    .filter(request => {
      if (!request) return false;
      
      const searchLower = requestSearchTerm.toLowerCase();
      
      const requestIdStr = request._id ? 
                          (request._id.toString ? request._id.toString().substr(-6) : String(request._id).substr(-6)) : 
                          '';
      
      const formNameStr = request.formName ? 
                         (typeof request.formName === 'string' ? request.formName.toLowerCase() : 
                         request.formName.toString ? request.formName.toString().toLowerCase() : '') : 
                         '';
      
      const requesterNameStr = request.requesterName ? 
                              (typeof request.requesterName === 'string' ? request.requesterName.toLowerCase() : 
                              request.requesterName.toString ? request.requesterName.toString().toLowerCase() : '') : 
                              '';
      
      return requestIdStr.includes(requestSearchTerm) ||
             formNameStr.includes(searchLower) ||
             requesterNameStr.includes(searchLower);
    })
    .sort((a, b) => {
      const order = sortOrder === 'asc' ? 1 : -1;
      
      if (sortBy === 'createdAt') {
        const aDate = new Date(a.createdAt || 0);
        const bDate = new Date(b.createdAt || 0);
        return (aDate - bDate) * order;
      }
      
      // Handle priority sorting
      if (sortBy === 'priority') {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority] || 0;
        const bPriority = priorityOrder[b.priority] || 0;
        return (aPriority - bPriority) * order;
      }
      
      const aValue = a[sortBy] || '';
      const bValue = b[sortBy] || '';
      return (aValue < bValue ? -1 : 1) * order;
    });

  // Filter drafts based on search
  const filteredDrafts = drafts.filter(draft => {
    if (!draft) return false;
    
    const searchLower = draftSearchTerm.toLowerCase();
    const formNameStr = draft.formName ? draft.formName.toLowerCase() : '';
    const formTypeStr = draft.formType ? draft.formType.toLowerCase() : '';
    
    return formNameStr.includes(searchLower) || formTypeStr.includes(searchLower);
  });

  // Handle form selection - Dynamic Forms Interface
  const handleFormSelect = () => {
    document.body.classList.add('form-full-page-mode');
    
    setSelectedComponent({
      component: DynamicForms,
      config: {
        user: currentUser,
        onBack: handleBackFromCustomComponent,
        backendUrl: BACKEND_URL
      },
      user: currentUser
    });
  };

  // Handle category group selection
  const handleCategoryGroupSelect = (categoryGroupId) => {
    if (categoryGroupId === 'general') {
      handleFormSelect();
    } else {
      setSelectedCategoryGroup(categoryGroupId);
    }
  };

  // Handle individual form selection
  const handleIndividualFormSelect = (formConfig) => {
    FormManager.handleFormSelect(
      formConfig, 
      setSelectedComponent, 
      currentUser, 
      handleBackFromCustomComponent, 
      BACKEND_URL, 
      showTempNotification
    );
  };

  // Handle request click to show details
  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  // Handle draft click
  const handleDraftClick = (draft) => {
    setSelectedDraft(draft);
    setShowDraftModal(true);
  };

  // NEW: Save draft function (called from DynamicForms)
  const saveAsDraft = (formId, formName, formType, formData, priority) => {
    const newDraft = {
      id: `draft_${Date.now()}`,
      formId,
      formName,
      formType,
      formData: {
        ...formData,
        priority: priority || 'medium'
      },
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      user: {
        email: currentUser.email,
        name: currentUser.name,
        division: currentUser.division
      }
    };

    // Update drafts in state and localStorage
    const updatedDrafts = [...drafts, newDraft];
    saveDrafts(updatedDrafts);
    
    showTempNotification('Draft saved successfully', 'info');
    return newDraft;
  };

// FIXED: Continue editing a draft
const continueDraft = (draft) => {
  // Navigate to DynamicForms with draft data
  document.body.classList.add('form-full-page-mode');
  
  // ✅ Use FormManager's mapping to get correct form ID
  const formMapping = {
    'form-1': 'DOC_CREATION',
    'form-2': 'DOC_APPROVAL',
    'form-3': 'ADVANCED_SERVICE_REQUEST',
    'form-4': 'TRAINING_SCHEDULE',
    'form-5': 'FILE_DELIVERY_FORM',
    'form-6': 'INCOMING_RECORDS',
    'form-7': 'ACCESS_AUTHORIZATION',
    'form-8': 'FILE_CLOSING',
    'form-9': 'RISK_ASSESSMENT',
    'form-10': 'OUTGOING_REGISTRATION',
    'form-11': 'DISCIPLINARY_CHARGE',
    'form-12': 'MASTER_LIST_DOC',
    'form-14': 'SERVICE_REQUEST',
    'form-15': 'CORRECTIVE_ACTION',
    'form-16': 'ANNUAL_AUDIT_PROGRAM',
    'form-17': 'INTERNAL_QUALITY_AUDIT',
    'form-18': 'INTERNAL_AUDIT_REPORT',
    'form-19': 'NON_CONFORMANCE_REPORT',
    'form-20': 'ROOT_CAUSE_ANALYSIS',
    'form-21': 'NC_CLEARANCE',
    'form-22': 'DISCIPLINE_WITNESS',
    'form-23': 'COMPLAINT_LOG',
    'form-24': 'COMPLAINT_APP',
    'form-25': 'COMPLAINT_RESOLUTION',
    'form-26': 'MEETING_ATTENDANCE',
    'form-27': 'DOC_DISTRIBUTION',
    'form-28': 'FILE_CODING',
    'form-29': 'DOC_RELEASE',
    'form-30': 'RECORD_DISPOSAL'
  };
  
  const correctFormId = formMapping[draft.formId] || draft.formId;
  
  const DynamicFormsWithDraft = ({ user, onBack, draftData }) => {
    return (
      <DynamicForms 
        user={user} 
        onBack={onBack}
        initialFormData={draftData.formData}
        initialFormId={correctFormId} // ✅ PASS CORRECT ID HERE
        initialPriority={draftData.formData.priority || 'medium'}
      />
    );
  };
  
  setSelectedComponent({
    component: DynamicFormsWithDraft,
    config: {
      user: currentUser,
      onBack: handleBackFromCustomComponent,
      draftData: draft
    },
    user: currentUser
  });
};

  // NEW: Delete a draft
  const deleteDraft = (draftId) => {
    if (window.confirm('Are you sure you want to delete this draft?')) {
      const updatedDrafts = drafts.filter(draft => draft.id !== draftId);
      saveDrafts(updatedDrafts);
      showTempNotification('Draft deleted', 'info');
      
      if (showDraftModal) {
        setShowDraftModal(false);
        setSelectedDraft(null);
      }
    }
  };

  // NEW: Submit a draft (convert to request)
  const submitDraft = (draft) => {
    // Find the form configuration
    const formConfig = availableForms.find(form => form.id === draft.formId);
    
    if (formConfig) {
      // Navigate to DynamicForms with draft data
      document.body.classList.add('form-full-page-mode');
      
      const DynamicFormsWithDraft = ({ user, onBack, draftData }) => {
        const [formData, setFormData] = useState(draftData.formData);
        const [priority, setPriority] = useState(draftData.formData.priority || 'medium');
        
        // Custom handleSubmit that removes draft after submission
        const handleSubmitWithDraftCleanup = async () => {
          // Remove draft before submission
          const updatedDrafts = drafts.filter(d => d.id !== draftData.id);
          saveDrafts(updatedDrafts);
          
          // Then submit the form
          // This would need to integrate with your actual submission logic
          console.log('Submitting draft:', draftData);
          // ... submission logic here
        };
        
        return (
          <DynamicForms 
            user={user} 
            onBack={onBack}
            initialFormData={formData}
            initialFormId={draftData.formId}
            initialPriority={priority}
          />
        );
      };
      
      setSelectedComponent({
        component: DynamicFormsWithDraft,
        config: {
          user: currentUser,
          onBack: handleBackFromCustomComponent,
          draftData: draft
        },
        user: currentUser
      });
    }
  };

 // ✅ UPDATED: Handle view form details in FormViewer with Edit/Cancel buttons
 const handleViewForm = (request, editable = false) => {
  document.body.classList.add('form-full-page-mode');
  
  // Store the request ID for use in callbacks
  const requestId = request._id;
  
  // Create a custom FormViewer wrapper
  const FormViewerWithActions = ({ formId, formData, user, readOnly, onBack }) => {
    const handleCancel = () => {
      if (window.confirm('Are you sure you want to cancel this request?')) {
        handleCancelRequest(requestId).then(() => {
          document.body.classList.remove('form-full-page-mode');
          setSelectedComponent(null);
        });
      }
    };
    
    // ✅ NEW: Handle edit and resubmit
    const handleEditResubmit = async () => {
      // Here you would implement the save logic
      // For now, just show a notification and close
      showTempNotification('Request edited and resubmitted successfully', 'info');
      document.body.classList.remove('form-full-page-mode');
      setSelectedComponent(null);
      loadMyRequests(); // Refresh data
    };
    
    return (
      <div style={{ position: 'relative', width: '100%' }}>
        <FormViewer 
          formId={formId}
          formData={formData}
          user={user}
          readOnly={readOnly}
          onBack={onBack}
          editable={editable} // ✅ PASS EDITABLE PROP
        />
        
        {/* Action buttons at bottom right */}
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          display: 'flex',
          gap: '10px',
          zIndex: 1000
        }}>
          {/* Edit button - only show for pending or rejected requests */}
          {(request.status === 'pending' || request.status === 'rejected') && (
            <button
              onClick={() => {
                document.body.classList.remove('form-full-page-mode');
                setSelectedComponent(null);
                // ✅ UPDATED: Pass editable=true to open in edit mode
                handleViewForm(request, true);
              }}
              style={{
                padding: '10px 20px',
                backgroundColor: '#4a90e2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              ✏️ Edit & Resubmit
            </button>
          )}
            
            {/* Cancel button - only show for pending requests */}
            {request.status === 'pending' && (
              <button
                onClick={handleCancel}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#e74c3c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                🚫 Cancel Request
              </button>
            )}
              {/* ✅ NEW: Save button for edit mode */}
              {editable && (
              <button
                onClick={handleEditResubmit}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#2ecc71',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                💾 Save & Resubmit
              </button>
            )}
          </div>
        </div>
      );
    };
    
    setSelectedComponent({
      component: FormViewerWithActions,
      config: {
        formId: request.formId,
        formData: request.formData,
        user: currentUser,
        readOnly: !editable, // Make readOnly opposite of editable
        onBack: handleBackFromCustomComponent
      },
      user: currentUser
    });
  };

  // Handle edit request
  const handleEditRequest = (request) => {
    FormManager.handleEditRequest(
      request,
      availableForms,
      setSelectedComponent,
      currentUser,
      handleBackFromCustomComponent,
      BACKEND_URL,
      setShowRequestModal,
      showTempNotification
    );
  };

  // Handle duplicate request
  const handleDuplicateRequest = (request) => {
    FormManager.handleDuplicateRequest(
      request,
      availableForms,
      setSelectedComponent,
      currentUser,
      handleBackFromCustomComponent,
      BACKEND_URL,
      setShowRequestModal,
      showTempNotification
    );
  };

    // ✅ UPDATED: Handle cancel request with proper refresh - USES CANCELLED STATUS
    const handleCancelRequest = async (requestId) => {
      try {
        const response = await fetch(`${BACKEND_URL}/requests/${requestId}/decide`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'cancel', // Changed from 'reject' to 'cancel'
            comment: 'Cancelled by requester',
            decidedBy: {
              id: String(currentUser.id), // Ensure it's a string
              name: currentUser.name,
              role: currentUser.role,
              division: currentUser.division
            }
          })
        });
        
        const result = await response.json();
        
        if (result.success) {
          showTempNotification('Request cancelled successfully', 'info');
          
          // Update local state immediately for better UX
          setRequests(prev => prev.filter(request => request._id !== requestId));
          
          // Update dashboard stats - add to cancelled instead of rejected
          setDashboardStats(prev => ({
            ...prev,
            cancelled: prev.cancelled + 1,
            pending: prev.pending > 0 ? prev.pending - 1 : 0,
            total: prev.total // total stays same
          }));
          
          // Refresh data based on current tab
          if (activeTab === 'dashboard') {
            loadMyRequests('dashboard');
          } else if (activeTab === 'my-requests') {
            loadAllRequests();
          } else {
            loadMyRequests(activeTab);
          }
          
          // Close any open modal
          if (showRequestModal) setShowRequestModal(false);
          
        } else {
          showTempNotification(result.message || 'Failed to cancel request', 'error');
        }
      } catch (error) {
        console.error('Cancel failed:', error);
        showTempNotification('Failed to cancel request', 'error');
      }
    };

  // Handle filter change
  const handleFilterChange = (filterType, value) => {
    setRequestFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Handle sort change
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // ✅ UPDATED: Status badge for NEW workflow statuses
  const getStatusBadge = (status) => {
    // New workflow status configuration
    const statusConfig = {
      // Pending (just submitted - appears in requester's dashboard)
      'pending': { 
        class: 'status-pending', 
        label: 'Pending', 
        emoji: '⏳' 
      },
      
      // Under division review statuses
      'under-it-review': { 
        class: 'status-in-review', 
        label: 'Under IT Review', 
        emoji: '🔍' 
      },
      'under-qa-review': { 
        class: 'status-in-review', 
        label: 'Under QA Review', 
        emoji: '🔍' 
      },
      'under-maintenance-review': { 
        class: 'status-in-review', 
        label: 'Under Maintenance Review', 
        emoji: '🔍' 
      },
      'under-hr-review': { 
        class: 'status-in-review', 
        label: 'Under HR Review', 
        emoji: '🔍' 
      },
      
      // Processing status
      'processing': { 
        class: 'status-processing', 
        label: 'Processing', 
        emoji: '⚙️' 
      },
      
      // Final statuses
      'completed': { 
        class: 'status-completed', 
        label: 'Completed', 
        emoji: '✅' 
      },
      'rejected': { 
        class: 'status-rejected', 
        label: 'Rejected', 
        emoji: '❌' 
      },
      'cancelled': { 
        class: 'status-cancelled', 
        label: 'Cancelled', 
        emoji: '🚫' 
      }
    };

    const config = statusConfig[status] || { 
      class: 'status-default', 
      label: status || 'Unknown', 
      emoji: '📋' 
    };
    
    return (
      <span className={`status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      urgent: { class: 'priority-urgent', label: 'Urgent', emoji: '🔴' },
      high: { class: 'priority-high', label: 'High', emoji: '🟠' },
      medium: { class: 'priority-medium', label: 'Medium', emoji: '🟡' },
      low: { class: 'priority-low', label: 'Low', emoji: '🟢' }
    };

    const config = priorityConfig[priority?.toLowerCase()] || { class: 'priority-medium', label: 'Medium', emoji: '🟡' };
    
    return (
      <span className={`priority-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const formatDateShort = (date) => {
    if (!date) return 'N/A';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'N/A';
    }
  };

  // ✅ FIXED: Safe renderFieldValue function
  const renderFieldValue = (value) => {
    if (value === null || value === undefined) {
      return 'N/A';
    }
    
    if (typeof value === 'object') {
      if (value.value !== undefined && value.label !== undefined) {
        return value.label;
      }
      if (Array.isArray(value)) {
        return value.map(item => renderFieldValue(item)).join(', ');
      }
      if (Object.keys(value).length > 5) {
        return '[Complex Data]';
      }
      return JSON.stringify(value);
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    try {
      return value.toString();
    } catch (e) {
      return 'Invalid value';
    }
  };

  // Get form categories for filters
  const getCategories = () => {
    const categories = new Set();
    requests.forEach(request => {
      if (request.formName) categories.add(request.formName);
      if (request.formType) categories.add(request.formType);
    });
    return ['all', ...Array.from(categories)];
  };

  // Get most used forms
  const getMostUsedForms = () => {
    const formCounts = {};
    requests.forEach(request => {
      if (request.formName) {
        formCounts[request.formName] = (formCounts[request.formName] || 0) + 1;
      }
    });
    
    return Object.entries(formCounts)
      .map(([formName, count]) => ({
        name: formName,
        usageCount: count
      }))
      .sort((a, b) => b.usageCount - a.usageCount);
  };

  // Toggle favorite form using FormManager
  const toggleFavorite = (formId, e) => {
    FormManager.toggleFavorite(formId, favoriteForms, setFavoriteForms, showTempNotification, e);
  };

  const categories = getCategories();
  const mostUsedForms = getMostUsedForms();
  const quickAccessForms = FormManager.getQuickAccessForms(availableForms, favoriteForms, 4);

  // If a custom component is selected, render it as FULL PAGE
  if (selectedComponent) {
    document.body.classList.add('form-full-page-mode');
    
    const CustomComponent = selectedComponent.component;
    return (
      <div className="form-full-page-container">
        <CustomComponent 
          {...selectedComponent.config}
          user={selectedComponent.user}
          onBack={() => {
            document.body.classList.remove('form-full-page-mode');
            handleBackFromCustomComponent();
          }}
        />
      </div>
    );
  }

  // ✅ UPDATED: Status filter options for NEW workflow
  const getStatusFilterOptions = () => {
    return [
      { value: 'all', label: 'All Statuses' },
      { value: 'pending', label: 'Pending' },
      { value: 'under-it-review', label: 'Under IT Review' },
      { value: 'under-qa-review', label: 'Under QA Review' },
      { value: 'under-maintenance-review', label: 'Under Maintenance Review' },
      { value: 'under-hr-review', label: 'Under HR Review' },
      { value: 'completed', label: 'Completed' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'cancelled', label: 'Cancelled' }
    ];
  };

  // ✅ UPDATED: Render content based on active tab
  const renderContent = () => {
    switch(activeTab) {
      case 'notifications':
        return (
          <div className="dashboard-content">
            <h2>
              🔔 Notifications 
              {unreadCount > 0 && (
                <span className="unread-badge">{unreadCount}</span>
              )}
            </h2>
            <p className="subtitle">
              Stay updated on your request status and actions needed
            </p>

            <div className="insa-card">
              <div className="notifications-header">
                <div className="notifications-controls">
                  <div className="notifications-stats">
                    <span className="total-notifications">
                      Total: {notifications.length}
                    </span>
                    <span className="unread-notifications">
                      Unread: {unreadCount}
                    </span>
                  </div>
                  <div className="notification-actions">
                    <button 
                      className="btn-secondary"
                      onClick={loadNotifications}
                      disabled={notificationsLoading}
                    >
                      {notificationsLoading ? '🔄 Loading...' : '↻ Refresh'}
                    </button>
                    {unreadCount > 0 && (
                      <button 
                        className="btn-secondary"
                        onClick={markAllAsRead}
                      >
                        📭 Mark All Read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button 
                        className="btn-secondary"
                        onClick={clearAllNotifications}
                      >
                        🗑️ Clear All
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {notificationsLoading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading notifications...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📢</div>
                  <h3>No notifications yet</h3>
                  <p>You'll see notifications here when your requests are updated</p>
                </div>
              ) : (
                <div className="notifications-list">
                  {notifications.map(notification => (
                    <div 
                      key={notification._id}
                      className={`notification-item ${notification.read ? 'read' : 'unread'} ${notification.type}`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="notification-icon">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="notification-content">
                        <div className="notification-message">
                          {getNotificationMessage(notification)}
                        </div>
                        <div className="notification-meta">
                          <span className="notification-time">
                            {formatDateShort(notification.createdAt)}
                          </span>
                          {notification.type === 'returned' && (
                            <span className="action-badge">
                              ✏️ Click to Edit
                            </span>
                          )}
                          {!notification.read && (
                            <span className="unread-indicator">●</span>
                          )}
                        </div>
                        {notification.comment && (
                          <div className="notification-comment">
                            <strong>Comment:</strong> {notification.comment}
                          </div>
                        )}
                      </div>
                      {!notification.read && (
                        <button 
                          className="mark-read-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationAsRead(notification._id);
                          }}
                          aria-label="Mark as read"
                        >
                          ✓
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>📊 Welcome, {currentUser?.name || 'User'}!</h2>
            <p className="user-role-info">
              <strong>Division:</strong> {currentUser?.division} | 
              <strong> Role:</strong> {currentUser?.role}
            </p>
            
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Total Requests</h3>
                <p className="stat-number">{dashboardStats.total || 0}</p>
              </div>
              <div className="insa-card stat-card status-pending">
                <h3>Pending</h3>
                <p className="stat-number">{dashboardStats.pending || 0}</p>
              </div>
              <div className="insa-card stat-card status-in-review">
                <h3>In Review</h3>
                <p className="stat-number">{dashboardStats.inReview || 0}</p>
              </div>
              <div className="insa-card stat-card status-completed">
                <h3>Completed</h3>
                <p className="stat-number">{dashboardStats.completed || 0}</p>
              </div>
              <div className="insa-card stat-card status-rejected">
                <h3>Rejected</h3>
                <p className="stat-number">{dashboardStats.rejected || 0}</p>
              </div>
            </div>
            
            {/* Recent Activity */}
            <div className="insa-card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>📋 Recent Requests</h3>
                <button 
                  onClick={() => loadMyRequests('dashboard')}
                  className="refresh-small-btn"
                  disabled={loading}
                  style={{ marginLeft: 'auto' }}
                >
                  {loading ? '🔄' : '↻'}
                </button>
              </div>
              
              {loading ? (
                <div className="recent-requests-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading recent requests...</p>
                </div>
              ) : filterNonRejectedRequests(requests).length > 0 ? (
                <div className="recent-requests">
                  {filterNonRejectedRequests(requests).slice(0, 5).map(request => (
                    <div 
                      key={request._id || Math.random()}
                      className="request-item"
                      onClick={() => handleRequestClick(request)}
                    >
                      <div className="status-indicator"></div>
                      <div className="request-info">
                        <div className="request-title">{renderFieldValue(request.formName)}</div>
                        <div className="request-meta">
                          <span className="request-id">#{request._id?.substr(-6)}</span>
                          <span className="request-division">{request.requesterDivision}</span>
                          {getPriorityBadge(request.priority)}
                          {getStatusBadge(request.status)}
                        </div>
                      </div>
                      <div className="request-date">
                        {formatDate(request.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="recent-requests-empty">
                  <div className="empty-icon">📨</div>
                  <h4>No recent requests</h4>
                  <p>Submit your first request using the "Create Request" tab.</p>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'create-request':
        return (
          <div className="dashboard-content">
            <div className="category-groups-header">
              <h2>Select Form Category</h2>
            </div>
            
            <div className="insa-card">

              {selectedCategoryGroup === null ? (
                <div className="category-groups-container">
                  <div className="category-groups-grid">
                    {categoryGroups.map((group) => (
                      <div 
                        key={group.id}
                        className="category-group-card"
                        onClick={() => handleCategoryGroupSelect(group.id)}
                      >
                        <div className="category-group-icon">{group.icon}</div>
                        <div className="category-group-content">
                          <h4>{group.name}</h4>
                          <p className="category-group-description">{group.description}</p>
                        </div>
                        <div className="category-group-arrow">→</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="category-forms-container">
                  <div className="category-header">
                    <button 
                      className="back-to-categories-btn"
                      onClick={() => setSelectedCategoryGroup(null)}
                    >
                      ← 
                    </button>
                    <h3>{categoryGroups.find(g => g.id === selectedCategoryGroup)?.name}</h3>
                    <div className="category-stats">
                      <span className="available-count">
                        {availableForms.filter(f => f.categoryGroup === selectedCategoryGroup && !f.comingSoon).length} Available
                      </span>
                      <span className="coming-soon-count">
                        {availableForms.filter(f => f.categoryGroup === selectedCategoryGroup && f.comingSoon).length} Coming Soon
                      </span>
                    </div>
                  </div>
                  
                  {selectedCategoryGroup !== 'general' && (
                    <div className="coming-soon-banner">
                      <div className="coming-soon-icon">🚧</div>
                      <div className="coming-soon-content">
                        <h4>Coming Soon!</h4>
                        <p>{categoryGroups.find(g => g.id === selectedCategoryGroup)?.name} are currently under development. Check back soon for updates!</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedCategoryGroup === 'general' && sortedForms.length > 0 && (
                    <div className="form-controls">
                      <div className="search-filter">
                        <input
                          type="text"
                          placeholder={`Search ${categoryGroups.find(g => g.id === selectedCategoryGroup)?.name} forms...`}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="search-input"
                          aria-label="Search forms"
                        />
                        <div className="view-toggle">
                          <button 
                            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                            onClick={() => setViewMode('grid')}
                            aria-label="Grid view"
                          >
                            ⏹️
                          </button>
                          <button 
                            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                            onClick={() => setViewMode('list')}
                            aria-label="List view"
                          >
                            📋
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {sortedForms.length === 0 ? (
                    <div className="empty-forms-state">
                      <div className="empty-icon">📄</div>
                      <h4>No forms found</h4>
                      <p>Try adjusting your search or check back later for new forms</p>
                    </div>
                  ) : (
                    <div className={`category-forms-${viewMode}`}>
                      {sortedForms.map(form => (
                        <div 
                          key={form.id}
                          className={`form-card ${form.comingSoon ? 'coming-soon' : 'available'}`}
                          onClick={() => handleIndividualFormSelect(form)}
                        >
                          <div className="form-header">
                            <div className="form-icon">{form.icon}</div>
                            <div className={`form-badge ${form.comingSoon ? 'coming-soon-badge' : 'available-badge'}`}>
                              {form.comingSoon ? 'Coming Soon' : 'Available Now'}
                            </div>
                            <button 
                              className={`favorite-btn ${favoriteForms.includes(form.id) ? 'favorited' : ''}`}
                              onClick={(e) => toggleFavorite(form.id, e)}
                              aria-label={favoriteForms.includes(form.id) ? 'Remove from favorites' : 'Add to favorites'}
                            >
                              {favoriteForms.includes(form.id) ? '★' : '☆'}
                            </button>
                          </div>
                          <div className="form-content">
                            <h3 className="form-name">{form.name}</h3>
                            <p className="form-description">{form.description}</p>
                            <div className="form-meta">
                              <span className="form-category">{form.category}</span>
                              {form.priorityOptions && (
                                <span className="form-priority-available">Priority Options</span>
                              )}
                            </div>
                          </div>
                          <div className="form-actions">
                            {form.comingSoon ? (
                              <button className="btn-secondary" disabled>Coming Soon</button>
                            ) : (
                              <button className="btn-primary">Start Form</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'my-requests':
        return (
          <div className="dashboard-content">
            <h2>📋 My Requests ({requests.length})</h2>
            <p className="subtitle">
              Showing all your submitted requests from {currentUser?.division} division
            </p>

            <div className="insa-card">
              <div className="controls-row">
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search by form name, ID, or requester..."
                    value={requestSearchTerm}
                    onChange={(e) => setRequestSearchTerm(e.target.value)}
                    className="search-input"
                    aria-label="Search requests"
                  />
                  <button 
                    className={`filter-toggle ${showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                  </button>
                  <button 
                    onClick={() => loadMyRequests('dashboard')}
                    className="refresh-small-btn emoji-btn"
                    disabled={loading}
                    title="Refresh requests"
                  >
                    {loading ? '🔄' : '↻'}
                  </button>
                </div>
              </div>

              {showFilters && (
                <div className="filters-panel">
                  <div className="filter-group">
                    <label htmlFor="status-filter">Status:</label>
                    <select 
                      id="status-filter"
                      value={requestFilters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                      {getStatusFilterOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label htmlFor="priority-filter">Priority:</label>
                    <select 
                      id="priority-filter"
                      value={requestFilters.priority}
                      onChange={(e) => handleFilterChange('priority', e.target.value)}
                    >
                      <option value="all">All Priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
              )}

              {error ? (
                <div className="error-state">
                  <div className="error-icon">⚠️</div>
                  <h3>Error Loading Data</h3>
                  <p>{error}</p>
                  <button onClick={() => loadAllRequests()} className="insa-btn primary">
                    Retry
                  </button>
                </div>
              ) : loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading your requests...</p>
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📨</div>
                  <h3>No requests found</h3>
                  <p>Try adjusting your filters or submit a new request</p>
                </div>
              ) : (
                <div className="requests-table-container">
                  <table className="requests-table">
                    <thead>
                      <tr>
                        <th onClick={() => handleSortChange('_id')}>
                          ID {sortBy === '_id' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('formName')}>
                          Form {sortBy === 'formName' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Division</th>
                        <th onClick={() => handleSortChange('priority')}>
                          Priority {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('status')}>
                          Status {sortBy === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th onClick={() => handleSortChange('createdAt')}>
                          Submitted {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th>Current Division</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map(request => (
                        <tr 
                          key={request._id} 
                          className={`status-${request.status} clickable-row`}
                          onClick={() => handleRequestClick(request)}
                        >
                          <td className="request-id-cell">
                            <strong>#{request._id?.substr(-6)}</strong>
                          </td>
                          <td>{renderFieldValue(request.formName)}</td>
                          <td>
                            <span className="division-badge">{request.requesterDivision}</span>
                          </td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>{formatDate(request.createdAt)}</td>
                          <td>
                            <span className="handler-info">
                              {request.currentDivision || request.requesterDivision || 'N/A'}
                            </span>
                          </td>
                          <td className="action-cell">
                            <button 
                              className="btn-icon view-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewForm(request);
                              }}
                              aria-label="View form details"
                              title="View Full Form"
                            >
                              📄
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'draft':
        return (
          <div className="dashboard-content">
            <h2>📝 Drafts ({drafts.length})</h2>
            <p className="subtitle">
              Your saved forms that haven't been submitted yet
            </p>

            <div className="insa-card">
              <div className="controls-row">
                <div className="search-filter">
                  <input
                    type="text"
                    placeholder="Search drafts by form name or type..."
                    value={draftSearchTerm}
                    onChange={(e) => setDraftSearchTerm(e.target.value)}
                    className="search-input"
                    aria-label="Search drafts"
                  />
                  <button 
                    onClick={loadDrafts}
                    className="refresh-small-btn emoji-btn"
                    disabled={loading}
                    title="Refresh drafts"
                  >
                    {loading ? '🔄' : '↻'}
                  </button>
                </div>
              </div>

              {drafts.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h3>No drafts saved</h3>
                  <p>Start creating a form in "Create Request" and save it as a draft</p>
                </div>
              ) : (
                <div className="drafts-grid">
                  {filteredDrafts.map(draft => (
                    <div 
                      key={draft.id}
                      className="draft-card"
                      onClick={() => handleDraftClick(draft)}
                    >
                      <div className="draft-header">
                        <div className="draft-icon-large">📝</div>
                        <div className="draft-actions">
                          <button 
                            className="btn-icon draft-delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteDraft(draft.id);
                            }}
                            aria-label="Delete draft"
                            title="Delete draft"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                      
                      <div className="draft-content">
                        <h3 className="draft-title">{draft.formName}</h3>
                        <p className="draft-type">{draft.formType}</p>
                        
                        <div className="draft-meta-info">
                          <div className="draft-meta-item">
                            <span className="meta-label">Created:</span>
                            <span className="meta-value">{formatDateShort(draft.createdAt)}</span>
                          </div>
                          <div className="draft-meta-item">
                            <span className="meta-label">Modified:</span>
                            <span className="meta-value">{formatDateShort(draft.lastModified)}</span>
                          </div>
                        </div>
                        
                        <div className="draft-preview">
                          <h4>Preview:</h4>
                          {Object.entries(draft.formData || {}).slice(0, 3).map(([key, value]) => (
                            <div key={key} className="preview-item">
                              <span className="preview-key">{key}:</span>
                              <span className="preview-value">{renderFieldValue(value)}</span>
                            </div>
                          ))}
                          {Object.keys(draft.formData || {}).length > 3 && (
                            <div className="preview-more">... and {Object.keys(draft.formData || {}).length - 3} more fields</div>
                          )}
                        </div>
                      </div>
                      
                      <div className="draft-footer">
                        <button 
                          className="btn-secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDraft(draft.id);
                          }}
                        >
                          🗑️ Delete
                        </button>
                        <button 
                          className="btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            continueDraft(draft);
                          }}
                        >
                          ✏️ Continue
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      
        case 'report':
          return (
            <div className="dashboard-content">
              <h2>📈 Reports & Analytics</h2>
              <p className="subtitle">
                Detailed insights and statistics for {currentUser?.division} division
              </p>
        
              <div className="insa-card">
        
                {/* Summary Statistics */}
                <div className="reports-summary">
                  <h3>📋 Summary Statistics</h3>
                  <div className="summary-grid">
                    <div className="summary-card">
                      <div className="summary-icon">📈</div>
                      <div className="summary-content">
                        <h4>Total Requests</h4>
                        <p className="summary-number">{dashboardStats.total || 0}</p>
                        <p className="summary-subtext">All time submissions</p>
                      </div>
                    </div>
                    <div className="summary-card">
                      <div className="summary-icon">⚡</div>
                      <div className="summary-content">
                        <h4>Pending Requests</h4>
                        <p className="summary-number">{dashboardStats.pending || 0}</p>
                        <p className="summary-subtext">Awaiting action</p>
                      </div>
                    </div>
                    <div className="summary-card">
                      <div className="summary-icon">🎯</div>
                      <div className="summary-content">
                        <h4>Completed</h4>
                        <p className="summary-number">{dashboardStats.completed || 0}</p>
                        <p className="summary-subtext">Successfully processed</p>
                      </div>
                    </div>
                  </div>
                </div>
        
                {/* Status Distribution Chart */}
                <div className="reports-section">
                  <h3>📊 Status Distribution</h3>
                  <div className="status-chart">
                    <div className="chart-container">
                      {requests.length > 0 ? (
                        <div className="chart-bars">
                          {[
                            { status: 'Pending', count: dashboardStats.pending, color: '#3498db' },
                            { status: 'In Review', count: dashboardStats.inReview, color: '#f39c12' },
                            { status: 'Completed', count: dashboardStats.completed, color: '#2ecc71' },
                            { status: 'Rejected', count: dashboardStats.rejected, color: '#e74c3c' },
                            { status: 'Cancelled', count: dashboardStats.cancelled, color: '#95a5a6' }
                          ].map((item, index) => {
                            const percentage = dashboardStats.total > 0 
                              ? Math.round((item.count / dashboardStats.total) * 100) 
                              : 0;
                            
                            return (
                              <div key={index} className="chart-bar-item">
                                <div className="bar-label">
                                  <span className="bar-status">{item.status}</span>
                                  <span className="bar-count">{item.count} ({percentage}%)</span>
                                </div>
                                <div className="bar-container">
                                  <div 
                                    className="bar-fill"
                                    style={{
                                      width: `${percentage}%`,
                                      backgroundColor: item.color
                                    }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="chart-empty">
                          <div className="empty-icon">📊</div>
                          <p>No data available for chart</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
      
      default:
        return (
          <div className="dashboard-content">
            <h2>Welcome to Requester Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to get started.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="requester-dashboard">
      {renderContent()}
    </div>
  );
};

export default RequesterDashboard;
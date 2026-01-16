import React, { useState, useEffect, useCallback, useMemo } from 'react';
import FormViewer from './FormViewer';
import './ApproverDashboard.css';

const ApproverDashboard = ({ user, activeTab }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null); // NEW: for full-page viewing
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [targetDivision, setTargetDivision] = useState('');
  
  // ✅ NEW: Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  
  // ✅ NEW: Filter states for All Requests
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('newest');
  const [currentPage, setCurrentPage] = useState(0);
  
  // ✅ NEW: Forward modal states
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [selectedDivision, setSelectedDivision] = useState('');
  
  const API_BASE_URL = 'http://localhost:5001/api';

  // Cleanup effect for full-page mode
  useEffect(() => {
    return () => {
      document.body.classList.remove('form-full-page-mode');
    };
  }, []);

  // Show notification
  const showTempNotification = useCallback((message, type = 'info') => {
    setNotificationMessage({ text: message, type });
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
      setNotificationMessage('');
    }, 3000);
  }, []);

  // ✅ Fetch requests for the approver's division - FIXED VERSION
  const fetchMyQueue = useCallback(async () => {
    if (!user || !user.division) {
      console.error('User information missing');
      return;
    }

    setLoading(true);
    
    try {
      console.log(`🚀 Approver ${user.name} (${user.division}) fetching requests for ${activeTab || 'dashboard'}...`);
      
      // The key is to pass the user's division explicitly
      const response = await fetch(`${API_BASE_URL}/requests/my-queue`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          userRole: user.role,
          userDivision: user.division, // This should filter requests
          userEmail: user.email,
          tab: activeTab || 'dashboard'
        })
      });
      
      if (!response.ok) {
        console.error(`HTTP Error: ${response.status}`);
        throw new Error('Failed to fetch requests');
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Debug log to see what's returned
        console.log(`✅ Loaded ${result.data?.length || 0} requests for ${user.division} approver`);
        
        // Debug: Check what types of requests we got
        if (result.data && result.data.length > 0) {
          const requestTypes = {
            fromOwnDivision: result.data.filter(req => req.requesterDivision === user.division).length,
            currentInOwnDivision: result.data.filter(req => req.currentDivision === user.division).length,
            forwardedToOwnDivision: result.data.filter(req => 
              req.status?.startsWith('forwarded-to-') && 
              req.currentDivision === user.division
            ).length,
            pendingInOwnDivision: result.data.filter(req => 
              req.status === 'pending' && 
              req.currentDivision === user.division
            ).length
          };
          
          console.log('📊 Request breakdown:', requestTypes);
          
          // Log forwarded requests specifically
          const forwardedRequests = result.data.filter(req => 
            req.status?.startsWith('forwarded-to-')
          );
          if (forwardedRequests.length > 0) {
            console.log('📤 Forwarded requests in response:');
            forwardedRequests.forEach(req => {
              console.log(`   - ${req.formName}: ${req.status} (Current: ${req.currentDivision}, Original: ${req.requesterDivision})`);
            });
          }
        }
        
        setRequests(result.data || []);
      } else {
        console.error('API Error:', result.message);
        showTempNotification(result.message || 'Failed to load requests', 'error');
        setRequests([]);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      showTempNotification('Cannot connect to server. Check if backend is running.', 'error');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, activeTab, showTempNotification]);

  // ✅ Load notifications from backend
  const loadNotifications = useCallback(async () => {
    try {
      setNotificationsLoading(true);
      console.log(`📢 Loading notifications for: ${user.email}`);
      
      const response = await fetch(`${API_BASE_URL}/notifications/user/${user.email}`);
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
  }, [user, API_BASE_URL]);

  // ✅ Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.email })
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

  // ✅ Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/mark-all-read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.email })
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

  // ✅ Clear all notifications
  const clearAllNotifications = async () => {
    if (!window.confirm('Are you sure you want to clear all notifications?')) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/clear-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.email })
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

  // ✅ Handle notification click
  const handleNotificationClick = (notification) => {
    // Mark as read first
    if (!notification.read) {
      markNotificationAsRead(notification._id);
    }
    
    // If it's a returned notification, navigate to edit the request
    if (notification.type === 'returned') {
      const request = requests.find(r => r._id === notification.requestId);
      if (request) {
        // Open the request in full page view
        handleViewForm(request, true); // editable = true for returned requests
      } else {
        showTempNotification('Request not found. Please reload your requests.', 'error');
      }
    } else if (notification.requestId) {
      // For other notifications, just show the request
      const request = requests.find(r => r._id === notification.requestId);
      if (request) {
        handleViewForm(request, false); // view only
      }
    }
  };

  // ✅ Get notification icon based on type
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

  // ✅ Get notification message based on type
  const getNotificationMessage = (notification) => {
    const { type, requestId, formName, division } = notification;
    const shortId = requestId ? `#${requestId.substr(-6)}` : '';
    
    const messages = {
      'approved': `Request ${shortId} "${formName}" has been approved by ${division}`,
      'rejected': `Request ${shortId} "${formName}" has been rejected by ${division}`,
      'returned': `Request ${shortId} "${formName}" has been returned by ${division} for edits`,
      'completed': `Request ${shortId} "${formName}" has been completed`,
      'forwarded': `Request ${shortId} "${formName}" has been forwarded to ${division}`,
      'review': `Request ${shortId} "${formName}" is under review by ${division}`,
      'default': `Update on request ${shortId}`
    };
    
    return messages[type] || messages.default;
  };

  // ✅ Format date short for notifications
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

  // ✅ Fetch pending requests (not yet activated) for approver
  const fetchPendingRequests = useCallback(async () => {
    if (!user || !user.division) {
      console.error('User information missing');
      return;
    }

    setLoading(true);
    
    try {
      console.log(`🚀 ${user.name} (${user.division}) fetching pending requests...`);
      
      const response = await fetch(`${API_BASE_URL}/requests/pending-for-approver`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userDivision: user.division,
          userEmail: user.email
        })
      });
      
      if (!response.ok) {
        console.error(`HTTP Error: ${response.status}`);
        throw new Error('Failed to fetch pending requests');
      }
      
      const result = await response.json();
      
      if (result.success) {
        console.log(`✅ Loaded ${result.data?.length || 0} pending requests for ${user.division} approver`);
        return result.data || [];
      } else {
        console.error('API Error:', result.message);
        showTempNotification(result.message || 'Failed to load pending requests', 'error');
        return [];
      }
    } catch (error) {
      console.error('Error fetching pending requests:', error);
      showTempNotification('Cannot connect to server.', 'error');
      return [];
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, showTempNotification]);

  // ✅ Helper function to get status filter label
  const getStatusFilterLabel = (statusValue) => {
    const statusLabels = {
      'pending': '⏳ Pending',
      'under-it-review': '🔍 Under IT Review',
      'under-qa-review': '🔍 Under QA Review',
      'under-maintenance-review': '🔍 Under Maintenance Review',
      'under-hr-review': '🔍 Under HR Review',
      'forwarded-to-it': '📤 Forwarded to IT',
      'forwarded-to-qa': '📤 Forwarded to QA',
      'forwarded-to-maintenance': '📤 Forwarded to Maintenance',
      'forwarded-to-hr': '📤 Forwarded to HR',
      'completed': '✅ Completed',
      'rejected': '❌ Rejected',
      'cancelled': '🚫 Cancelled'
    };
    return statusLabels[statusValue] || statusValue;
  };

  // ✅ Function to filter all requests
  const filteredAllRequests = useMemo(() => {
    let filtered = [...requests];
    
    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(request => 
        (request._id?.toLowerCase().includes(term)) ||
        (request.formName?.toLowerCase().includes(term)) ||
        (request.requesterName?.toLowerCase().includes(term)) ||
        (request.requesterEmail?.toLowerCase().includes(term)) ||
        (request.formType?.toLowerCase().includes(term))
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }
    
    // Apply division filter
    if (divisionFilter !== 'all') {
      filtered = filtered.filter(request => request.requesterDivision === divisionFilter);
    }
    
    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(request => request.priority === priorityFilter);
    }
    
    // Apply date sorting
    filtered.sort((a, b) => {
      const aDate = new Date(a.createdAt || 0);
      const bDate = new Date(b.createdAt || 0);
      return dateFilter === 'newest' ? bDate - aDate : aDate - bDate;
    });
    
    return filtered;
  }, [requests, searchTerm, statusFilter, divisionFilter, priorityFilter, dateFilter]);

  // ✅ Reset page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [searchTerm, statusFilter, divisionFilter, priorityFilter, dateFilter]);

  const handleActivateRequest = useCallback(async (requestId) => {
    setLoading(true);
    try {
      console.log(`🔓 Activating request ${requestId} for ${user.division} division`);
      
      // Find the request to debug
      const request = requests.find(r => r._id === requestId);
      console.log('📋 Request details:', {
        requestId,
        status: request?.status,
        currentDivision: request?.currentDivision,
        requesterDivision: request?.requesterDivision,
        visibleToApprover: request?.visibleToApprover,
        approverDivision: user.division
      });
      
      // Check if request can be activated
      console.log('✅ Can activate?', canActivateRequest(request));
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approver: {
            id: String(user.id), // ✅ FIX: ADD String() conversion HERE!
            name: user.name,
            role: user.role,
            division: user.division
          }
        })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Activation failed (${response.status}):`, errorText);
        throw new Error(`Failed to activate request: ${response.status} ${errorText}`);
      }
      
      const result = await response.json();
      console.log('✅ Activation result:', result);
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue(); // Refresh the list
        // Auto-open the form in full page view for decision
        const updatedRequest = await fetch(`${API_BASE_URL}/requests/${requestId}`)
          .then(res => res.json())
          .then(data => data.data);
        handleViewForm(updatedRequest, false); // Open in full page view
      } else {
        console.error('❌ Activation API error:', result.message);
        showTempNotification(result.message || 'Failed to activate', 'error');
      }
    } catch (error) {
      console.error('❌ Error activating request:', error);
      showTempNotification(`Activation failed: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, fetchMyQueue, showTempNotification]);

  // ✅ Handle forward request
  const handleForwardRequest = useCallback(async (requestId, targetDivision, comment = '') => {
    setLoading(true);
    try {
      console.log(`📤 Forwarding request ${requestId} to ${targetDivision}`);
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'forward',
          comment: comment,
          targetDivision: targetDivision,
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            division: user.division
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to forward request');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue(); // Refresh the list
        setShowForwardModal(false);
        setSelectedDivision('');
        setApprovalComment('');
        // Close the full page view
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to forward', 'error');
      }
    } catch (error) {
      console.error('Error forwarding request:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, fetchMyQueue, showTempNotification]);

  // ✅ Handle approve - CHANGED FROM "Complete" to "Approve"
  const handleApprove = useCallback(async (requestId) => {
    setLoading(true);
    try {
      console.log(`✅ Approving request ${requestId}`);
      
      const request = requests.find(r => r._id === requestId);
      if (!request) {
        showTempNotification('Request not found', 'error');
        setLoading(false);
        return;
      }
      
      // Check current status
      if (request.status === 'pending') {
        // First time approver sees it - need to activate first
        await handleActivateRequest(requestId);
        setLoading(false);
        return;
      }
      
      // Check if this approver can approve (current division matches)
      if (request.currentDivision !== user.division) {
        showTempNotification(`You can only approve requests currently in ${user.division} division`, 'error');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'complete', // ✅ FIX: Changed back to 'complete' to match backend
          comment: approvalComment,
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            division: user.division
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to submit approval');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message || 'Request approved successfully', 'success');
        await fetchMyQueue(); // Refresh the list
        setApprovalComment('');
        // Close the full page view
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to approve', 'error');
      }
    } catch (error) {
      console.error('Error approving:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, requests, user, approvalComment, fetchMyQueue, showTempNotification, handleActivateRequest]);

  // ✅ Handle reject
  const handleReject = useCallback(async (requestId) => {
    if (!window.confirm('Are you sure you want to reject this request?')) return;
    
    setLoading(true);
    try {
      console.log(`❌ Rejecting request ${requestId}`);
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          comment: approvalComment || 'Request rejected by approver',
          decidedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            division: user.division
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to submit decision');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue(); // Refresh the list
        setApprovalComment('');
        // Close the full page view
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to reject', 'error');
      }
    } catch (error) {
      console.error('Error rejecting:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, approvalComment, fetchMyQueue, showTempNotification]);

  // ✅ Handle return to employee
  const handleReturnToEmployee = useCallback(async (requestId) => {
    if (!window.confirm('Are you sure you want to return this request to the employee for edits?')) return;
    
    setLoading(true);
    try {
      console.log(`↩️ Returning request ${requestId} to employee`);
      
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comment: approvalComment || 'Request returned for edits',
          returnedBy: {
            id: user.id,
            name: user.name,
            role: user.role,
            division: user.division
          }
        })
      });
      
      if (!response.ok) throw new Error('Failed to return request');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(result.message, 'success');
        await fetchMyQueue(); // Refresh the list
        setApprovalComment('');
        // Close the full page view
        handleBackFromCustomComponent();
      } else {
        showTempNotification(result.message || 'Failed to return request', 'error');
      }
    } catch (error) {
      console.error('Error returning request:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user, approvalComment, fetchMyQueue, showTempNotification]);

  // Load requests on component mount and tab change
  useEffect(() => {
    if (user && user.role === 'approver') {
      if (activeTab === 'notifications') {
        loadNotifications();
      } else {
        fetchMyQueue();
      }
    }
  }, [activeTab, fetchMyQueue, user, loadNotifications]);

  // Helper functions
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { 
        class: 'status-pending', 
        label: 'Pending', 
        emoji: '⏳',
        description: 'Awaiting division review'
      },
      'under-it-review': { 
        class: 'status-in-review', 
        label: 'Under IT Review', 
        emoji: '🔍',
        description: 'Being reviewed by IT division'
      },
      'under-qa-review': { 
        class: 'status-in-review', 
        label: 'Under QA Review', 
        emoji: '🔍',
        description: 'Being reviewed by QA division'
      },
      'under-maintenance-review': { 
        class: 'status-in-review', 
        label: 'Under Maintenance Review', 
        emoji: '🔍',
        description: 'Being reviewed by Maintenance division'
      },
      'under-hr-review': { 
        class: 'status-in-review', 
        label: 'Under HR Review', 
        emoji: '🔍',
        description: 'Being reviewed by HR division'
      },
      completed: { 
        class: 'status-completed', 
        label: 'Completed', 
        emoji: '✅',
        description: 'Request completed'
      },
      rejected: { 
        class: 'status-rejected', 
        label: 'Rejected', 
        emoji: '❌',
        description: 'Request rejected'
      }
    };

    let config = statusConfig[status];
    
    // Check for forwarded status
    if (status && status.startsWith('forwarded-to-')) {
      const division = status.replace('forwarded-to-', '').toUpperCase();
      config = { 
        class: 'status-forwarded', 
        label: `Sent to ${division}`, 
        emoji: '📤',
        description: `Forwarded to ${division} division`
      };
    }
    
    config = config || { 
      class: 'status-default', 
      label: status || 'Unknown', 
      emoji: '📋',
      description: 'Status unknown'
    };
    
    return (
      <span className={`status-badge ${config.class}`} title={config.description}>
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
    const config = priorityConfig[priority] || priorityConfig['medium'];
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
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // ✅✅✅ FIX: Check if request is from approver's own division OR current division is approver's division
  const isFromOwnDivision = (request) => {
    return request.requesterDivision === user.division || request.currentDivision === user.division;
  };

  // ✅✅✅ FIX: Check if request can be activated by this approver
  const canActivateRequest = (request) => {
    // Can activate if:
    // 1. Request is from approver's division AND status is pending
    // 2. Request was forwarded to approver's division AND status is forwarded-to-[division]
    return (
      (request.requesterDivision === user.division && request.status === 'pending') ||
      (request.currentDivision === user.division && request.status === `forwarded-to-${user.division.toLowerCase()}`)
    );
  };

  // Get available divisions to forward to (exclude own division)
  const getAvailableDivisions = () => {
    const allDivisions = ['IT', 'QA', 'MAINTENANCE', 'HR'];
    return allDivisions.filter(div => div !== user.division);
  };

  // ✅ ✅ ✅ FIXED: Filter requests based on active tab - SIMPLIFIED VERSION
  const getFilteredRequests = () => {
    if (!requests.length) return [];
    
    console.log(`📊 Filtering ${requests.length} requests for tab: ${activeTab}`);
    
    // The backend already filtered the requests for us
    // Just return what we got from the API
    return requests;
  };

  // Debug function to check what's happening
  const debugRequests = () => {
    console.log('🔍 DEBUG: Current requests state:', {
      tab: activeTab,
      user: { name: user.name, division: user.division, role: user.role },
      allRequests: requests,
      filteredRequests: getFilteredRequests(),
      count: requests.length
    });
    
    // Log each request's key details
    if (requests.length > 0) {
      console.log('📋 Request details:');
      requests.forEach((req, idx) => {
        console.log(`   ${idx + 1}. ${req.formName} (ID: ${req._id?.substr(-6)})`);
        console.log(`      Status: ${req.status}`);
        console.log(`      Requester Division: ${req.requesterDivision}`);
        console.log(`      Current Division: ${req.currentDivision}`);
        console.log(`      Can Activate: ${canActivateRequest(req)}`);
        console.log(`      Is From Own Division: ${isFromOwnDivision(req)}`);
      });
    }
  };

  // ✅ Handle button click on request card
  const handleRequestAction = (request, e) => {
    e.stopPropagation();
    setSelectedRequest(request);
    
    if (request.status === 'pending') {
      // Activate first, then open form
      handleActivateRequest(request._id);
    } else if (request.status.startsWith('forwarded-to-') && request.currentDivision === user.division) {
      // Forwarded request to our division - need to activate it
      handleActivateRequest(request._id);
    } else {
      // Already activated, open form directly
      handleViewForm(request, false);
    }
  };

  // ✅ NEW: Handle save edited form data
  const handleSaveEditedForm = useCallback(async (editedData) => {
    if (!selectedRequest) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/requests/${selectedRequest._id}/update-form-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formData: editedData,
          updatedBy: user.email
        })
      });
      
      if (!response.ok) throw new Error('Failed to update form data');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification('Form updated successfully', 'success');
        // Update the selected request with new data
        setSelectedRequest(prev => ({
          ...prev,
          formData: editedData
        }));
        // Refresh the request list
        await fetchMyQueue();
      } else {
        showTempNotification(result.message || 'Failed to update form', 'error');
      }
    } catch (error) {
      console.error('Error updating form:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, selectedRequest, user, fetchMyQueue, showTempNotification]);

  // ✅ NEW: Handle resubmit after edit
  const handleResubmitForm = useCallback(async (editedData) => {
    if (!selectedRequest) return;
    
    setLoading(true);
    try {
      // First update the form data
      await handleSaveEditedForm(editedData);
      
      // Then resubmit the request
      const response = await fetch(`${API_BASE_URL}/requests/${selectedRequest._id}/resubmit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resubmittedBy: user.email,
          comment: 'Request resubmitted after edits'
        })
      });
      
      if (!response.ok) throw new Error('Failed to resubmit request');
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification('Request resubmitted successfully', 'success');
        // Close the form view
        handleBackFromCustomComponent();
        // Refresh the request list
        await fetchMyQueue();
      } else {
        showTempNotification(result.message || 'Failed to resubmit', 'error');
      }
    } catch (error) {
      console.error('Error resubmitting:', error);
      showTempNotification('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedRequest, user, fetchMyQueue, showTempNotification, handleSaveEditedForm]);

  // ✅ NEW: Handle back from custom component (like RequesterDashboard)
  const handleBackFromCustomComponent = () => {
    setSelectedComponent(null);
    document.body.classList.remove('form-full-page-mode');
    fetchMyQueue();
    showTempNotification('Returned to dashboard', 'info');
  };

  // ✅ NEW: Handle view form - Full page view like RequesterDashboard
  const handleViewForm = (request, editable = false) => {
    document.body.classList.add('form-full-page-mode');
    
    // Store the request for use in callbacks
    setSelectedRequest(request);
    
    // Create a custom FormViewer wrapper with action buttons
    const FormViewerWithActions = ({ formId, formData, user, readOnly, onBack }) => {
      const handleComplete = () => {
        handleApprove(request._id);
      };
      
      const handleRejectClick = () => {
        handleReject(request._id);
      };
      
      const handleReturn = () => {
        handleReturnToEmployee(request._id);
      };
      
      // ✅ FIX 1: Handle forward button click - Show modal
      const handleForward = () => {
        setShowForwardModal(true);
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
            onSave={handleSaveEditedForm}
            onResubmit={handleResubmitForm}
            requestId={request._id}
            requestStatus={request.status}
          />
          
          {/* Action buttons at bottom right - FIXED WIDTH CONTAINER */}
          <div>
            
           {/* Action buttons at bottom right - COMPACT VERSION */}
{!editable && (request.status.includes('under-') || request.status.startsWith('forwarded-to-')) && (
  <div className="form-action-container">
    <div className="action-buttons-row">
                  
                  {isFromOwnDivision(request) ? (
                    // For own division or current division - Forward, Approve, Reject, Return
                    <>
                      {/* ✅ FIX: Only show forward if request is not already forwarded to another division */}
                      {request.status.includes('under-') && !request.status.startsWith('forwarded-to-') && (
                        <button
                          onClick={handleForward}
                          className="action-button btn-forward"
                        >
                          <span className="action-button-icon">📤</span>
                          <span>Forward</span>
                        </button>
                      )}
                      
                      {/* ✅ FIX: Changed "Complete" to "Approve" */}
                      <button
                        onClick={handleComplete}
                        className="action-button btn-approve"
                        disabled={request.currentDivision !== user.division}
                        title={request.currentDivision !== user.division 
                          ? `You can only approve requests currently in ${user.division} division` 
                          : 'Approve this request'}
                      >
                        <span className="action-button-icon">✅</span>
                        <span>Approve</span>
                      </button>
                      
                      <button
                        onClick={handleRejectClick}
                        className="action-button btn-reject"
                      >
                        <span className="action-button-icon">❌</span>
                        <span>Reject</span>
                      </button>
                      
                      <button
                        onClick={handleReturn}
                        className="action-button btn-return"
                      >
                        <span className="action-button-icon">↩️</span>
                        <span>Return</span>
                      </button>
                    </>
                  ) : (
                    // For other divisions - Approve, Reject, Return (no Forward)
                    <>
                      <button
                        onClick={handleComplete}
                        className="action-button btn-approve"
                        disabled={request.currentDivision !== user.division}
                        title={request.currentDivision !== user.division 
                          ? `You can only approve requests currently in ${user.division} division` 
                          : 'Approve this request'}
                      >
                        <span className="action-button-icon">✅</span>
                        <span>Approve</span>
                      </button>
                      
                      <button
                        onClick={handleRejectClick}
                        className="action-button btn-reject"
                      >
                        <span className="action-button-icon">❌</span>
                        <span>Reject</span>
                      </button>
                      
                      <button
                        onClick={handleReturn}
                        className="action-button btn-return"
                      >
                        <span className="action-button-icon">↩️</span>
                        <span>Return</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    };
    
    setSelectedComponent({
      component: FormViewerWithActions,
      config: {
        formId: request.formId || request.formType,
        formData: request.formData || {},
        user: user,
        readOnly: !editable, // Make readOnly opposite of editable
        onBack: handleBackFromCustomComponent
      },
      user: user
    });
  };

  // ✅ Handle view request - JUST OPENS THE FULL PAGE VIEW
  const handleViewRequest = (request, e) => {
    e.stopPropagation();
    handleViewForm(request, false); // Open in view mode
  };

  // ✅ Render main content based on active tab
  const renderContent = () => {
    const filteredRequests = getFilteredRequests();
    
    console.log(`🎯 Rendering content for tab: ${activeTab}`);
    
    switch(activeTab) {
      // ✅ NEW: Notifications Tab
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
              <h2>📊 Dashboard</h2>
              <p className="subtitle">
                Welcome back, {user.name}! ({user.division} Division)
              </p>
        
              {/* Stats Grid */}
              <div className="stats-grid">
                <div className="insa-card stat-card total">
                  <div className="stat-icon">📊</div>
                  <div className="stat-content">
                    <h3>Total Requests</h3>
                    <p className="stat-number">{requests.length}</p>
                  </div>
                </div>
                
                <div className="insa-card stat-card pending">
                  <div className="stat-icon">⏳</div>
                  <div className="stat-content">
                    <h3>Pending Approval</h3>
                    <p className="stat-number">
                      {requests.filter(r => r.status === 'pending' || r.status.startsWith('forwarded-to-')).length}
                    </p>
                  </div>
                </div>
                
                <div className="insa-card stat-card in-review">
                  <div className="stat-icon">🔍</div>
                  <div className="stat-content">
                    <h3>In Review</h3>
                    <p className="stat-number">
                      {requests.filter(r => r.status.includes('under-')).length}
                    </p>
                  </div>
                </div>
                
                <div className="insa-card stat-card completed">
                  <div className="stat-icon">✅</div>
                  <div className="stat-content">
                    <h3>Completed</h3>
                    <p className="stat-number">
                      {requests.filter(r => r.status === 'completed').length}
                    </p>
                  </div>
                </div>
              </div>
        
              {/* Recent Requests Section - PENDING AND FORWARDED REQUESTS */}
              <div className="insa-card recent-requests-section">
                <div className="section-header">
                  <h3>⏳ Requests Needing Your Attention</h3>
                  <div className="header-controls">
                    <button 
                      onClick={fetchMyQueue}
                      className="refresh-small-btn"
                      disabled={loading}
                      title="Refresh requests"
                    >
                      {loading ? '🔄' : '↻'}
                    </button>
                  </div>
                </div>
                
                {loading ? (
                  <div className="recent-requests-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading pending requests...</p>
                  </div>
                ) : requests.filter(r => 
                    (r.status === 'pending' && r.currentDivision === user.division) || 
                    (r.status.startsWith('forwarded-to-') && r.currentDivision === user.division)
                  ).length === 0 ? (
                  <div className="recent-requests-empty">
                    <div className="empty-icon">🎉</div>
                    <h4>No pending requests</h4>
                    <p>All requests have been processed. Great job!</p>
                  </div>
                ) : (
                  <div className="recent-requests-list">
                    {requests
                      .filter(r => 
                        (r.status === 'pending' && r.currentDivision === user.division) || 
                        (r.status.startsWith('forwarded-to-') && r.currentDivision === user.division)
                      )
                      .slice(0, 6) // Limit to 6 most recent
                      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // Sort by newest first
                      .map(request => {
                        const isUrgent = request.priority === 'urgent';
                        const isForwarded = request.status.startsWith('forwarded-to-');
                        
                        return (
                          <div 
                            key={request._id}
                            className={`recent-request-item ${isUrgent ? 'urgent' : ''} ${isForwarded ? 'forwarded' : ''}`}
                          >
                            <div className={`status-indicator ${isForwarded ? 'forwarded' : 'pending'}`}></div>
                            
                            <div className="request-content">
                              <div className="request-header">
                                <h4 className="request-title">
                                  {request.formName || 'Request'}
                                  {isUrgent && <span className="urgent-badge">🔥 URGENT</span>}
                                  {isForwarded && (
                                    <span className="forwarded-badge">
                                      📤 From {request.requesterDivision}
                                    </span>
                                  )}
                                </h4>
                                <span className="request-id">#{request._id?.substr(-6)}</span>
                              </div>
                              
                              <div className="request-details">
                                <div className="requester-info">
                                  <span className="requester-name">{request.requesterName}</span>
                                  <span className="requester-division">{request.requesterDivision}</span>
                                </div>
                                
                                <div className="request-meta">
                                  <span className="request-priority">
                                    {getPriorityBadge(request.priority)}
                                  </span>
                                  <span className="request-status">
                                    {getStatusBadge(request.status)}
                                  </span>
                                  <span className="request-age">
                                    📅 {formatDate(request.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
                
                {/* Show link to pending approval tab if there are more pending requests */}
                {requests.filter(r => 
                  (r.status === 'pending' && r.currentDivision === user.division) || 
                  (r.status.startsWith('forwarded-to-') && r.currentDivision === user.division)
                ).length > 6 && (
                  <div className="view-all-container">
                    <button 
                      className="view-all-btn"
                      onClick={() => {
                        if (typeof window.showApproverTab === 'function') {
                          window.showApproverTab('pending-approval');
                        }
                      }}
                    >
                      View All {requests.filter(r => 
                        (r.status === 'pending' && r.currentDivision === user.division) || 
                        (r.status.startsWith('forwarded-to-') && r.currentDivision === user.division)
                      ).length} Pending Requests →
                    </button>
                  </div>
                )}
              </div>
              
              {/* Optional: Recently Completed Section for reference */}
              {requests.filter(r => r.status === 'completed').length > 0 && (
                <div className="insa-card completed-requests-section">
                  <div className="section-header">
                    <h3>✅ Recently Completed</h3>
                    <span className="count-badge">
                      {requests.filter(r => r.status === 'completed').length} completed
                    </span>
                  </div>
                  <div className="completed-requests-list">
                    {requests
                      .filter(r => r.status === 'completed')
                      .slice(0, 3)
                      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
                      .map(request => (
                        <div key={request._id + '_completed'} className="completed-request-item">
                          <div className="completed-icon">✅</div>
                          <div className="completed-content">
                            <div className="completed-title">{request.formName}</div>
                            <div className="completed-meta">
                              <span className="completed-date">
                                {formatDate(request.updatedAt || request.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          );

      // ✅ NEW: All Requests Tab - HISTORY VIEW (No Actions)
      case 'all-requests':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>📋 {user.division} Division Requests</h2>
              <p className="subtitle">
                View all requests from {user.division} division - History View
              </p>
            </div>

            <div className="insa-card">
              {/* Search and Filter Controls */}
              <div className="all-requests-controls">
                <div className="search-section">
                  <div className="search-container">
                    <div className="search-input-wrapper">
                      <span className="search-icon">🔍</span>
                      <input
                        type="text"
                        placeholder="Search by request ID, form name, or requester..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                      />
                      {searchTerm && (
                        <button 
                          className="clear-search"
                          onClick={() => setSearchTerm('')}
                          title="Clear search"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="right-controls">
                    <button 
                      onClick={() => setDateFilter(dateFilter === 'newest' ? 'oldest' : 'newest')}
                      className="sort-btn"
                    >
                      {dateFilter === 'newest' ? '📅 Newest First' : '📅 Oldest First'}
                    </button>
                    <button 
                      onClick={fetchMyQueue}
                      className="refresh-btn"
                      disabled={loading}
                    >
                      {loading ? '🔄 Loading...' : '↻ Refresh'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Loading State */}
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading all requests...</p>
                </div>
              ) : filteredAllRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No requests found</h3>
                  <p>
                    {requests.length === 0 
                      ? 'No requests in the system yet.' 
                      : 'Try adjusting your filters or search term.'}
                  </p>
                  {(statusFilter !== 'all' || priorityFilter !== 'all' || searchTerm) && (
                    <button 
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                        setPriorityFilter('all');
                      }}
                      className="clear-filters-btn"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="all-requests-table-container">
                  <table className="all-requests-table">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Form</th>
                        <th>Requester</th>
                        <th>Division</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Current Division</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAllRequests.slice(currentPage * 20, (currentPage + 1) * 20).map(request => (
                        <tr 
                          key={request._id}
                          className={`request-row status-${request.status.replace(/-/g, '_')}`}
                          onClick={() => handleViewForm(request, false)}
                        >
                          <td className="request-id-cell">
                            <strong>#{request._id?.substr(-6)}</strong>
                          </td>
                          <td>
                            <div className="form-cell">
                              <div className="form-name">{request.formName || 'Unknown Form'}</div>
                              <div className="form-type">{request.formType || 'General'}</div>
                            </div>
                          </td>
                          <td>
                            <div className="requester-cell">
                              <div className="requester-name">{request.requesterName}</div>
                              <div className="requester-email">{request.requesterEmail}</div>
                            </div>
                          </td>
                          <td>
                            <span className="division-badge">
                              {request.requesterDivision}
                            </span>
                          </td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>{formatDate(request.createdAt)}</td>
                          <td>
                            <span className={`current-division ${request.currentDivision === request.requesterDivision ? 'same' : 'different'}`}>
                              {request.currentDivision || request.requesterDivision}
                            </span>
                          </td>
                          <td>{formatDate(request.updatedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {/* Pagination */}
                  {filteredAllRequests.length > 20 && (
                    <div className="pagination">
                      <button 
                        className="pagination-btn"
                        disabled={currentPage === 0}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                      >
                        ← Previous
                      </button>
                      <span className="page-info">
                        Page {currentPage + 1} of {Math.ceil(filteredAllRequests.length / 20)}
                      </span>
                      <button 
                        className="pagination-btn"
                        disabled={(currentPage + 1) * 20 >= filteredAllRequests.length}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      // ✅ PENDING APPROVAL Tab - ACTIONS HAPPEN HERE (Shows requests CURRENTLY in approver's division)
      case 'pending-approval':
        // ✅✅✅ FIX: Filter for requests CURRENTLY in approver's division that need attention
        const pendingRequestsForDivision = requests.filter(r => 
          // Requests that are CURRENTLY in this division AND need attention
          r.currentDivision === user.division && (
            r.status === 'pending' || 
            r.status.includes('under-') ||
            r.status.startsWith('forwarded-to-')
          )
        );
        
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>⏳ Pending Approval - {user.division} Division</h2>
              <p className="subtitle">
                Requests currently assigned to {user.division} division
              </p>
            </div>

            <div className="insa-card">
              {/* Search and Filter Controls */}
              <div className="all-requests-controls">
                <div className="search-section">
                  <div className="search-container">
                    <div className="search-input-wrapper">
                      <span className="search-icon">🔍</span>
                      <input
                        type="text"
                        placeholder="Search by request ID, form name, or requester..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                      />
                      {searchTerm && (
                        <button 
                          className="clear-search"
                          onClick={() => setSearchTerm('')}
                          title="Clear search"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="right-controls">
                    <button 
                      onClick={() => setDateFilter(dateFilter === 'newest' ? 'oldest' : 'newest')}
                      className="sort-btn"
                    >
                      {dateFilter === 'newest' ? '📅 Newest First' : '📅 Oldest First'}
                    </button>
                    <button 
                      onClick={fetchMyQueue}
                      className="refresh-btn"
                      disabled={loading}
                    >
                      {loading ? '🔄 Loading...' : '↻ Refresh'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Loading State */}
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading pending requests...</p>
                </div>
              ) : pendingRequestsForDivision.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎉</div>
                  <h3>No requests pending in {user.division} division</h3>
                  <p>All requests have been processed. Great job!</p>
                </div>
              ) : (
                <div className="all-requests-table-container">
                  <table className="all-requests-table">
                    <thead>
                      <tr>
                        <th>Request ID</th>
                        <th>Form</th>
                        <th>Requester</th>
                        <th>Original Division</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Current Location</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRequestsForDivision
                        .slice(currentPage * 20, (currentPage + 1) * 20)
                        .map(request => {
                          const isPending = request.status === 'pending';
                          const isInReview = request.status.includes('under-');
                          const isForwarded = request.status.startsWith('forwarded-to-');
                          const isFromDifferentDivision = request.requesterDivision !== user.division;
                          
                          return (
                            <tr 
                              key={request._id}
                              className={`request-row ${isPending ? 'status-pending' : isInReview ? 'status-in-review' : 'status-forwarded'}`}
                            >
                              <td className="request-id-cell">
                                <strong>#{request._id?.substr(-6)}</strong>
                              </td>
                              <td>
                                <div className="form-cell">
                                  <div className="form-name">{request.formName || 'Unknown Form'}</div>
                                  <div className="form-type">{request.formType || 'General'}</div>
                                </div>
                              </td>
                              <td>
                                <div className="requester-cell">
                                  <div className="requester-name">{request.requesterName}</div>
                                  <div className="requester-email">{request.requesterEmail}</div>
                                  {isFromDifferentDivision && (
                                    <div className="forwarded-from-badge">
                                      📤 From {request.requesterDivision}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td>
                                <span className={`division-badge ${isFromDifferentDivision ? 'different-division' : ''}`}>
                                  {request.requesterDivision}
                                </span>
                              </td>
                              <td>{getPriorityBadge(request.priority)}</td>
                              <td>{getStatusBadge(request.status)}</td>
                              <td>{formatDate(request.createdAt)}</td>
                              <td>
                                <span className={`current-division ${request.currentDivision === request.requesterDivision ? 'same' : 'different'}`}>
                                  {request.currentDivision || request.requesterDivision}
                                </span>
                              </td>
                              <td className="action-cell">
                                {isPending ? (
                                  <button 
                                    className="btn-action-start"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRequestAction(request, e);
                                    }}
                                    disabled={loading}
                                  >
                                    🔓 Start Review
                                  </button>
                                ) : isForwarded ? (
                                  <button 
                                    className="btn-action-start"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRequestAction(request, e);
                                    }}
                                    disabled={loading}
                                    title="Forwarded from another division - Click to activate"
                                  >
                                    📤 Activate Forwarded
                                  </button>
                                ) : isInReview ? (
                                  <div className="action-buttons-group">
                                    {/* VIEW BUTTON - Opens the form in full page view */}
                                    <button 
                                      className="btn-action-view"
                                      onClick={(e) => handleViewRequest(request, e)}
                                      disabled={loading}
                                    >
                                      👁️ View Form
                                    </button>
                                  </div>
                                ) : null}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                  
                  {/* Pagination */}
                  {pendingRequestsForDivision.length > 20 && (
                    <div className="pagination">
                      <button 
                        className="pagination-btn"
                        disabled={currentPage === 0}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                      >
                        ← Previous
                      </button>
                      <span className="page-info">
                        Page {currentPage + 1} of {Math.ceil(pendingRequestsForDivision.length / 20)}
                      </span>
                      <button 
                        className="pagination-btn"
                        disabled={(currentPage + 1) * 20 >= pendingRequestsForDivision.length}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case 'my-queue':
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>📋 My Queue - {user.division} Division</h2>
              <div className="header-controls">
                <button 
                  onClick={fetchMyQueue}
                  className="refresh-btn"
                  disabled={loading}
                >
                  {loading ? '🔄 Refreshing...' : '↻ Refresh'}
                </button>
                <button onClick={debugRequests} className="debug-btn">
                  🐛 Debug
                </button>
              </div>
            </div>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading queue...</p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>Queue is empty</h3>
                <p>No requests from {user.division} division.</p>
              </div>
            ) : (
              <div className="queue-table">
                <table>
                  <thead>
                    <tr>
                      <th>Request</th>
                      <th>Requester</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Submitted</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map(request => (
                      <tr key={request._id}>
                        <td>
                          <div className="request-cell">
                            <strong>{request.formName}</strong>
                            <div className="request-id">#{request._id?.substr(-6)}</div>
                            {request.requesterDivision !== user.division && request.currentDivision === user.division && (
                              <div className="forwarded-note">📤 Forwarded from {request.requesterDivision}</div>
                            )}
                          </div>
                        </td>
                        <td>{request.requesterName}</td>
                        <td>{getStatusBadge(request.status)}</td>
                        <td>{getPriorityBadge(request.priority)}</td>
                        <td>{formatDate(request.createdAt)}</td>
                        <td>
                          <button 
                            className="action-btn"
                            onClick={(e) => handleRequestAction(request, e)}
                          >
                            {request.status === 'pending' || 
                             (request.status.startsWith('forwarded-to-') && request.currentDivision === user.division)
                              ? 'Start Review' 
                              : 'View Form'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case 'forwarded':
      case 'completed':
      default:
        return (
          <div className="dashboard-content">
            <div className="dashboard-header">
              <h2>Approver Dashboard</h2>
              <p>Welcome, {user.name}! ({user.division} Division)</p>
              <div className="header-controls">
                <button onClick={fetchMyQueue} className="refresh-btn">
                  ↻ Refresh
                </button>
                <button onClick={debugRequests} className="debug-btn">
                  🐛 Debug
                </button>
              </div>
            </div>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading...</p>
              </div>
            ) : (
              <div className="welcome-info">
                <h4>Select a tab to view requests:</h4>
                <ul className="tab-description">
                  <li><strong>Pending Approval</strong> - Requests CURRENTLY in {user.division} division that need your attention</li>
                  <li><strong>My Queue</strong> - All requests from {user.division} division</li>
                  <li><strong>All Requests</strong> - All requests in the system (admin view)</li>
                </ul>
              </div>
            )}
          </div>
        );
    }
  };

  // If a custom component is selected (FormViewer), render it as FULL PAGE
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
        
        {/* ✅ FIX 1: Forward Modal - Now shows when forward button is clicked */}
        {showForwardModal && selectedRequest && (
          <div className="modal-overlay" onClick={() => setShowForwardModal(false)}>
            <div className="modal-content forward-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>📤 Forward Request</h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowForwardModal(false)}
                >
                  ×
                </button>
              </div>
              
              <div className="modal-body">
                <div className="forward-instructions">
                  <p>Select a division to forward this request to:</p>
                  <p className="request-info">
                    Request: <strong>{selectedRequest.formName}</strong><br />
                    ID: <strong>#{selectedRequest._id?.substr(-6)}</strong>
                  </p>
                </div>
                
                <div className="division-selection">
                  {getAvailableDivisions().map(division => (
                    <div 
                      key={division}
                      className={`division-option ${selectedDivision === division ? 'selected' : ''}`}
                      onClick={() => setSelectedDivision(division)}
                    >
                      <div className="division-icon">
                        {division === 'IT' ? '💻' : 
                         division === 'QA' ? '🔍' : 
                         division === 'MAINTENANCE' ? '🔧' : 
                         '👥'}
                      </div>
                      <div className="division-info">
                        <h4>{division} Division</h4>
                        <p>
                          {division === 'IT' ? 'Information Technology' : 
                           division === 'QA' ? 'Quality Assurance' : 
                           division === 'MAINTENANCE' ? 'Maintenance Department' : 
                           'Human Resources'}
                        </p>
                      </div>
                      {selectedDivision === division && (
                        <div className="selected-check">✓</div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="forward-comment-section">
                  <label htmlFor="forwardComment">Add a comment (optional):</label>
                  <textarea
                    id="forwardComment"
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    placeholder="Add any comments or instructions for the next division..."
                    rows="3"
                  />
                </div>
                
                <div className="forward-action-buttons">
                  <button 
                    className="btn-cancel"
                    onClick={() => {
                      setShowForwardModal(false);
                      setSelectedDivision('');
                      setApprovalComment('');
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn-forward"
                    onClick={() => {
                      if (!selectedDivision) {
                        showTempNotification('Please select a division to forward to', 'error');
                        return;
                      }
                      handleForwardRequest(selectedRequest._id, selectedDivision, approvalComment);
                    }}
                    disabled={loading || !selectedDivision}
                  >
                    {loading ? '🔄 Forwarding...' : '📤 Forward Request'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="approver-dashboard">
      {/* Temporary Notification */}
      {showNotification && notificationMessage && (
        <div className={`notification ${notificationMessage.type}`}>
          {notificationMessage.text}
        </div>
      )}
      
      {/* Forward Division Selection Modal */}
      {showForwardModal && selectedRequest && (
        <div className="modal-overlay" onClick={() => setShowForwardModal(false)}>
          <div className="modal-content forward-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📤 Forward Request</h2>
              <button 
                className="modal-close"
                onClick={() => setShowForwardModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="forward-instructions">
                <p>Select a division to forward this request to:</p>
                <p className="request-info">
                  Request: <strong>{selectedRequest.formName}</strong><br />
                  ID: <strong>#{selectedRequest._id?.substr(-6)}</strong>
                </p>
              </div>
              
              <div className="division-selection">
                {getAvailableDivisions().map(division => (
                  <div 
                    key={division}
                    className={`division-option ${selectedDivision === division ? 'selected' : ''}`}
                    onClick={() => setSelectedDivision(division)}
                  >
                    <div className="division-icon">
                      {division === 'IT' ? '💻' : 
                       division === 'QA' ? '🔍' : 
                       division === 'MAINTENANCE' ? '🔧' : 
                       '👥'}
                    </div>
                    <div className="division-info">
                      <h4>{division} Division</h4>
                      <p>
                        {division === 'IT' ? 'Information Technology' : 
                         division === 'QA' ? 'Quality Assurance' : 
                         division === 'MAINTENANCE' ? 'Maintenance Department' : 
                         'Human Resources'}
                      </p>
                    </div>
                    {selectedDivision === division && (
                      <div className="selected-check">✓</div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="forward-comment-section">
                <label htmlFor="forwardComment">Add a comment (optional):</label>
                <textarea
                  id="forwardComment"
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder="Add any comments or instructions for the next division..."
                  rows="3"
                />
              </div>
              
              <div className="forward-action-buttons">
                <button 
                  className="btn-cancel"
                  onClick={() => {
                    setShowForwardModal(false);
                    setSelectedDivision('');
                    setApprovalComment('');
                  }}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  className="btn-forward"
                  onClick={() => {
                    if (!selectedDivision) {
                      showTempNotification('Please select a division to forward to', 'error');
                      return;
                    }
                    handleForwardRequest(selectedRequest._id, selectedDivision, approvalComment);
                  }}
                  disabled={loading || !selectedDivision}
                >
                  {loading ? '🔄 Forwarding...' : '📤 Forward Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      {renderContent()}
    </div>
  );
};

export default ApproverDashboard;
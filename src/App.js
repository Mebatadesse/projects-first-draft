import React, { useState, useEffect, createContext, useContext } from 'react';
import logo from './assets/logo.png';
import RequesterDashboard from './pages/RequesterDashboard';
import ApproverDashboard from './pages/ApproverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

// Import the API functions
import { loginUser as apiLoginUser, logoutUser } from './services/formApi';

// Create User Context
export const UserContext = createContext();

// Route Protection Helper
export const requireAuth = (user, requiredRole, Component) => {
  if (!user) {
    return (
      <div className="access-denied insa-card">
        <h2>🔒 Access Denied</h2>
        <p>Please login to access this page.</p>
      </div>
    );
  }
  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="access-denied insa-card">
        <h2>🚫 Insufficient Permissions</h2>
        <p>Your role ({user.role}) does not have access to this page.</p>
        <p>Required role: {requiredRole}</p>
      </div>
    );
  }
  return <Component user={user} />;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserContext.Provider');
  }
  return context;
};

// Function to get sidebar items based on role
const getSidebarItems = (role) => {
  if (role === 'requester') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'create-request', label: 'Create Request', icon: '➕' },
      { id: 'my-requests', label: 'My Requests', icon: '📄' },
      { id: 'draft', label: 'Draft', icon: '📝' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  } else if (role === 'approver') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'all-requests', label: 'All Requests', icon: '📄' },
      { id: 'pending-approval', label: 'Pending Approval', icon: '⏳' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  } else if (role === 'admin') {
    return [
      { id: 'notifications', label: 'Notifications', icon: '🔔' },
      { id: 'dashboard', label: 'Dashboard Overview', icon: '📊' },
      { id: 'users', label: 'User Management', icon: '👥' },
      { id: 'all-requests', label: 'All Requests', icon: '📄' },
      { id: 'pending-approval', label: 'Pending Approval', icon: '⏳' },
      { id: 'report', label: 'Report', icon: '📈' }
    ];
  }
  return [];
};

// ✅ UPDATED: All users with correct backend information
const allUsers = {
  'requester': [
    {
      id: '1',
      name: 'Hannah',
      employeeId: 'EMP001',
      email: 'hannah@insa.gov.et',
      password: '123',
      department: 'IT Department',
      role: 'requester',
      division: 'IT'  // ✅ Added division field
    },
    {
      id: '2',
      name: 'Beza',
      employeeId: 'EMP002',
      email: 'beza@insa.gov.et',
      password: '123',
      department: 'QA Department',
      role: 'requester',
      division: 'QA'  // ✅ Added division field
    },
    {
      id: '3',
      name: 'Biniyam',
      employeeId: 'EMP003',
      email: 'biniyam@insa.gov.et',
      password: '123',
      department: 'Maintenance Department',
      role: 'requester',
      division: 'MAINTENANCE'  // ✅ Added division field
    },
    {
      id: '4',
      name: 'Dagim',
      employeeId: 'EMP004',
      email: 'dagim@insa.gov.et',
      password: '123',
      department: 'HR Department',
      role: 'requester',
      division: 'HR'  // ✅ Added division field
    }
  ],
  'approver': [
    {
      id: '5',
      name: 'Selam (IT Approver)',
      employeeId: 'EMP005',
      email: 'selam.it@insa.gov.et',
      password: '123',
      department: 'IT Department',
      role: 'approver',
      division: 'IT'
    },
    {
      id: '6',
      name: 'Mark (QA Approver)',
      employeeId: 'EMP006',
      email: 'mark@insa.gov.et',
      password: '123',
      department: 'QA Department',
      role: 'approver',
      division: 'QA'
    },
    {
      id: '7',
      name: 'Tizita (Maintenance Approver)',
      employeeId: 'EMP007',
      email: 'tizita@insa.gov.et',
      password: '123',
      department: 'Maintenance Department',
      role: 'approver',
      division: 'MAINTENANCE'
    },
    {
      id: '8',
      name: 'Demeke (HR Approver)',
      employeeId: 'EMP008',
      email: 'demeke@insa.gov.et',
      password: '123',
      department: 'HR Department',
      role: 'approver',
      division: 'HR'
    }
  ],
  'admin': [
    {
      id: '9',
      name: 'Nahom',
      employeeId: 'EMP009',
      email: 'nahom@insa.gov.et',
      password: '123',
      department: 'HR Department',
      role: 'admin',
      division: 'HR'
    }
  ]
};

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeSidebarItem, setActiveSidebarItem] = useState('dashboard');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSwitchAccount, setShowSwitchAccount] = useState(false);

  // ✅ Function to switch to a different user
  const switchUser = (user) => {
    setIsLoading(true);
    setShowUserDropdown(false);
    setShowSwitchAccount(false);
    
    // Simulate loading for a smooth transition
    setTimeout(() => {
      setCurrentUser(user);
      localStorage.setItem('insa_user', JSON.stringify(user));
      setActiveSidebarItem('dashboard');
      setIsLoading(false);
      
      console.log(`🔄 Switched to user: ${user.name} (${user.role}, ${user.division})`);
    }, 500);
  };

  // ✅ REAL login function that communicates with backend
  const loginUser = async (email, password) => {
    setIsLoading(true);
    setLoginError('');
    
    try {
      console.log('🔄 Attempting login for:', email);
      
      // Call the actual backend API
      const result = await apiLoginUser(email, password);
      
      if (result.success) {
        console.log('✅ Login successful:', result.user);
        
        // Use the user data from backend response
        const userData = result.user;
        setCurrentUser(userData);
        localStorage.setItem('insa_user', JSON.stringify(userData));
        setActiveSidebarItem('dashboard');
        
        return { success: true, message: 'Login successful' };
      } else {
        console.log('❌ Login failed:', result.error);
        
        // Fallback to demo users if backend is not running
        const demoResult = await demoLoginFallback(email, password);
        if (demoResult.success) {
          return demoResult;
        }
        
        setLoginError(result.error || 'Invalid email or password');
        return { success: false, message: result.error };
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      
      // Try demo login fallback
      const demoResult = await demoLoginFallback(email, password);
      if (demoResult.success) {
        return demoResult;
      }
      
      setLoginError('Cannot connect to server. Please check if backend is running.');
      return { success: false, message: 'Connection failed' };
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Demo login fallback (for development/testing)
  const demoLoginFallback = async (email, password) => {
    console.log('🔄 Trying demo login fallback for:', email);
    
    try {
      // Combine all demo users
      const allDemoUsers = [...allUsers.requester, ...allUsers.approver, ...allUsers.admin];
      const user = allDemoUsers.find(u => u.email === email && u.password === password);
      
      if (user) {
        console.log('✅ Demo login successful for:', user.name);
        
        // Add backend-compatible user object
        const userData = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          division: user.division,
          department: user.department
        };
        
        setCurrentUser(userData);
        localStorage.setItem('insa_user', JSON.stringify(userData));
        setActiveSidebarItem('dashboard');
        
        return { success: true, message: 'Demo login successful' };
      }
    } catch (error) {
      console.error('Demo login fallback error:', error);
    }
    
    return { success: false, message: 'Invalid credentials' };
  };

  // ✅ Logout function
  const logout = async () => {
    try {
      // Call backend logout if needed
      logoutUser();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setCurrentUser(null);
      setShowUserDropdown(false);
      setShowSwitchAccount(false);
      localStorage.removeItem('insa_user');
      setActiveSidebarItem('dashboard');
      console.log('👋 User logged out');
    }
  };

  // ✅ Demo login helper for button clicks
  const demoLogin = async (role) => {
    let credentials;
    
    // Select appropriate user based on role
    switch(role) {
      case 'requester':
        credentials = { email: 'hannah@insa.gov.et', password: '123' };
        break;
      case 'approver':
        credentials = { email: 'selam.it@insa.gov.et', password: '123' };
        break;
      case 'admin':
        credentials = { email: 'nahom@insa.gov.et', password: '123' };
        break;
      default:
        credentials = { email: 'hannah@insa.gov.et', password: '123' };
    }
    
    const result = await loginUser(credentials.email, credentials.password);
    return result;
  };

  // ✅ Get other users of the same role for switching
  const getOtherUsers = () => {
    if (!currentUser) return [];
    
    // Get all users with the same role as current user
    let sameRoleUsers = [];
    if (currentUser.role === 'requester') {
      sameRoleUsers = allUsers.requester;
    } else if (currentUser.role === 'approver') {
      sameRoleUsers = allUsers.approver;
    } else if (currentUser.role === 'admin') {
      sameRoleUsers = allUsers.admin;
    }
    
    // Filter out the current user
    return sameRoleUsers.filter(user => user.email !== currentUser.email);
  };

  // Toggle switch account visibility
  const toggleSwitchAccount = () => {
    setShowSwitchAccount(!showSwitchAccount);
  };

  // ✅ Check for existing user session on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('insa_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setCurrentUser(userData);
        console.log('🔄 Restored user session:', userData);
        
        // Verify user data has required fields
        if (!userData.division && userData.department) {
          // Extract division from department if missing
          const dept = userData.department.toLowerCase();
          if (dept.includes('it')) userData.division = 'IT';
          else if (dept.includes('qa')) userData.division = 'QA';
          else if (dept.includes('maintenance')) userData.division = 'MAINTENANCE';
          else if (dept.includes('hr')) userData.division = 'HR';
          else userData.division = 'Unknown';
          
          // Update stored user data
          localStorage.setItem('insa_user', JSON.stringify(userData));
        }
      } catch (error) {
        console.error('Error restoring user session:', error);
        localStorage.removeItem('insa_user');
      }
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-dropdown-container')) {
        setShowUserDropdown(false);
        setShowSwitchAccount(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <UserContext.Provider value={{ currentUser, logout, isLoading, switchUser }}>
      <div className="App insa-theme">
        {/* INSA Header with Logo & Dropdown */}
        <header className="insa-header">
          <div className="header-top-row">
            <div className="insa-logo-section">
              <div className="insa-logo">
                <img 
                  src={logo} 
                  alt="INSA Logo" 
                  className="insa-logo-image"
                />
              </div>
              <div className="insa-titles">
                <h1>Information Network Security Agency</h1>
                <p>Federal Democratic Republic of Ethiopia</p>
              </div>
              
              {/* User Dropdown in top-right */}
              {currentUser && (
                <div className="user-dropdown-container">
                  <button 
                    className="user-dropdown-trigger"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                  >
                    <div className="user-info-header">
                      <div className="user-avatar-small">{currentUser.name.charAt(0)}</div>
                      <div className="user-details-header">
                        <div className="user-name-header">{currentUser.name}</div>
                        <div className="user-role-header">{currentUser.role.toUpperCase()}</div>
                      </div>
                    </div>
                    <span className="dropdown-arrow">▼</span>
                  </button>
                  
                  {showUserDropdown && (
                    <div className="user-dropdown-menu">
                      <div className="dropdown-user-info">
                        <div className="dropdown-avatar">
                          {currentUser.name.charAt(0)}
                        </div>
                        <div className="dropdown-user-details">
                          <h4>{currentUser.name}</h4>
                          <p className="dropdown-user-role">{currentUser.role.toUpperCase()}</p>
                          <p className="dropdown-user-dept">{currentUser.department}</p>
                          <p className="dropdown-user-division">Division: {currentUser.division}</p>
                          <p className="dropdown-user-email">{currentUser.email}</p>
                        </div>
                      </div>
                      
                      <div className="dropdown-divider"></div>
                      
                      {/* Switch Account Section */}
                      {getOtherUsers().length > 0 && (
                        <>
                          <button 
                            className="switch-account-toggle"
                            onClick={toggleSwitchAccount}
                          >
                            <span className="switch-account-icon">🔄</span>
                            <span className="switch-account-label">Switch Account</span>
                            <span className={`switch-account-arrow ${showSwitchAccount ? 'expanded' : ''}`}>
                              {showSwitchAccount ? '▲' : '▼'}
                            </span>
                          </button>
                          
                          {showSwitchAccount && (
                            <div className="switch-account-section">
                              <div className="switch-account-users">
                                {getOtherUsers().map(user => (
                                  <button
                                    key={user.id}
                                    className="switch-account-user"
                                    onClick={() => switchUser(user)}
                                  >
                                    <span className="user-avatar-small">{user.name.charAt(0)}</span>
                                    <span className="user-info">
                                      <span className="user-name">{user.name}</span>
                                      <span className="user-role">{user.department}</span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="dropdown-divider"></div>
                        </>
                      )}
                      
                      <button className="dropdown-logout" onClick={logout}>
                        <span className="logout-icon">🚪</span>
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="insa-main">
          {isLoading ? (
            <div className="loading insa-card">
              <h2>🔄 {currentUser ? 'Switching Account...' : 'Connecting...'}</h2>
              <p>Please wait while we load your profile</p>
              <div className="loading-spinner"></div>
            </div>
          ) : !currentUser ? (
            <div className="user-selector insa-card">
              <h2>INSA Workflow System</h2>
              <p>Select your role to continue:</p>
              
              {/* Login Error Display */}
              {loginError && (
                <div className="error-message">
                  ❌ {loginError}
                </div>
              )}
              
              <div className="user-buttons">
                <button 
                  onClick={() => demoLogin('requester')} 
                  className="insa-btn primary"
                  disabled={isLoading}
                >
                  {isLoading ? '🔄 Connecting...' : '👤 Employee Access'}
                  <div className="btn-subtext">Submit requests and track status</div>
                  <div className="btn-users-list">
                    <span className="user-badge">Hannah (IT)</span>
                    <span className="user-badge">Beza (QA)</span>
                    <span className="user-badge">Biniyam (Maintenance)</span>
                    <span className="user-badge">Dagim (HR)</span>
                  </div>
                </button>
                <button 
                  onClick={() => demoLogin('approver')} 
                  className="insa-btn secondary"
                  disabled={isLoading}
                >
                  {isLoading ? '🔄 Connecting...' : '👔 Manager Access'}
                  <div className="btn-subtext">Review and approve requests</div>
                  <div className="btn-users-list">
                    <span className="user-badge">Selam (IT)</span>
                    <span className="user-badge">Mark (QA)</span>
                    <span className="user-badge">Tizita (Maintenance)</span>
                    <span className="user-badge">Demeke (HR)</span>
                  </div>
                </button>
                <button 
                  onClick={() => demoLogin('admin')} 
                  className="insa-btn admin"
                  disabled={isLoading}
                >
                  {isLoading ? '🔄 Connecting...' : '👑 Admin Access'}
                  <div className="btn-subtext">System administration and reports</div>
                  <div className="btn-users-list">
                    <span className="user-badge">Nahom</span>
                  </div>
                </button>
              </div>
              
              {/* Backend Status */}
              <div className="backend-status">
                <div className="status-indicator"></div>
                <span>Backend: http://localhost:5001</span>
              </div>
            </div>
          ) : (
            <div className="dashboard-layout">
              {/* Sidebar */}
              <div className="insa-sidebar">
                {/* Sidebar navigation items */}
                <div className="sidebar-nav">
                  {getSidebarItems(currentUser.role).map(item => (
                    <button
                      key={item.id}
                      className={`sidebar-item ${activeSidebarItem === item.id ? 'active' : ''}`}
                      onClick={() => setActiveSidebarItem(item.id)}
                    >
                      <span className="sidebar-icon">{item.icon}</span>
                      <span className="sidebar-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Main content area */}
              <div className="dashboard-main-content">
                {currentUser.role === 'requester' ? (
                  <RequesterDashboard 
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('requester')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'approver' ? (
                  <ApproverDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('approver')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ) : currentUser.role === 'admin' ? (
                  <AdminDashboard
                    user={currentUser}
                    activeTab={activeSidebarItem}
                    sidebarItems={getSidebarItems('admin')}
                    onLogout={logout}
                    onSwitchUser={switchUser}
                  />
                ): (
                  <div className="insa-card">
                    <h2>Unknown User Role</h2>
                    <p>Your role ({currentUser.role}) is not recognized.</p>
                    <button onClick={logout} className="insa-btn primary">
                      Switch User
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </UserContext.Provider>
  );
}

export default App;
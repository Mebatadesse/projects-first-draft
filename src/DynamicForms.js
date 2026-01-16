import React, { useState, useEffect } from 'react';
import DocumentHeader from './components/DocumentHeader';
import FormRenderer from './components/FormRenderer';
import FormFooter from './components/FormFooter';
import { formDefinitions } from './forms/formDefinitions';
import { getFormConfig, getSidebarForms } from './forms/formConfig';
import { submitForm } from './services/formApi';
import './DynamicForms.css';

const BACKEND_URL = 'http://localhost:5001/api';

// ✅ FIXED: Add missing props for draft support
function DynamicForms({ user, onBack, initialFormData, initialFormId, initialPriority }) {
  console.log('🔍 Props received in DynamicForms:', { user, initialFormData, initialFormId, initialPriority });
  
  // ✅ FIXED: Start with draft formId if provided, otherwise default
  const [currentForm, setCurrentForm] = useState(initialFormId || 'DOC_CREATION');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [formData, setFormData] = useState(initialFormData || {});
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredForms, setFilteredForms] = useState([]);
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [priority, setPriority] = useState(initialPriority || 'medium');
  
  console.log('✅ Starting with form:', currentForm, 'from draft ID:', initialFormId);
  
  // **FIXED: Extract division from user data**
  const getUserDivision = () => {
    // First try to get from user.division
    if (user?.division) return user.division;
    
    // Fallback to department mapping
    if (user?.department) {
      const dept = user.department.toLowerCase();
      if (dept.includes('it')) return 'IT';
      if (dept.includes('qa')) return 'QA';
      if (dept.includes('maintenance')) return 'MAINTENANCE';
      if (dept.includes('hr')) return 'HR';
      return user.department;
    }
    
    return 'Unknown';
  };
  
  // **FIXED: Safe user object with all required fields**
  const safeUser = {
    id: user?.id || user?._id || `user_${Date.now()}`,
    name: user?.name || 'User',
    email: user?.email || '',
    role: user?.role || 'requester',
    department: user?.department || 'Unknown Department',
    division: getUserDivision()  // This will be IT, QA, MAINTENANCE, or HR
  };
  
  console.log('✅ Safe user object:', safeUser);
  
  const sidebarForms = getSidebarForms();
  const formConfig = getFormConfig(currentForm);
  const currentFormDef = formDefinitions[currentForm];

  // ✅ FIXED: Reset form when switching, but not when loading from draft
  useEffect(() => {
    // Only reset if we're NOT loading from a draft
    if (!initialFormId || currentForm !== initialFormId) {
      setFormData({});
      setSubmissionStatus(null);
      setPriority('medium');
    }
  }, [currentForm, initialFormId]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredForms(sidebarForms);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = sidebarForms.filter(form => 
        form.title.toLowerCase().includes(query) ||
        form.code.toLowerCase().includes(query)
      );
      setFilteredForms(filtered);
    }
  }, [searchQuery, sidebarForms]);

  // ✅ FIXED: Improved draft loading with proper form ID
  useEffect(() => {
    if (initialFormId && initialFormData) {
      console.log('📝 Loading draft form:', initialFormId);
      // The form is already set to initialFormId from useState
      // Just make sure the data is loaded
      if (JSON.stringify(formData) !== JSON.stringify(initialFormData)) {
        setFormData(initialFormData);
      }
      if (priority !== initialPriority) {
        setPriority(initialPriority || 'medium');
      }
      
      console.log('✅ Draft loaded successfully:', {
        formId: initialFormId,
        formName: formConfig?.formName,
        fieldsCount: Object.keys(initialFormData || {}).length
      });
    }
  }, [initialFormId, initialFormData, initialPriority, formData, priority]);

  // Handle priority change from FormFooter
  const handlePriorityChange = (newPriority) => {
    console.log('📊 Priority changed to:', newPriority);
    setPriority(newPriority);
    
    // Update formData with priority
    setFormData(prev => ({
      ...prev,
      priority: newPriority
    }));
  };

  // NEW: Save as draft function
  const handleSaveDraft = async () => {
    if (!user) {
      alert('Please login first to save draft');
      return;
    }
    
    // Check if form has data
    if (Object.keys(formData).length === 0) {
      alert('Please fill some data before saving as draft');
      return;
    }
    
    setIsSavingDraft(true);
    
    try {
      console.log('💾 Saving draft for:', safeUser.email);
      
      // Get form info
      const formName = currentFormDef?.formName || formConfig?.formName || 'Form';
      const formType = currentFormDef?.formType || 'general';
      
      // Create draft object
      const draft = {
        id: `draft_${Date.now()}`,
        formId: currentForm,
        formName: formName,
        formType: formType,
        formData: {
          ...formData,
          priority: priority
        },
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        user: {
          email: safeUser.email,
          name: safeUser.name,
          division: safeUser.division
        }
      };
      
      // Save to localStorage
      const userDraftsKey = `insa_drafts_${safeUser.email}`;
      const existingDrafts = localStorage.getItem(userDraftsKey);
      let drafts = [];
      
      if (existingDrafts) {
        try {
          drafts = JSON.parse(existingDrafts);
        } catch (error) {
          console.error('Error parsing existing drafts:', error);
        }
      }
      
      // Check if draft with same form already exists
      const existingDraftIndex = drafts.findIndex(d => 
        d.formId === currentForm && 
        JSON.stringify(d.formData) === JSON.stringify(draft.formData)
      );
      
      if (existingDraftIndex !== -1) {
        // Update existing draft
        drafts[existingDraftIndex] = draft;
      } else {
        // Add new draft
        drafts.push(draft);
      }
      
      localStorage.setItem(userDraftsKey, JSON.stringify(drafts));
      
      console.log('✅ Draft saved successfully:', draft.id);
      
      // Show success notification
      setSubmissionStatus({
        type: 'success',
        title: '💾 Draft Saved!',
        message: 'Your form has been saved as a draft.',
        details: [
          `Form: ${formName}`,
          `Draft ID: ${draft.id.substr(-8)}`,
          `Saved to: Your Drafts folder`,
          `You can continue editing from the Drafts tab`
        ]
      });
      
      // Clear form data after saving
      setFormData({});
      setPriority('medium');
      
      // Auto-close notification after 3 seconds
      setTimeout(() => {
        setSubmissionStatus(null);
        if (onBack) {
          onBack();
        }
      }, 3000);
      
    } catch (error) {
      console.error('❌ Error saving draft:', error);
      setSubmissionStatus({
        type: 'error',
        title: '❌ Draft Save Failed',
        message: 'Failed to save draft',
        details: ['Please try again or contact support.']
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  // NEW: Load draft from storage (for URL-based loading)
  const loadDraft = (draftId) => {
    try {
      const userDraftsKey = `insa_drafts_${safeUser.email}`;
      const existingDrafts = localStorage.getItem(userDraftsKey);
      
      if (existingDrafts) {
        const drafts = JSON.parse(existingDrafts);
        const draft = drafts.find(d => d.id === draftId);
        
        if (draft) {
          setFormData(draft.formData);
          setPriority(draft.formData.priority || 'medium');
          setCurrentForm(draft.formId);
          
          console.log('📝 Draft loaded from URL:', draft.formName, 'ID:', draft.formId);
          
          // Show notification
          setSubmissionStatus({
            type: 'info',
            title: '📝 Draft Loaded',
            message: 'Your draft has been loaded. Continue editing.',
            details: [`Form: ${draft.formName}`, 'Make any changes and submit when ready.']
          });
          
          // Clear notification after 3 seconds
          setTimeout(() => {
            setSubmissionStatus(null);
          }, 3000);
        }
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
  };

  const handleFormSubmit = async () => {
    if (!user) {
      alert('Please login first');
      return;
    }
    
    // Check if form has data
    if (Object.keys(formData).length === 0) {
      alert('Please fill the form before submitting');
      return;
    }
    
    setIsSubmitting(true);
    setSubmissionStatus(null);
    
    try {
      console.log(`📤 Submitting form for ${safeUser.name} (${safeUser.division})`);
      console.log('🏢 Division:', safeUser.division);
      console.log('📧 Email:', safeUser.email);
      console.log('📊 Priority:', priority);
      
      // ✅ STEP 1: Verify user exists in backend
      console.log('🔍 Verifying user in backend...');
      
      // CORRECT ENDPOINT: /api/users/:email
      const userCheckResponse = await fetch(`http://localhost:5001/api/users/${safeUser.email}`);
      
      if (!userCheckResponse.ok) {
        throw new Error(`Backend not responding. Status: ${userCheckResponse.status}`);
      }
      
      const userResult = await userCheckResponse.json();
      
      if (!userResult.success) {
        console.error('❌ User not found in backend:', safeUser.email);
        throw new Error(`User ${safeUser.email} not found in system.`);
      }
      
      console.log('✅ User verified in backend:', userResult.data);
      
      // ✅ STEP 2: Get the REAL user ID from backend
      const realUserId = userResult.data.id || userResult.data._id;
      
      if (!realUserId) {
        throw new Error('Could not get user ID from backend');
      }
      
      // ✅ STEP 3: Prepare submission data with priority from state
      const formSubmission = {
        formId: currentForm,
        formName: currentFormDef?.formName || formConfig?.formName || 'Form',
        formType: currentFormDef?.formType || 'general',
        formData: {
          ...formData,
          priority: priority // Use the selected priority
        },
        priority: priority, // Also include at root level for easy access
        user: {
          id: realUserId,  // ✅ Correct MongoDB ID
          name: safeUser.name,
          email: safeUser.email,
          role: safeUser.role,
          division: safeUser.division,
          department: safeUser.department
        }
      };
      
      console.log('📦 Form submission payload:', JSON.stringify(formSubmission, null, 2));
      
      // ✅ STEP 4: Submit to backend using your API function
      const result = await submitForm(formSubmission);
      
      if (result.success) {
        console.log('✅ Submission successful:', result);
        
        // NEW: Remove any draft of this form after successful submission
        const userDraftsKey = `insa_drafts_${safeUser.email}`;
        const existingDrafts = localStorage.getItem(userDraftsKey);
        if (existingDrafts) {
          const drafts = JSON.parse(existingDrafts);
          const updatedDrafts = drafts.filter(d => d.formId !== currentForm);
          localStorage.setItem(userDraftsKey, JSON.stringify(updatedDrafts));
        }
        
        setSubmissionStatus({
          type: 'success',
          title: '✅ Form Submitted Successfully!',
          message: `Your request has been submitted to the ${safeUser.division} workflow system.`,
          details: [
            `Form: ${result.data?.formName || formSubmission.formName}`,
            `Status: Pending (will appear in your Recent Requests)`,
            `Request ID: #${result.data?._id?.substr(-6) || 'N/A'}`,
            `Priority: ${result.data?.priority || formSubmission.priority}`,
            `Submitted to: ${safeUser.division} Division`
          ],
          requestId: result.data?._id
        });
        
        // Auto-return to dashboard after 3 seconds
        setTimeout(() => {
          if (onBack) {
            onBack();
          }
        }, 3000);
        
      } else {
        console.error('❌ Submission failed:', result.error);
        setSubmissionStatus({
          type: 'error',
          title: '❌ Submission Failed',
          message: result.error || 'Failed to submit form',
          details: ['Please check your connection and try again.']
        });
      }
    } catch (error) {
      console.error('🚨 Error during submission:', error);
      setSubmissionStatus({
        type: 'error',
        title: '🚨 Submission Error',
        message: error.message || 'An unexpected error occurred',
        details: [
          'Please check:',
          '1. Backend server is running (http://localhost:5001)',
          '2. Database has users (check http://localhost:5001/api/users)',
          '3. User email matches exactly'
        ]
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (Object.keys(formData).length > 0) {
      if (window.confirm('Cancel changes? You can save as draft first if you want to keep your progress.')) {
        setFormData({});
        setSubmissionStatus(null);
        setPriority('medium'); // Reset priority
      }
    } else if (onBack) {
      onBack();
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // **FIXED: Get approver info based on division**
  const getApproverInfo = () => {
    switch(safeUser.division) {
      case 'IT':
        return { name: 'Selam (IT Approver)', email: 'selam.it@insa.gov.et' };
      case 'QA':
        return { name: 'Mark (QA Approver)', email: 'mark@insa.gov.et' };
      case 'MAINTENANCE':
        return { name: 'Tizita (Maintenance Approver)', email: 'tizita@insa.gov.et' };
      case 'HR':
        return { name: 'Demeke (HR Approver)', email: 'demeke@insa.gov.et' };
      default:
        return { name: 'Division Approver', email: 'approver@insa.gov.et' };
    }
  };

  const approverInfo = getApproverInfo();

  // **NEW: Render submission status**
  const renderSubmissionStatus = () => {
    if (!submissionStatus) return null;
    
    const isSuccess = submissionStatus.type === 'success';
    const isDraft = submissionStatus.title?.includes('Draft');
    
    return (
      <div className={`submission-status ${submissionStatus.type}`}>
        <div className="status-header">
          <div className="status-icon">
            {isDraft ? '💾' : (isSuccess ? '✅' : '❌')}
          </div>
          <h3>{submissionStatus.title}</h3>
        </div>
        
        <div className="status-body">
          <p>{submissionStatus.message}</p>
          
          {submissionStatus.details && submissionStatus.details.length > 0 && (
            <div className="status-details">
              <h4>Details:</h4>
              <ul>
                {submissionStatus.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="status-actions">
            {isSuccess || isDraft ? (
              <>
                <p className="auto-close">⏱️ Returning to dashboard in 3 seconds...</p>
                <button 
                  className="btn-secondary"
                  onClick={() => onBack && onBack()}
                >
                  ← Return to Dashboard Now
                </button>
              </>
            ) : (
              <button 
                className="btn-primary"
                onClick={() => setSubmissionStatus(null)}
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Get priority emoji for display
  const getPriorityEmoji = (priorityLevel) => {
    switch(priorityLevel) {
      case 'urgent': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      case 'low': return '🟢';
      default: return '🟡';
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <button 
            className="back-button"
            onClick={() => onBack && onBack()}
          >
            ← Back to Dashboard
          </button>
        </div>
        
        {/* UPDATED SEARCH COMPONENT WITH NEW CLASS NAMES */}
        <div className="forms-search-container">
          <div className="forms-search-wrapper">
            <span className="forms-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search forms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="forms-search-input"
            />
            {searchQuery && (
              <button 
                className="forms-search-clear"
                onClick={clearSearch}
              >
                ✕
              </button>
            )}
          </div>
        </div>
        
        <div className="form-selector">
          <div className="form-buttons">
            {(searchQuery ? filteredForms : sidebarForms).map((form) => (
              <button 
                key={form.id}
                className={`sidebar-button ${currentForm === form.id ? 'active' : ''}`}
                onClick={() => {
                  setCurrentForm(form.id);
                  setSubmissionStatus(null);
                  setPriority('medium'); // Reset priority when switching forms
                }}
              >
                <span className="button-icon">{form.icon}</span>
                <div className="button-content">
                  <div className="button-title">{form.title}</div>
                  <div className="button-code">{form.code}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="system-info">
            <p><strong>📄 Form:</strong> {formConfig?.formName || 'N/A'}</p>
            <p><strong>👤 User:</strong> {safeUser.name} ({safeUser.division})</p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="form-container">
          <DocumentHeader
            docTitle={formConfig?.docTitle || 'Form'}
            docNo={formConfig?.docNo || 'N/A'}
            issueNo={formConfig?.issueNo || '1'}
            pageInfo={formConfig?.pageInfo || 'Page 1 of 1'}
          />
          
          <div className="form-content">
            {/* Show submission status or form */}
            {submissionStatus ? (
              renderSubmissionStatus()
            ) : (
              <>
                
                {/* Form Renderer */}
                {currentFormDef ? (
                  <FormRenderer
                    formDefinition={currentFormDef}
                    formData={formData}
                    setFormData={setFormData}
                  />
                ) : (
                  <div className="form-error">
                    <p>⚠️ Form configuration not found. Please select another form.</p>
                    <p>Current form ID: {currentForm}</p>
                  </div>
                )}
                
                {/* Form Footer with Priority Selector and Save Draft */}
                <FormFooter
                  onCancel={handleCancel}
                  onSubmit={handleFormSubmit}
                  onSaveDraft={handleSaveDraft} // NEW: Pass draft handler
                  isSubmitting={isSubmitting}
                  isDraftSaving={isSavingDraft} // NEW: Pass draft saving state
                  submitText={isSubmitting ? "⏳ Submitting..." : `📤 Submit to ${safeUser.division} Division`}
                  submitIcon={isSubmitting ? "⏳" : "📤"}
                  cancelText="← Cancel"
                  priority={priority}
                  onPriorityChange={handlePriorityChange}
                />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default DynamicForms;
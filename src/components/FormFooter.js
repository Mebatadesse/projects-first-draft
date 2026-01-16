import React, { useState } from "react";
import "./FormFooter.css";

const FormFooter = ({ 
  onCancel, 
  onSubmit, 
  onSaveDraft, // NEW: Save draft callback
  isSubmitting = false, 
  submitText = "Submit",
  priority = "medium",
  onPriorityChange,
  isDraftSaving = false // NEW: Draft saving state
}) => {
  const [selectedPriority, setSelectedPriority] = useState(priority);

  const handleSubmitClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log("FormFooter: Submit button clicked");
    
    if (onSubmit && typeof onSubmit === "function") {
      onSubmit(e);
    } else {
      console.error("FormFooter: onSubmit is not a function", onSubmit);
    }
  };

  const handleCancel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (onCancel && typeof onCancel === "function") {
      console.log("FormFooter: Calling onCancel prop");
      onCancel();
    }
  };

  // NEW: Handle save draft click
  const handleSaveDraft = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log("FormFooter: Save Draft button clicked");
    
    if (onSaveDraft && typeof onSaveDraft === "function") {
      onSaveDraft(e);
    } else {
      console.error("FormFooter: onSaveDraft is not a function", onSaveDraft);
    }
  };

  const handlePriorityChange = (e) => {
    const newPriority = e.target.value;
    setSelectedPriority(newPriority);
    
    if (onPriorityChange && typeof onPriorityChange === "function") {
      onPriorityChange(newPriority);
    }
  };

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
    <div className="insa-unique-footer-wrapper">
      {/* Footer Buttons with Priority Selector */}
      <div className="insa-footer-button-container no-print">
        {/* Priority Selector */}
        <div className="priority-selector-container">
          <label htmlFor="form-priority" className="priority-label">
            Priority:
          </label>
          <select 
            id="form-priority"
            value={selectedPriority}
            onChange={handlePriorityChange}
            className="priority-select"
            disabled={isSubmitting || isDraftSaving}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🟠 High</option>
            <option value="urgent">🔴 Urgent</option>
          </select>
        </div>

        <div className="footer-actions">
          <button 
            type="button" 
            onClick={handleCancel} 
            className="insa-footer-btn-secondary"
            disabled={isSubmitting || isDraftSaving}
          >
            Cancel
          </button>
          
          {/* NEW: Save as Draft button */}
          <button 
            type="button" 
            onClick={handleSaveDraft} 
            className="insa-footer-btn-draft"
            disabled={isSubmitting || isDraftSaving}
          >
            {isDraftSaving ? (
              <>
                <span className="spinner">⟳</span> Saving...
              </>
            ) : (
              <>
                💾 Save as Draft
              </>
            )}
          </button>
          
          <button 
            type="button" 
            onClick={handleSubmitClick} 
            className="insa-footer-btn-primary"
            disabled={isSubmitting || isDraftSaving}
          >
            {isSubmitting ? (
              <>
                <span className="spinner">⟳</span> Processing...
              </>
            ) : (
              submitText
            )}
          </button>
        </div>
      </div>
      
      <br />
      
      {/* Footer Warning */}
      <div className="insa-footer-warning-block">
        <div className="insa-footer-divider-line"></div>
        <div className="insa-footer-amharic-text">
          ከመጠቀምዎ በፊት ትክክለኛው ቅጽ መሆኑን ያረጋግጡ ።
        </div>
        <div className="insa-footer-english-text">
          PLEASE MAKE SURE THAT THIS IS THE CORRECT ISSUE BEFORE USE
        </div>
      </div>
    </div>
  );
};

export default FormFooter;
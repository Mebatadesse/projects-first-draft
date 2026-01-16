// components/ApprovalFlow.js
import React from 'react';
import './ApprovalFlow.css';

const ApprovalFlow = ({ 
  submission, 
  currentStep = 0, 
  approvalFlow = [], 
  currentApprover, 
  nextApprover,
  status = 'pending'
}) => {
  
  const getStepStatus = (index) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'pending';
  };

  const getApproverTitle = (role) => {
    const titles = {
      'head': 'Department Head',
      'deputy': 'Deputy Director',
      'director': 'Director',
      'division': 'Division Head',
      'expert': 'Technical Expert',
      'quality': 'Quality Assurance',
      'final': 'Final Approval'
    };
    return titles[role] || role;
  };

  return (
    <div className="approval-flow-container">
      <h3>📋 Approval Workflow</h3>
      
      <div className="approval-flow-status">
        <div className={`status-badge status-${status}`}>
          {status.toUpperCase()}
        </div>
        {currentApprover && (
          <div className="current-approver">
            <strong>Current Approver:</strong> {currentApprover}
          </div>
        )}
        {nextApprover && (
          <div className="next-approver">
            <strong>Next Approver:</strong> {nextApprover}
          </div>
        )}
      </div>

      <div className="approval-steps">
        {approvalFlow.map((step, index) => (
          <div key={index} className={`approval-step ${getStepStatus(index)}`}>
            <div className="step-indicator">
              <div className="step-number">{index + 1}</div>
              <div className="step-connector"></div>
            </div>
            <div className="step-content">
              <div className="step-title">{getApproverTitle(step)}</div>
              <div className="step-status">
                {getStepStatus(index) === 'completed' && '✅ Approved'}
                {getStepStatus(index) === 'current' && '⏳ In Progress'}
                {getStepStatus(index) === 'pending' && '⏳ Waiting'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {submission && (
        <div className="submission-meta">
          <div className="meta-item">
            <span className="meta-label">Submission ID:</span>
            <span className="meta-value">{submission.submissionId || `SRMS-${submission.id}`}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Submitted By:</span>
            <span className="meta-value">{submission.backendResponse?.submittedByName || 'Unknown'}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Submission Time:</span>
            <span className="meta-value">
              {new Date(submission.submittedAt).toLocaleString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalFlow;
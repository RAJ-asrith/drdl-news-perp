import React, { useState, useEffect } from "react";
import "./RejectDialog.css";

export default function RejectDialog({ newsNo, onCancel, onConfirm, loading }) {
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    
    document.addEventListener("keydown", handleEscape);
    // Prevent body scroll when modal is open
    document.body.style.overflow = "hidden";
    
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [onCancel]);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  const handleConfirm = () => {
    if (!remarks.trim()) {
      setError("Rejection remarks are required");
      return;
    }
    setError("");
    onConfirm(remarks.trim());
  };

  const handleRemarksChange = (e) => {
    setRemarks(e.target.value);
    if (error) setError("");
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">
            <span className="reject-icon">❌</span>
            Reject News Item
          </h2>
          <button 
            className="modal-close-btn" 
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>
        
        <div className="modal-body">
          <div className="news-info">
            <strong>News No:</strong> <span className="news-number">{newsNo}</span>
          </div>
          
          <div className="form-group">
            <label htmlFor="rejection-remarks" className="form-label">
              Rejection Remarks <span className="required">*</span>
            </label>
            <textarea
              id="rejection-remarks"
              className={`form-textarea ${error ? 'error' : ''}`}
              placeholder="Please provide detailed remarks for rejection..."
              value={remarks}
              onChange={handleRemarksChange}
              disabled={loading}
              rows={4}
              maxLength={500}
            />
            {error && <div className="error-message">{error}</div>}
            <div className="character-count">
              {remarks.length}/500 characters
            </div>
          </div>
        </div>
        
        <div className="modal-footer">
          <button 
            className="btn btn-secondary" 
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            className="btn btn-danger" 
            onClick={handleConfirm}
            disabled={loading || !remarks.trim()}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Rejecting...
              </>
            ) : (
              <>
                <span className="reject-icon">❌</span>
                Confirm Reject
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

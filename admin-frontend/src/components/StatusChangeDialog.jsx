import React from 'react';

const StatusChangeDialog = ({ 
  newsNo, 
  currentStatus, 
  newStatus, 
  onConfirm, 
  onCancel, 
  loading,
  item
}) => {
  
  const getStatusIcon = (status) => {
    switch(status) {
      case 'ACTIVE': return '🟢';
      case 'FORTHCOMING': return '🔔';
      case 'TOBEUPDATED': return '⏳';
      case 'ARCHIVED': return '📦';
      case 'REJECTED': return '❌';
      default: return '📰';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'ACTIVE': return 'Active';
      case 'FORTHCOMING': return 'Forthcoming';
      case 'TOBEUPDATED': return 'To Be Updated';
      case 'ARCHIVED': return 'Archived';
      case 'REJECTED': return 'Rejected';
      default: return status;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'ACTIVE': return '#10b981';
      case 'FORTHCOMING': return '#f59e0b';
      case 'TOBEUPDATED': return '#ed8936';
      case 'ARCHIVED': return '#6366f1';
      case 'REJECTED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="admin-dialog-overlay">
      <div className="admin-dialog-content status-change-dialog">
        {/* Header */}
        <div className="admin-dialog-header">
          <h3>🔄 Confirm Status Change</h3>
          <div className="admin-dialog-subtitle">
            Are you sure you want to change the status of this news item?
          </div>
        </div>

        {/* Body */}
        <div className="admin-dialog-body">
          {/* News Item Info */}
          <div className="news-info-box">
            <div className="news-label">News Number:</div>
            <div className="news-number-display">
              <span className="news-number">#{newsNo}</span>
            </div>
          </div>

          {/* Status Change Preview */}
          <div className="status-change-preview">
            <div className="status-change-item">
              <div className="status-change-label">Current Status:</div>
              <div 
                className="status-preview-badge current"
                style={{ backgroundColor: `${getStatusColor(currentStatus)}15`, 
                         border: `2px solid ${getStatusColor(currentStatus)}`, 
                         color: getStatusColor(currentStatus) }}
              >
                {getStatusIcon(currentStatus)} {getStatusLabel(currentStatus)}
              </div>
            </div>

            <div className="status-change-arrow">
              <div className="arrow-icon">➡️</div>
            </div>

            <div className="status-change-item">
              <div className="status-change-label">New Status:</div>
              <div 
                className="status-preview-badge new"
                style={{ backgroundColor: `${getStatusColor(newStatus)}15`, 
                         border: `2px solid ${getStatusColor(newStatus)}`, 
                         color: getStatusColor(newStatus) }}
              >
                {getStatusIcon(newStatus)} {getStatusLabel(newStatus)}
              </div>
            </div>
          </div>

          {/* ✅ REMOVED: All "This action will:" warning boxes */}
        </div>

        {/* Actions */}
        <div className="admin-dialog-actions">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="admin-btn admin-btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="admin-btn admin-btn-primary status-change-confirm-btn"
            style={{ backgroundColor: getStatusColor(newStatus) }}
          >
            {loading ? (
              <>
                <span className="loading-spinner-small"></span>
                Changing...
              </>
            ) : (
              <>
                {getStatusIcon(newStatus)} Confirm Change
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatusChangeDialog;

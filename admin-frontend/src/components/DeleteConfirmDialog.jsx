import React from 'react';

const DeleteConfirmDialog = ({ newsNo, onCancel, onConfirm, loading }) => {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      onConfirm();
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <div className="admin-dialog-overlay" onClick={onCancel}>
      <div 
        className="admin-dialog-content admin-delete-dialog"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyPress}
      >
        <div className="admin-dialog-header">
          <h3>🗑️ Confirm Delete</h3>
          <div className="admin-dialog-subtitle danger">
            ⚠️ This action cannot be undone!
          </div>
        </div>
        
        <div className="admin-dialog-body">
          <div className="admin-delete-warning">
            <div className="delete-icon">🗑️</div>
            <div className="delete-message">
              <p className="delete-title">
                Are you sure you want to <strong className="delete-highlight">permanently delete</strong> news item?
              </p>
              <div className="delete-details">
                <div className="news-number-display">
                  <span className="news-label">News Number:</span>
                  <span className="news-number">#{newsNo}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-warning-box">
            <div className="warning-icon">⚠️</div>
            <div className="warning-text">
              <strong>Warning:</strong> This will permanently remove this news item from the database. 
              It cannot be recovered after deletion.
            </div>
          </div>

          <div className="admin-delete-consequences">
            <h4>📋 What will happen:</h4>
            <ul className="consequences-list">
              <li>✅ News item will be removed from all lists</li>
              <li>✅ No longer visible to users</li>
              <li>✅ Cannot be restored</li>
              <li>✅ Audit trail will be maintained</li>
            </ul>
          </div>
        </div>
        
        <div className="admin-dialog-actions">
          <button 
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            ❌ Cancel
          </button>
          <button 
            type="button"
            className="admin-btn admin-btn-danger admin-delete-confirm-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? '🔄 Deleting...' : `🗑️ Delete Permanently`}
          </button>
        </div>
        
        <div className="admin-dialog-footer">
          <div className="admin-keyboard-shortcuts">
            💡 <strong>Shortcuts:</strong> Enter to confirm • Escape to cancel
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmDialog;

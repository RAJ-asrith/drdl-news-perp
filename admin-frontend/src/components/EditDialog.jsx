import React, { useState, useEffect } from 'react';
import './edit-dialog.css';

const EditDialog = ({ editData, onCancel, onConfirm, loading }) => {
  const [formData, setFormData] = useState({
    message: editData.message || '',
    eventFromDate: editData.eventFromDate || '',
    eventToDate: editData.eventToDate || ''
  });
  
  const [errors, setErrors] = useState({});
  const [warnings, setWarnings] = useState({});

  // ✅ Get today's date in YYYY-MM-DD format for validation
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // ✅ FIXED: Enhanced date validation with correct comparison
  const validateDates = (fromDate, toDate, changedField = null) => {
    const newErrors = {};
    const newWarnings = {};
    const today = getTodayDate();

    console.log('🔍 Validating dates:', { fromDate, toDate, changedField });

    if (fromDate && toDate) {
      const fromDateObj = new Date(fromDate + 'T00:00:00'); // ✅ Add time to avoid timezone issues
      const toDateObj = new Date(toDate + 'T00:00:00');     // ✅ Add time to avoid timezone issues
      
      console.log('📅 Date objects:', { fromDateObj, toDateObj });
      console.log('📅 Comparison:', fromDateObj.getTime(), 'vs', toDateObj.getTime());
      
      // ✅ FIXED: End date must be after or equal to start date
      if (fromDateObj.getTime() > toDateObj.getTime()) {
        console.log('❌ End date is before start date');
        newErrors.eventToDate = 'End date must be after or equal to start date';
      } else {
        console.log('✅ Dates are valid');
      }
      
      // ✅ Warning for same date events
      if (fromDateObj.getTime() === toDateObj.getTime()) {
        newWarnings.eventToDate = 'Start and end dates are the same (single-day event)';
      }
    }

    // ✅ Individual date validations
    if (fromDate) {
      const fromDateObj = new Date(fromDate + 'T00:00:00');
      const todayObj = new Date(today + 'T00:00:00');
      
      if (fromDateObj.getTime() < todayObj.getTime()) {
        newWarnings.eventFromDate = 'Start date is in the past';
      }
    }

    if (toDate) {
      const toDateObj = new Date(toDate + 'T00:00:00');
      const todayObj = new Date(today + 'T00:00:00');
      
      if (toDateObj.getTime() < todayObj.getTime()) {
        newWarnings.eventToDate = 'End date is in the past';
      }
    }

    // ✅ Special validation: If user selects end date first without start date
    if (toDate && !fromDate && changedField === 'eventToDate') {
      newErrors.eventFromDate = 'Please select start date first';
      newErrors.eventToDate = 'Start date is required before setting end date';
    }

    console.log('🔍 Validation result:', { newErrors, newWarnings });
    return { newErrors, newWarnings };
  };

  const handleChange = (field, value) => {
    console.log('🔄 Field changed:', field, '=', value);
    
    const updatedFormData = {
      ...formData,
      [field]: value
    };

    setFormData(updatedFormData);
    
    // ✅ FIXED: Clear ALL errors and warnings first
    setErrors(prev => {
      const updated = { ...prev };
      delete updated[field];
      // Clear related date errors when changing dates
      if (field === 'eventFromDate') {
        delete updated.eventToDate;
      }
      if (field === 'eventToDate') {
        delete updated.eventFromDate;
      }
      return updated;
    });

    setWarnings(prev => {
      const updated = { ...prev };
      delete updated[field];
      // Clear related date warnings when changing dates
      if (field === 'eventFromDate') {
        delete updated.eventToDate;
      }
      if (field === 'eventToDate') {
        delete updated.eventFromDate;
      }
      return updated;
    });

    // ✅ Real-time date validation
    if (field === 'eventFromDate' || field === 'eventToDate') {
      // Small delay to ensure state is updated
      setTimeout(() => {
        const { newErrors, newWarnings } = validateDates(
          field === 'eventFromDate' ? value : updatedFormData.eventFromDate,
          field === 'eventToDate' ? value : updatedFormData.eventToDate,
          field
        );

        console.log('🔄 Setting new errors:', newErrors);
        console.log('🔄 Setting new warnings:', newWarnings);

        // ✅ Only set errors/warnings if they exist
        setErrors(prev => {
          const filtered = { ...prev };
          // Remove date-related errors first
          delete filtered.eventFromDate;
          delete filtered.eventToDate;
          // Add new errors if they exist
          return { ...filtered, ...newErrors };
        });

        setWarnings(prev => {
          const filtered = { ...prev };
          // Remove date-related warnings first
          delete filtered.eventFromDate;
          delete filtered.eventToDate;
          // Add new warnings if they exist
          return { ...filtered, ...newWarnings };
        });
      }, 100);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // ✅ Message validation
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    }

    // ✅ Date validation
    const { newErrors: dateErrors } = validateDates(
      formData.eventFromDate, 
      formData.eventToDate
    );
    
    Object.assign(newErrors, dateErrors);
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const updatedData = {
        newsNo: editData.newsNo,
        message: formData.message,
        eventFromDate: formData.eventFromDate,
        eventToDate: formData.eventToDate
      };
      onConfirm(updatedData);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  // ✅ Helper function to safely get values
  const getValue = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }
    return value;
  };

  // ✅ Format status for display
  const formatStatus = (status) => {
    if (!status || status === 'null' || status === null) return 'N/A';
    
    switch(status) {
      case 'TOBEUPDATED': return 'TO BE UPDATED';
      case 'FORTHCOMING': return 'FORTHCOMING';
      case 'ACTIVE': return 'ACTIVE';
      case 'ARCHIVED': return 'ARCHIVED';
      case 'REJECTED': return 'REJECTED';
      case 'DELETED': return 'DELETED';
      default: return status;
    }
  };

  // ✅ DEBUG: Log state changes
  useEffect(() => {
    console.log('🔍 Current errors:', errors);
    console.log('🔍 Current warnings:', warnings);
    console.log('🔍 Form data:', formData);
  }, [errors, warnings, formData]);

  return (
    <div className="edit-fullscreen-overlay" onClick={onCancel}>
      <div 
        className="edit-fullscreen-content"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyPress}
        tabIndex={0}
      >
        {/* Header */}
        <div className="edit-header">
          <div className="edit-title">
            <h2>✏️ Edit News Item</h2>
            <span className="edit-subtitle">News No: #{editData.newsNo}</span>
          </div>
          <button onClick={onCancel} className="close-btn">✕</button>
        </div>

        {/* Content */}
        <div className="edit-content">
          <div className="edit-form">
            {/* Message Field */}
            <div className="form-group">
              <label>📝 Message *</label>
              <textarea
                value={formData.message}
                onChange={(e) => handleChange('message', e.target.value)}
                className={errors.message ? 'error' : ''}
                placeholder="Enter the news message..."
                rows={6}
                maxLength={2000}
                autoFocus
              />
              {errors.message && (
                <div className="error-message">{errors.message}</div>
              )}
              <div className="char-count">
                {formData.message.length}/2000 characters
              </div>
            </div>

            {/* Date Fields with Enhanced Validation */}
            <div className="date-row">
              <div className="form-group">
                <label>📅 Event Start Date</label>
                <div className="date-input-wrapper">
                  <input
                    type="date"
                    value={formData.eventFromDate}
                    onChange={(e) => handleChange('eventFromDate', e.target.value)}
                    className={errors.eventFromDate ? 'error' : warnings.eventFromDate ? 'warning' : ''}
                  />
                  <div className="calendar-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 3h-1V1h-2v2H8V1H6v2H5C3.89 3 3 3.9 3 5v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" fill="currentColor"/>
                    </svg>
                  </div>
                </div>
                {errors.eventFromDate && (
                  <div className="error-message">
                    <span className="error-icon">❌</span>
                    {errors.eventFromDate}
                  </div>
                )}
                {!errors.eventFromDate && warnings.eventFromDate && (
                  <div className="warning-message">
                    <span className="warning-icon">⚠️</span>
                    {warnings.eventFromDate}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label>📅 Event End Date</label>
                <div className="date-input-wrapper">
                  <input
                    type="date"
                    value={formData.eventToDate}
                    onChange={(e) => handleChange('eventToDate', e.target.value)}
                    className={errors.eventToDate ? 'error' : warnings.eventToDate ? 'warning' : ''}
                    min={formData.eventFromDate || getTodayDate()} // ✅ Dynamic min based on start date
                  />
                  <div className="calendar-icon">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 3h-1V1h-2v2H8V1H6v2H5C3.89 3 3 3.9 3 5v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" fill="currentColor"/>
                    </svg>
                  </div>
                </div>
                {errors.eventToDate && (
                  <div className="error-message">
                    <span className="error-icon">❌</span>
                    {errors.eventToDate}
                  </div>
                )}
                {!errors.eventToDate && warnings.eventToDate && (
                  <div className="warning-message">
                    <span className="warning-icon">⚠️</span>
                    {warnings.eventToDate}
                  </div>
                )}
                {!formData.eventFromDate && !errors.eventToDate && (
                  <div className="info-message">
                    <span className="info-icon">ℹ️</span>
                    Select start date to enable end date
                  </div>
                )}
              </div>
            </div>

            {/* Display Info */}
            <div className="info-section">
              <h3>📋 News Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Category:</span>
                  <span className="info-value">{getValue(editData.category1)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Directorate:</span>
                  <span className="info-value">{getValue(editData.directorate)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Posted By:</span>
                  <span className="info-value">{getValue(editData.postedBy)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Status:</span>
                  <span className={`status-badge ${editData.status?.toLowerCase() || 'default'}`}>
                    {formatStatus(editData.status)}
                  </span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">On Behalf Of:</span>
                  <span className="info-value">{getValue(editData.onBehalfOf)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Contact:</span>
                  <span className="info-value">{getValue(editData.contactNumber)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Post Date:</span>
                  <span className="info-value">
                    {editData.postDate ? new Date(editData.postDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Purse No:</span>
                  <span className="info-value">{getValue(editData.purseNo)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="edit-actions">
          <button 
            onClick={onCancel}
            className="btn-secondary"
            disabled={loading}
          >
            ❌ Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="btn-primary"
            disabled={loading || !formData.message.trim() || Object.keys(errors).length > 0}
          >
            {loading ? '🔄 Saving...' : '✅ Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditDialog;

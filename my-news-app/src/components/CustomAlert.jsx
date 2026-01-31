import React from 'react'
import "../styles/CustomAlert.css";

const CustomAlert = ({ message, type = 'info', onClose, isVisible }) => {
  if (!isVisible) return null

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅'
      case 'error':
        return '❌'
      case 'warning':
        return '⚠️'
      default:
        return 'ℹ️'
    }
  }

  const getTitle = () => {
    switch (type) {
      case 'success':
        return 'Success'
      case 'error':
        return 'Error'
      case 'warning':
        return 'Warning'
      default:
        return 'Information'
    }
  }

  return (
    <div className="custom-alert-overlay">
      <div className={`custom-alert-popup ${type}`}>
        <div className="alert-header">
          <span className="alert-icon">{getIcon()}</span>
          <h3 className="alert-title">{getTitle()}</h3>
        </div>
        <div className="alert-body">
          <p className="alert-message">{message}</p>
        </div>
        <div className="alert-footer">
          <button className="alert-btn" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

export default CustomAlert

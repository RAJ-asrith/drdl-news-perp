import React from "react";

export default function UserNewsRow({
  item,
  includeRemarks,
  visibleColumns = {}
}) {
  // ✅ Don't render if status is DELETED
  if (item.status === 'DELETED') {
    return null;
  }

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const [year, month, day] = dateString.split('-');
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateString;
    }
  };

  const formatCategory = (category) => {
    if (!category) return "-";
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatDronaStatus = (drdlSiteInDrona) => {
    if (drdlSiteInDrona === "true") return "✅ Yes";
    if (drdlSiteInDrona === "false") return "❌ No";
    return "-";
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'ACTIVE': { color: '#28a745', icon: '🟢' },
      'TOBEUPDATED': { color: '#fd7e14', icon: '⏳' },
      'FORTHCOMING': { color: '#ffc107', icon: '🔔' },
      'ARCHIVED': { color: '#6f42c1', icon: '📦' },
      'REJECTED': { color: '#dc3545', icon: '❌' }
    };

    const config = statusConfig[status] || { color: '#6c757d', icon: '❓' };
    
    return (
      <span 
        className="status-badge"
        style={{ 
          backgroundColor: config.color,
          color: 'white',
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '0.8rem',
          fontWeight: '500',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        {config.icon} {status.replace('TOBEUPDATED', 'TO BE UPDATED')}
      </span>
    );
  };

  const handleViewAttachment = (filename) => {
    const attachmentUrl = `http://localhost:8080/api/files/${filename}`;
    window.open(attachmentUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {visibleColumns.newsNo !== false && (
        <td className="table-cell news-no">{item.newsNo}</td>
      )}
      
      {visibleColumns.message !== false && (
        <td className="table-cell message-cell">
          <div className="message-content">
            <span className="message-text">{item.message}</span>
          </div>
        </td>
      )}
      
      {visibleColumns.postDate !== false && (
        <td className="table-cell date-cell post-date">{formatDate(item.postDate)}</td>
      )}
      
      {visibleColumns.category1 !== false && (
        <td className="table-cell category-cell">{formatCategory(item.category1)}</td>
      )}
      
      {visibleColumns.onBehalfOf !== false && (
        <td className="table-cell scientist-cell">{item.onBehalfOf || "-"}</td>
      )}
      
      {visibleColumns.directorate !== false && (
        <td className="table-cell directorate-cell">{item.directorate}</td>
      )}
      
      {visibleColumns.contactNumber !== false && (
        <td className="table-cell contact-cell">{item.contactNumber || "-"}</td>
      )}
      
      {visibleColumns.eventFromDate !== false && (
        <td className="table-cell date-cell">{formatDate(item.eventFromDate)}</td>
      )}
      
      {visibleColumns.eventToDate !== false && (
        <td className="table-cell date-cell">{formatDate(item.eventToDate)}</td>
      )}
      
      {visibleColumns.drona !== false && (
        <td className="table-cell drona-cell">{formatDronaStatus(item.drdlSiteInDrona)}</td>
      )}
      
      {visibleColumns.attachment !== false && (
        <td className="table-cell attachment-cell">
          {item.firstFile ? (
            <button
              className="btn btn-attachment"
              onClick={() => handleViewAttachment(item.firstFile)}
              title="Open attachment in new tab"
            >
              <i className="icon-attachment"></i>
              View Document
            </button>
          ) : (
            <span className="no-attachment">No Document</span>
          )}
        </td>
      )}
      
      {visibleColumns.status !== false && (
        <td className="table-cell status-cell">
          {getStatusBadge(item.status)}
        </td>
      )}
      
      {includeRemarks && (
        <td className="table-cell remarks-cell">
          <span className="remarks-text">{item.rejectRemarks || "—"}</span>
        </td>
      )}
    </>
  );
}

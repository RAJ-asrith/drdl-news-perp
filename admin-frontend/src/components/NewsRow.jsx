import React, { useState } from "react";
import StatusChangeModal from "./StatusChangeDialog";

export default function NewsRow({
  item,
  includeRemarks,
  onReject,
  onStatusUpdate,
  visibleColumns = {},
  isSelected = false
}) {
  const [status, setStatus] = useState(item.status);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusChange, setStatusChange] = useState({ from: '', to: '' });

  // Function to format date from YYYY-MM-DD to DD-MM-YYYY
  const formatDate = (dateString) => {
    if (!dateString) return "";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}-${month}-${year}`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateString;
    }
  };

  // Function to format category display
  const formatCategory = (category) => {
    if (!category) return "-";
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Function to format DRONA status
  const formatDronaStatus = (drdlSiteInDrona) => {
    if (drdlSiteInDrona === "true") return "✅ Yes";
    if (drdlSiteInDrona === "false") return "❌ No";
    return "-";
  };

  const handleStatusChange = (newStatus) => {
    console.log(`Request to change status from ${status} to ${newStatus} for news ${item.newsNo}`);
    
    if (newStatus === "REJECTED") {
      onReject(item);
      return;
    }

    if (newStatus !== status) {
      setStatusChange({ from: status, to: newStatus });
      setShowStatusModal(true);
    }
  };

  const confirmStatusChange = async () => {
    try {
      setIsUpdating(true);
      setShowStatusModal(false);
      
      setStatus(statusChange.to);
      
      if (onStatusUpdate) {
        await onStatusUpdate(item.newsNo, statusChange.to);
        console.log(`Successfully updated status from ${statusChange.from} to ${statusChange.to}`);
      }
    } catch (error) {
      console.error("Failed to update status:", error);
      setStatus(statusChange.from);
      alert(`Failed to update status: ${error.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const cancelStatusChange = () => {
    setShowStatusModal(false);
    const selectElement = document.getElementById(`status-select-${item.newsNo}`);
    if (selectElement) {
      selectElement.value = status;
    }
  };

  const handleViewAttachment = (filename) => {
    const attachmentUrl = `http://localhost:8080/api/files/${filename}`;
    window.open(attachmentUrl, '_blank', 'noopener,noreferrer');
  };

  React.useEffect(() => {
    setStatus(item.status);
  }, [item.status]);

  return (
    <>
      {/* NEW ORDER: newsNo → message → postDate → category → onBehalfOf → directorate → contactNumber → postedBy → fromDate → toDate → drona → attachment → status */}
      
      {/* 1. News No */}
      {visibleColumns.newsNo !== false && (
        <td className="table-cell news-no">{item.newsNo}</td>
      )}
      
      {/* 2. Message */}
      {visibleColumns.message !== false && (
        <td className="table-cell message-cell">
          <div className="message-content">
            <span className="message-text">{item.message}</span>
          </div>
        </td>
      )}
      
      {/* 3. Post Date */}
      {visibleColumns.postDate !== false && (
        <td className="table-cell date-cell post-date">{formatDate(item.postDate)}</td>
      )}
      
      {/* 4. Category */}
      {visibleColumns.category1 !== false && (
        <td className="table-cell category-cell">{formatCategory(item.category1)}</td>
      )}
      
      {/* 5. On Behalf Of */}
      {visibleColumns.onBehalfOf !== false && (
        <td className="table-cell scientist-cell">{item.onBehalfOf || "-"}</td>
      )}
      
      {/* 6. Directorate */}
      {visibleColumns.directorate !== false && (
        <td className="table-cell directorate-cell">{item.directorate}</td>
      )}
      
      {/* 7. Contact Number */}
      {visibleColumns.contactNumber !== false && (
        <td className="table-cell contact-cell">{item.contactNumber || "-"}</td>
      )}
      
      {/* 8. Posted By */}
      {visibleColumns.postedBy !== false && (
        <td className="table-cell">{item.postedBy}</td>
      )}
      
      {/* 9. From Date */}
      {visibleColumns.eventFromDate !== false && (
        <td className="table-cell date-cell">{formatDate(item.eventFromDate)}</td>
      )}
      
      {/* 10. To Date */}
      {visibleColumns.eventToDate !== false && (
        <td className="table-cell date-cell">{formatDate(item.eventToDate)}</td>
      )}
      
      {/* 11. DRONA */}
      {visibleColumns.drona !== false && (
        <td className="table-cell drona-cell">{formatDronaStatus(item.drdlSiteInDrona)}</td>
      )}
      
      {/* 12. Attachment */}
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
      
      {/* 13. Status */}
      {visibleColumns.status !== false && (
        <td className="table-cell status-cell">
          <select
            id={`status-select-${item.newsNo}`}
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="status-select"
            disabled={isUpdating}
          >
            <option value="ACTIVE">Active</option>
            <option value="FORTHCOMING">Forthcoming</option>
            <option value="TOBEUPDATED">To Be Updated</option>
            <option value="ARCHIVED">Archived</option>
            <option value="REJECTED">Rejected</option>
          </select>
          {isUpdating && <span className="updating-indicator">Updating...</span>}
        </td>
      )}
      
      {/* 14. Remarks (only for rejected items) */}
      {includeRemarks && (
        <td className="table-cell remarks-cell">
          <span className="remarks-text">{item.rejectRemarks || "—"}</span>
        </td>
      )}

      {showStatusModal && (
        <StatusChangeModal
          newsNo={item.newsNo}
          fromStatus={statusChange.from}
          toStatus={statusChange.to}
          onConfirm={confirmStatusChange}
          onCancel={cancelStatusChange}
          loading={isUpdating}
        />
      )}
    </>
  );
}

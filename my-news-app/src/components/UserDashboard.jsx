import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../styles/UserDashboard.css'

export default function UserDashboard() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('userId') || 'USER12';
  const userName = searchParams.get('userName') || 'Current User';

  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  // ✅ Go to page dropdown state
  const [goToPageValue, setGoToPageValue] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [pageSearchTerm, setPageSearchTerm] = useState('');

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: 'newsNo',
    direction: 'desc'
  });

  // Function to extract color and clean message
  const extractMessageColor = (message) => {
    const colorMatch = message.match(/\[COLOR:(#[a-fA-F0-9]{6})\]/)
    return {
      color: colorMatch ? colorMatch[1] : '#374151',
      cleanMessage: message.replace(/ ?\[COLOR:#[a-fA-F0-9]{6}\]/g, '').trim()
    }
  }

  // Fetch user's news data
  useEffect(() => {
    const fetchUserNews = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:8080/api/news?page=0&size=100');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();

        const userPosts = data.content
          .filter(item => 
            (item.postedBy === userId || item.postedBy === userName) && 
            item.status !== 'DELETED' // ✅ Filter out DELETED items
          )
          .map(item => {
            const { color, cleanMessage } = extractMessageColor(item.message || '');
            return {
              ...item,
              originalMessage: item.message,
              message: cleanMessage,
              messageColor: color
            };
          });

        setNewsData(userPosts);
      } catch (error) {
        console.error('❌ Error fetching user news:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserNews();
  }, [userId, userName]);

  // Format date for display - DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const [year, month, day] = dateString.split('-');
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  };

  // Enhanced date matching for search
  const matchesDate = (dateString, searchTerm) => {
    if (!dateString || !searchTerm) return false;
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return false;
      
      const searchLower = searchTerm.toLowerCase().trim();
      
      const formats = [
        formatDate(dateString),
        formatDate(dateString).replace(/\//g, '-'),
        date.toISOString().split('T')[0],
        date.toLocaleDateString('en-GB', { 
          day: '2-digit', 
          month: 'short', 
          year: 'numeric' 
        }),
        date.toLocaleDateString('en-GB', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        }),
        String(date.getDate()).padStart(2, '0'),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getFullYear()),
        date.toLocaleDateString('en-GB', { month: 'long' }),
        date.toLocaleDateString('en-GB', { month: 'short' }),
      ];
      
      return formats.some(format => 
        format.toLowerCase().includes(searchLower)
      );
      
    } catch (error) {
      return false;
    }
  };

  const formatCategory = (category) => {
    if (!category) return "-";
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const handleViewAttachment = (filename) => {
    const attachmentUrl = `http://localhost:8080/api/files/${filename}`;
    window.open(attachmentUrl, '_blank', 'noopener,noreferrer');
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'ACTIVE': { color: '#28a745', icon: '✅' },
      'TOBEUPDATED': { color: '#fd7e14', icon: '⏳' },
      'FORTHCOMING': { color: '#6c757d', icon: '🔔' },
      'ARCHIVED': { color: '#6f42c1', icon: '📦' },
      'REJECTED': { color: '#dc3545', icon: '❌' }
    };
    const config = statusConfig[status] || { color: '#6c757d', icon: '❓' };
    return (
      <span className="status-badge" style={{ backgroundColor: config.color }}>
        {config.icon} {status.replace('TOBEUPDATED', 'TO BE UPDATED')}
      </span>
    );
  };

  const filteredData = newsData.filter(item => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    return (
      item.newsNo?.toString().toLowerCase().includes(searchLower) ||
      item.message?.toLowerCase().includes(searchLower) ||
      item.onBehalfOf?.toLowerCase().includes(searchLower) ||
      item.directorate?.toLowerCase().includes(searchLower) ||
      item.category1?.toLowerCase().includes(searchLower) ||
      item.status?.toLowerCase().includes(searchLower) ||
      item.rejectRemarks?.toLowerCase().includes(searchLower) ||
      matchesDate(item.postDate, searchTerm) ||
      matchesDate(item.eventFromDate, searchTerm) ||
      matchesDate(item.eventToDate, searchTerm)
    );
  });

  const getSortedData = (data) => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      if (sortConfig.key === 'newsNo') {
        aValue = parseInt(aValue) || 0;
        bValue = parseInt(bValue) || 0;
      } else if (sortConfig.key === 'postDate' || sortConfig.key === 'eventFromDate' || sortConfig.key === 'eventToDate') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      } else if (typeof aValue === 'string') {
        aValue = aValue?.toLowerCase() || '';
        bValue = bValue?.toLowerCase() || '';
      } else {
        aValue = aValue || '';
        bValue = bValue || '';
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <span className="sort-icon">⇅</span>;
    }
    return sortConfig.direction === 'asc' ? 
      <span className="sort-icon active">↑</span> : 
      <span className="sort-icon active">↓</span>;
  };

  const sortedData = getSortedData(filteredData);

  // Pagination calculations
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = sortedData.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const goToPage = (page) => {
    setCurrentPage(page);
    setGoToPageValue(''); 
    setDropdownOpen(false);
    setPageSearchTerm('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPrevious = () => {
    if (currentPage > 1) goToPage(currentPage - 1);
  };

  const goToNext = () => {
    if (currentPage < totalPages) goToPage(currentPage + 1);
  };

  // ✅ Get filtered page numbers based on search
  const getFilteredPageNumbers = () => {
    const allPages = Array.from({ length: totalPages }, (_, i) => i + 1);
    
    if (!pageSearchTerm) {
      return allPages;
    }
    
    return allPages.filter(pageNum => 
      pageNum.toString().includes(pageSearchTerm)
    );
  };

  // ✅ Handle page selection from dropdown
  const handlePageSelect = (pageNum) => {
    goToPage(pageNum);
  };

  // ✅ Handle dropdown toggle
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
    if (!dropdownOpen) {
      setPageSearchTerm('');
    }
  };

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.go-to-page-dropdown')) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) return (
    <div className="user-dashboard">
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your posts...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="user-dashboard">
      <div className="error">
        <p>⚠️ Error: {error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    </div>
  );

  return (
    <div className="user-dashboard">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="header-left">
            <h1>📊 My News Posts Dashboard</h1>
            <p>👤 {userName} ({userId})</p>
          </div>
          <button 
            className="create-btn"
            onClick={() => {
              const url = `/new-post?userId=${userId}&userName=${userName}`;
              window.open(url, '_blank', 'noopener,noreferrer');
            }}
          >
            ➕ Create New Post
          </button>
        </div>
      </div>

      {/* Search & Stats */}
      <div className="controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search posts, dates (17/09/2025, Sep 2025, September), status, remarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button 
              className="clear-btn"
              onClick={() => setSearchTerm('')}
            >
              ✕
            </button>
          )}
        </div>
        <div className="stats">
          <span className="total">Total: {newsData.length} posts</span>
          <span className="filtered">
            {searchTerm ? `Found: ${sortedData.length}` : `Showing: ${sortedData.length}`}
          </span>
          {sortedData.length > 0 && (
            <span className="page-info">
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="table-container">
        {sortedData.length === 0 && searchTerm ? (
          <div className="no-results">
            <p>🔍 No posts found for "{searchTerm}"</p>
            <p className="search-help">💡 Try searching by: News number, message text, dates (17/09/2025, Sep 2025, September), category, status, or remarks</p>
            <button onClick={() => setSearchTerm('')}>Clear Search</button>
          </div>
        ) : sortedData.length === 0 ? (
          <div className="empty">
            <p>📭 You haven't created any posts yet</p>
            <button 
              onClick={() => {
                const url = `/new-post?userId=${userId}&userName=${userName}`;
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
            >
              Create Your First Post
            </button>
          </div>
        ) : (
          <>
            {/* ✅ ENHANCED PAGINATION WITH SEARCHABLE DROPDOWN */}
            {totalPages > 1 && (
              <div className="pagination-top">
                <div className="pagination-info">
                  Showing {startIndex + 1}-{Math.min(endIndex, sortedData.length)} of {sortedData.length} posts
                </div>
                <div className="pagination-controls">
                  <button 
                    className="page-btn"
                    onClick={goToPrevious}
                    disabled={currentPage === 1}
                  >
                    ← Previous
                  </button>
                  
                  <div className="page-numbers">
                    {[...Array(totalPages)].map((_, index) => {
                      const pageNum = index + 1;
                      const showPage = pageNum === 1 || 
                                      pageNum === totalPages || 
                                      Math.abs(pageNum - currentPage) <= 1;
                      
                      if (!showPage) {
                        if (pageNum === 2 && currentPage > 4) return <span key={pageNum} className="dots">...</span>;
                        if (pageNum === totalPages - 1 && currentPage < totalPages - 3) return <span key={pageNum} className="dots">...</span>;
                        return null;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          className={`page-number ${currentPage === pageNum ? 'active' : ''}`}
                          onClick={() => goToPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button 
                    className="page-btn"
                    onClick={goToNext}
                    disabled={currentPage === totalPages}
                  >
                    Next →
                  </button>
                  
                  {/* ✅ SEARCHABLE DROPDOWN FOR GO TO PAGE */}
                  {totalPages > 1 && (
                    <div className="go-to-page-dropdown">
                      <label className="go-to-page-label">Go to page:</label>
                      <div className="dropdown-container">
                        <button 
                          className="dropdown-trigger"
                          onClick={toggleDropdown}
                        >
                          Select Page ({totalPages} total) ▼
                        </button>
                        
                        {dropdownOpen && (
                          <div className="dropdown-menu">
                            <div className="dropdown-search">
                              <input
                                type="text"
                                placeholder="🔍 Search page..."
                                value={pageSearchTerm}
                                onChange={(e) => setPageSearchTerm(e.target.value)}
                                className="page-search-input"
                              />
                            </div>
                            <div className="dropdown-options">
                              {getFilteredPageNumbers().length > 0 ? (
                                getFilteredPageNumbers().map(pageNum => (
                                  <div
                                    key={pageNum}
                                    className={`dropdown-option ${currentPage === pageNum ? 'active' : ''}`}
                                    onClick={() => handlePageSelect(pageNum)}
                                  >
                                    Page {pageNum} {currentPage === pageNum ? '(current)' : ''}
                                  </div>
                                ))
                              ) : (
                                <div className="dropdown-option no-results">
                                  No pages found for "{pageSearchTerm}"
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <table className="posts-table">
              <thead>
                <tr>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('newsNo')}
                    title="Click to sort by News Number"
                  >
                    News No. {getSortIcon('newsNo')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('message')}
                    title="Click to sort by Message"
                  >
                    Message {getSortIcon('message')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('postDate')}
                    title="Click to sort by Post Date"
                  >
                    Post Date {getSortIcon('postDate')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('category1')}
                    title="Click to sort by Category"
                  >
                    Category {getSortIcon('category1')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('onBehalfOf')}
                    title="Click to sort by On Behalf Of"
                  >
                    On Behalf Of {getSortIcon('onBehalfOf')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('directorate')}
                    title="Click to sort by Directorate"
                  >
                    Directorate {getSortIcon('directorate')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('eventFromDate')}
                    title="Click to sort by From Date"
                  >
                    From Date {getSortIcon('eventFromDate')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('eventToDate')}
                    title="Click to sort by To Date"
                  >
                    To Date {getSortIcon('eventToDate')}
                  </th>
                  <th>Attachment</th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('status')}
                    title="Click to sort by Status"
                  >
                    Status {getSortIcon('status')}
                  </th>
                  <th 
                    className="sortable-header"
                    onClick={() => handleSort('rejectRemarks')}
                    title="Click to sort by Remarks"
                  >
                    Remarks {getSortIcon('rejectRemarks')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item) => (
                  <tr key={item.newsNo}>
                    <td className="news-no">#{item.newsNo}</td>
                    <td className="message">
                      <div 
                        className="message-text" 
                        style={{ color: item.messageColor }}
                      >
                        {item.message}
                      </div>
                    </td>
                    <td className="date">{formatDate(item.postDate)}</td>
                    <td className="category">{formatCategory(item.category1)}</td>
                    <td>{item.onBehalfOf || '-'}</td>
                    <td>{item.directorate || '-'}</td>
                    <td className="date">{formatDate(item.eventFromDate)}</td>
                    <td className="date">{formatDate(item.eventToDate)}</td>
                    <td className="attachment">
                      {item.firstFile ? (
                        <button
                          className="attachment-btn"
                          onClick={() => handleViewAttachment(item.firstFile)}
                        >
                          📎 View
                        </button>
                      ) : (
                        <span className="no-file">No File</span>
                      )}
                    </td>
                    <td className="status">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="remarks">
                      {item.status === 'REJECTED' && item.rejectRemarks ? (
                        <div className="remarks-text" title={item.rejectRemarks}>
                          {item.rejectRemarks}
                        </div>
                      ) : (
                        <span className="no-remarks">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

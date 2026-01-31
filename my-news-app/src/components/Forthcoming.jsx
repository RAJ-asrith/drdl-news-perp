import React, { useState, useEffect } from 'react'
import '../styles/Forthcoming.css'

const Forthcoming = () => {
  const [forthcomingNews, setForthcomingNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredNews, setFilteredNews] = useState([])
  
  // ✅ Go to page dropdown state
  const [goToPageValue, setGoToPageValue] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [pageSearchTerm, setPageSearchTerm] = useState('')
  
  // Filter states
  const [filters, setFilters] = useState({
    category: '',
    department: '',
    dateRange: 'all',
    customFromDate: '',
    customToDate: ''
  })
  
  const itemsPerPage = 6

  // Fixed category options
  const categoryOptions = ['General', 'Technical', 'Managerial', 'IT News']
  const [departments, setDepartments] = useState([])

  useEffect(() => {
    fetchForthcomingNews()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [searchTerm, filters, forthcomingNews])

  // ✅ Function to clean message by removing color tags only
  const cleanMessage = (message) => {
    if (!message) return 'No message available'
    
    // Remove color tags but keep the clean message
    return message.replace(/ ?\[COLOR:#[a-fA-F0-9]{6}\]/g, '').trim()
  }

  const fetchForthcomingNews = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('http://localhost:8080/api/news?page=0&size=1000')
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
      const data = await response.json()

      const forthcomingItems = data.content
        .filter(item => item.status === 'FORTHCOMING')
        .map(item => ({
          newsNo: item.newsNo || item.id,
          message: cleanMessage(item.message || ''), // ✅ Clean message without color tags
          originalMessage: item.message, // ✅ Keep original for reference
          eventFromDate: item.eventFromDate,
          eventToDate: item.eventToDate,
          postDate: item.postDate,
          onBehalfOf: item.onBehalfOf,
          directorate: item.directorate,
          category1: item.category1,
          firstFile: item.firstFile,
          postedBy: item.postedBy,
          contactNumber: item.contactNumber,
          hasAttachment: !!item.firstFile
        }))
        .sort((a, b) => new Date(a.eventFromDate) - new Date(b.eventFromDate))

      setForthcomingNews(forthcomingItems)
      
      const uniqueDepartments = [...new Set(forthcomingItems.map(item => item.directorate).filter(Boolean))]
      setDepartments(uniqueDepartments.sort())
      setTotalItems(forthcomingItems.length)
    } catch (error) {
      console.error('❌ Error fetching forthcoming news:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Enhanced date matching function
  const matchesDate = (dateString, searchTerm) => {
    if (!dateString || !searchTerm) return false;
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return false;
      
      const searchLower = searchTerm.toLowerCase().trim();
      
      const formats = [
        formatDisplayDate(dateString),
        date.toLocaleDateString('en-GB'),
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
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        `${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`,
        formatDisplayDate(dateString).replace(/-/g, '/'),
        formatDisplayDate(dateString).replace(/-/g, '.'),
        formatDisplayDate(dateString).replace(/-/g, ' '),
      ];
      
      return formats.some(format => 
        format.toLowerCase().includes(searchLower)
      );
      
    } catch (error) {
      return false;
    }
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const applyFilters = () => {
    let filtered = forthcomingNews

    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      
      filtered = filtered.filter(item => 
        item.newsNo?.toString().toLowerCase().includes(searchLower) ||
        item.message?.toLowerCase().includes(searchLower) ||
        item.onBehalfOf?.toLowerCase().includes(searchLower) ||
        item.directorate?.toLowerCase().includes(searchLower) ||
        item.category1?.toLowerCase().includes(searchLower) ||
        item.postedBy?.toLowerCase().includes(searchLower) ||
        matchesDate(item.eventFromDate, searchTerm) ||
        matchesDate(item.eventToDate, searchTerm) ||
        matchesDate(item.postDate, searchTerm) ||
        item.firstFile?.toLowerCase().includes(searchLower)
      )
    }

    if (filters.category) {
      filtered = filtered.filter(item => item.category1?.toUpperCase() === filters.category.toUpperCase())
    }

    if (filters.department) {
      filtered = filtered.filter(item => item.directorate === filters.department)
    }

    if (filters.dateRange !== 'all') {
      const today = new Date()
      let startDate, endDate

      switch (filters.dateRange) {
        case 'next-week':
          startDate = new Date(today)
          endDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
          break
        case 'next-month':
          startDate = new Date(today)
          endDate = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())
          break
        case 'next-3-months':
          startDate = new Date(today)
          endDate = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate())
          break
        case 'custom':
          if (filters.customFromDate && filters.customToDate) {
            startDate = new Date(filters.customFromDate)
            endDate = new Date(filters.customToDate)
          }
          break
        default:
          break
      }

      if (startDate && endDate) {
        filtered = filtered.filter(item => {
          const eventStart = new Date(item.eventFromDate)
          const eventEnd = new Date(item.eventToDate)
          return (eventStart >= startDate && eventStart <= endDate) ||
                 (eventEnd >= startDate && eventEnd <= endDate) ||
                 (eventStart <= startDate && eventEnd >= endDate)
        })
      }
    }

    setFilteredNews(filtered)
    setTotalItems(filtered.length)
    setCurrentPage(1)
  }

  const clearAllFilters = () => {
    setSearchTerm('')
    setFilters({
      category: '',
      department: '',
      dateRange: 'all',
      customFromDate: '',
      customToDate: ''
    })
  }

  const getSafeFileUrl = (filename) => {
    if (!filename) return null
    const encodedFilename = encodeURIComponent(filename)
    return `http://localhost:8080/api/files/${encodedFilename}`
  }

  const handleAttachmentClick = (filename) => {
    if (filename) {
      const fileUrl = getSafeFileUrl(filename)
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const truncateMessage = (message, maxLength = 150) => {
    if (!message) return 'No message available'
    if (message.length <= maxLength) return message
    return message.substring(0, maxLength) + '...'
  }

  // ✅ Enhanced Pagination logic
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentItems = filteredNews.slice(startIndex, endIndex)

  const goToPage = (page) => {
    setCurrentPage(page)
    setGoToPageValue('')
    setDropdownOpen(false)
    setPageSearchTerm('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToPrevious = () => {
    if (currentPage > 1) goToPage(currentPage - 1)
  }

  const goToNext = () => {
    if (currentPage < totalPages) goToPage(currentPage + 1)
  }

  // ✅ Get filtered page numbers based on search
  const getFilteredPageNumbers = () => {
    const allPages = Array.from({ length: totalPages }, (_, i) => i + 1)
    
    if (!pageSearchTerm) {
      return allPages
    }
    
    return allPages.filter(pageNum => 
      pageNum.toString().includes(pageSearchTerm)
    )
  }

  // ✅ Handle page selection from dropdown
  const handlePageSelect = (pageNum) => {
    goToPage(pageNum)
  }

  // ✅ Handle dropdown toggle
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen)
    if (!dropdownOpen) {
      setPageSearchTerm('')
    }
  }

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.go-to-page-dropdown-forthcoming')) {
        setDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }))
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.category) count++
    if (filters.department) count++
    if (filters.dateRange !== 'all') count++
    if (searchTerm) count++
    return count
  }

  if (loading) return (
    <div className="forthcoming-container">
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <p>Loading forthcoming events...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="forthcoming-container">
      <div className="error-state">
        <h2>⚠️ Error Loading Events</h2>
        <p>Could not load forthcoming events: {error}</p>
        <button onClick={fetchForthcomingNews}>Try Again</button>
      </div>
    </div>
  )

  return (
    <div className="forthcoming-container">
      <div className="page-header">
        <h1>🗓️ Forthcoming Events</h1>
        <div className="stats-badge">
          {totalItems} Events Found
        </div>
      </div>

      {/* ✅ STATIC SEARCH AND FILTER SECTION - Always Visible */}
      <div className="search-filter-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="🔍 Search by news#, message, dates (25-08-2025, Aug 2025), organizer, department, category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="clear-search">
              ✕
            </button>
          )}
        </div>

        {searchTerm && (
          <div className="search-help">
            💡 <strong>Search Tips:</strong> Try "25-08-2025", "Aug 2025", "August", "2025", news numbers, organizer names, departments, or content keywords
          </div>
        )}

        {/* ✅ STATIC FILTERS PANEL - Always Visible */}
        <div className="filters-panel">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">Category</label>
              <select 
                value={filters.category} 
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="filter-select"
              >
                <option value="">All Categories</option>
                {categoryOptions.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Department</label>
              <select 
                value={filters.department} 
                onChange={(e) => handleFilterChange('department', e.target.value)}
                className="filter-select"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Time Period</label>
              <select 
                value={filters.dateRange} 
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className="filter-select"
              >
                <option value="all">All Time</option>
                <option value="next-week">Next 7 Days</option>
                <option value="next-month">Next 30 Days</option>
                <option value="next-3-months">Next 3 Months</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
          </div>

          {filters.dateRange === 'custom' && (
            <div className="custom-date-range">
              <div className="date-inputs">
                <div className="date-input-group">
                  <label className="date-label">From Date</label>
                  <input
                    type="date"
                    value={filters.customFromDate}
                    onChange={(e) => handleFilterChange('customFromDate', e.target.value)}
                    className="date-input"
                  />
                </div>
                <div className="date-input-group">
                  <label className="date-label">To Date</label>
                  <input
                    type="date"
                    value={filters.customToDate}
                    onChange={(e) => handleFilterChange('customToDate', e.target.value)}
                    min={filters.customFromDate}
                    className="date-input"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ✅ ACTIVE FILTERS WITH INLINE CLEAR ALL */}
        {getActiveFiltersCount() > 0 && (
          <div className="active-filters">
            <span className="active-filters-label">Active filters:</span>
            {searchTerm && (
              <span className="filter-tag">
                Search: "{searchTerm.length > 20 ? searchTerm.substring(0, 20) + '...' : searchTerm}"
                <button onClick={() => setSearchTerm('')}>✕</button>
              </span>
            )}
            {filters.category && (
              <span className="filter-tag">
                Category: {filters.category}
                <button onClick={() => handleFilterChange('category', '')}>✕</button>
              </span>
            )}
            {filters.department && (
              <span className="filter-tag">
                Department: {filters.department}
                <button onClick={() => handleFilterChange('department', '')}>✕</button>
              </span>
            )}
            {filters.dateRange !== 'all' && (
              <span className="filter-tag">
                Period: {filters.dateRange === 'custom' ? 'Custom Range' : filters.dateRange.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                <button onClick={() => handleFilterChange('dateRange', 'all')}>✕</button>
              </span>
            )}
            <button onClick={clearAllFilters} className="clear-all-btn-inline">
              Clear All
            </button>
          </div>
        )}
      </div>

      {totalItems === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h2>No Events Found</h2>
          <p>No events match your current search and filter criteria.</p>
          {searchTerm && (
            <div className="search-suggestions">
              <p><strong>Search Suggestions:</strong></p>
              <ul>
                <li>Try searching with dates like "25-08-2025", "Aug 2025", or just "2025"</li>
                <li>Search by department names or organizer names</li>
                <li>Use category keywords like "technical", "general", "managerial"</li>
                <li>Search by news numbers (e.g., "14092504")</li>
              </ul>
            </div>
          )}
          <button onClick={clearAllFilters} className="clear-search-btn">
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          {/* ✅ ENHANCED PAGINATION ABOVE EVENTS GRID */}
          {totalPages > 1 && (
            <div className="pagination-top-forthcoming">
              <div className="pagination-info-forthcoming">
                Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of {totalItems} events
                {searchTerm && <span className="search-result-info"> • Found by search: "{searchTerm}"</span>}
              </div>
              <div className="pagination-controls-forthcoming">
                <button 
                  className="page-btn-forthcoming"
                  onClick={goToPrevious}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                
                <div className="page-numbers-forthcoming">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        className={`page-number-forthcoming ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => goToPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button 
                  className="page-btn-forthcoming"
                  onClick={goToNext}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
                
                {/* ✅ SEARCHABLE DROPDOWN FOR GO TO PAGE */}
                {totalPages > 1 && (
                  <div className="go-to-page-dropdown-forthcoming">
                    <label className="go-to-page-label-forthcoming">Go to page:</label>
                    <div className="dropdown-container-forthcoming">
                      <button 
                        className="dropdown-trigger-forthcoming"
                        onClick={toggleDropdown}
                      >
                        Select Page ({totalPages} total) ▼
                      </button>
                      
                      {dropdownOpen && (
                        <div className="dropdown-menu-forthcoming">
                          <div className="dropdown-search-forthcoming">
                            <input
                              type="text"
                              placeholder="🔍 Search page..."
                              value={pageSearchTerm}
                              onChange={(e) => setPageSearchTerm(e.target.value)}
                              className="page-search-input-forthcoming"
                            />
                          </div>
                          <div className="dropdown-options-forthcoming">
                            {getFilteredPageNumbers().length > 0 ? (
                              getFilteredPageNumbers().map(pageNum => (
                                <div
                                  key={pageNum}
                                  className={`dropdown-option-forthcoming ${currentPage === pageNum ? 'active' : ''}`}
                                  onClick={() => handlePageSelect(pageNum)}
                                >
                                  Page {pageNum} {currentPage === pageNum ? '(current)' : ''}
                                </div>
                              ))
                            ) : (
                              <div className="dropdown-option-forthcoming no-results">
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

          {/* Events Grid */}
          <div className="events-grid">
            {currentItems.map((item, index) => (
              <div key={`event-${item.newsNo}-${index}`} className="event-card">
                <div className="event-header">
                  <div className="event-meta">
                    <span className="event-id">#{item.newsNo}</span>
                    <span className="event-category">{item.category1 || 'General'}</span>
                  </div>
                  {item.hasAttachment && (
                    <button 
                      className="attachment-button"
                      onClick={() => handleAttachmentClick(item.firstFile)}
                      title={`View attachment: ${item.firstFile}`}
                    >
                      View
                    </button>
                  )}
                </div>

                <div className="event-dates">
                  <div className="date-range">
                    <span className="date-label">Event Period</span>
                    <span className="date-value">
                      {formatDisplayDate(item.eventFromDate)} → {formatDisplayDate(item.eventToDate)}
                    </span>
                  </div>
                  {item.postDate && (
                    <div className="post-date">
                      <span className="date-label">Posted</span>
                      <span className="date-value">{formatDisplayDate(item.postDate)}</span>
                    </div>
                  )}
                </div>

                <div className="event-content">
                  {/* ✅ MESSAGE IN BLACK COLOR ONLY - No style color */}
                  <div className="event-message">
                    {truncateMessage(item.message)}
                  </div>
                </div>

                <div className="event-footer">
                  <div className="organizer-info">
                    <div className="info-item">
                      <span className="info-label">Published by:</span>
                      <span className="info-value">{item.onBehalfOf || 'TBA'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Department:</span>
                      <span className="info-value">{item.directorate || 'TBA'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Forthcoming

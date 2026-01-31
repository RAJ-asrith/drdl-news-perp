import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './export-panel.css';

const ExportPanel = ({ newsData, onClose }) => {
  const [exportFormat, setExportFormat] = useState('excel');
  const [dateRange, setDateRange] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  
  // Multiple selections using arrays
  const [selectedDirectorates, setSelectedDirectorates] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState(['ACTIVE', 'FORTHCOMING']); // Default
  
  // Dropdown states
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [directorateDropdownOpen, setDirectorateDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  
  // Search states
  const [statusSearchTerm, setStatusSearchTerm] = useState('');
  const [directorateSearchTerm, setDirectorateSearchTerm] = useState('');
  const [categorySearchTerm, setCategorySearchTerm] = useState('');
  
  const [loading, setLoading] = useState(false);

  // Refs for dropdowns
  const statusDropdownRef = useRef(null);
  const directorateDropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusDropdownOpen(false);
        setStatusSearchTerm('');
      }
      if (directorateDropdownRef.current && !directorateDropdownRef.current.contains(event.target)) {
        setDirectorateDropdownOpen(false);
        setDirectorateSearchTerm('');
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setCategoryDropdownOpen(false);
        setCategorySearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Filter data based on selected filters
  const getFilteredData = () => {
    let filtered = newsData.filter(item => item.status !== 'DELETED');
    
    // Date range filter - filters by postDate
    if (dateRange === 'custom' && customDateRange.start && customDateRange.end) {
      const startDate = new Date(customDateRange.start);
      const endDate = new Date(customDateRange.end);
      endDate.setHours(23, 59, 59, 999);
      
      filtered = filtered.filter(item => {
        if (!item.postDate) return false;
        const itemDate = new Date(item.postDate);
        return itemDate >= startDate && itemDate <= endDate;
      });
    } else if (dateRange !== 'all') {
      const today = new Date();
      let startDate;
      
      switch(dateRange) {
        case 'last7days':
          startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'last30days':
          startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        case 'last90days':
          startDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
          break;
        case 'thisyear':
          startDate = new Date(today.getFullYear(), 0, 1);
          break;
        default:
          startDate = null;
      }
      
      if (startDate) {
        filtered = filtered.filter(item => {
          if (!item.postDate) return false;
          const itemDate = new Date(item.postDate);
          return itemDate >= startDate;
        });
      }
    }
    
    // Multiple filters
    if (selectedDirectorates.length > 0) {
      filtered = filtered.filter(item => selectedDirectorates.includes(item.directorate));
    }
    
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(item => selectedCategories.includes(item.category1));
    }
    
    if (selectedStatuses.length > 0) {
      filtered = filtered.filter(item => selectedStatuses.includes(item.status));
    }
    
    return filtered;
  };

  // Get unique values for dropdowns
  const getUniqueDirectorates = () => {
    const directorates = [...new Set(newsData.map(item => item.directorate).filter(Boolean))];
    return directorates.sort();
  };

  const getUniqueCategories = () => {
    const categories = [...new Set(newsData.map(item => item.category1).filter(Boolean))];
    return categories.sort();
  };

  const getUniqueStatuses = () => {
    return ['ACTIVE', 'FORTHCOMING', 'TOBEUPDATED', 'ARCHIVED', 'REJECTED'];
  };

  // Filtered options based on search
  const getFilteredStatuses = () => {
    return getUniqueStatuses().filter(status => 
      status.toLowerCase().includes(statusSearchTerm.toLowerCase())
    );
  };

  const getFilteredDirectorates = () => {
    return getUniqueDirectorates().filter(dir => 
      dir.toLowerCase().includes(directorateSearchTerm.toLowerCase())
    );
  };

  const getFilteredCategories = () => {
    return getUniqueCategories().filter(cat => 
      cat.toLowerCase().includes(categorySearchTerm.toLowerCase())
    );
  };

  // ✅ SELECT ALL HANDLERS
  const handleSelectAllStatuses = () => {
    const allStatuses = getUniqueStatuses();
    if (selectedStatuses.length === allStatuses.length) {
      setSelectedStatuses([]); // Deselect all
    } else {
      setSelectedStatuses([...allStatuses]); // Select all
    }
  };

  const handleSelectAllDirectorates = () => {
    const allDirectorates = getUniqueDirectorates();
    if (selectedDirectorates.length === allDirectorates.length) {
      setSelectedDirectorates([]);
    } else {
      setSelectedDirectorates([...allDirectorates]);
    }
  };

  const handleSelectAllCategories = () => {
    const allCategories = getUniqueCategories();
    if (selectedCategories.length === allCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([...allCategories]);
    }
  };

  // ✅ CHECK IF ALL SELECTED
  const isAllStatusesSelected = () => {
    return selectedStatuses.length === getUniqueStatuses().length;
  };

  const isAllDirectoratesSelected = () => {
    return selectedDirectorates.length === getUniqueDirectorates().length;
  };

  const isAllCategoriesSelected = () => {
    return selectedCategories.length === getUniqueCategories().length;
  };

  // Checkbox handlers
  const handleStatusChange = (status) => {
    if (selectedStatuses.includes(status)) {
      setSelectedStatuses(selectedStatuses.filter(s => s !== status));
    } else {
      setSelectedStatuses([...selectedStatuses, status]);
    }
  };

  const handleDirectorateChange = (directorate) => {
    if (selectedDirectorates.includes(directorate)) {
      setSelectedDirectorates(selectedDirectorates.filter(d => d !== directorate));
    } else {
      setSelectedDirectorates([...selectedDirectorates, directorate]);
    }
  };

  const handleCategoryChange = (category) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  // ✅ UPDATED: Better display text that shows "All Selected"
  const getStatusDisplayText = () => {
    if (selectedStatuses.length === 0) return 'Select Status';
    if (selectedStatuses.length === getUniqueStatuses().length) return 'All Selected';
    if (selectedStatuses.length === 1) return selectedStatuses[0].replace('TOBEUPDATED', 'TO BE UPDATED');
    return `${selectedStatuses.length} selected`;
  };

  const getDirectorateDisplayText = () => {
    if (selectedDirectorates.length === 0) return 'All Directorates';
    if (selectedDirectorates.length === getUniqueDirectorates().length) return 'All Selected';
    if (selectedDirectorates.length === 1) return selectedDirectorates[0];
    return `${selectedDirectorates.length} selected`;
  };

  const getCategoryDisplayText = () => {
    if (selectedCategories.length === 0) return 'All Categories';
    if (selectedCategories.length === getUniqueCategories().length) return 'All Selected';
    if (selectedCategories.length === 1) return selectedCategories[0];
    return `${selectedCategories.length} selected`;
  };

  // Export functions (keeping same as before)
  const exportToExcel = () => {
    setLoading(true);
    try {
      const filtered = getFilteredData();
      const wb = XLSX.utils.book_new();
      const mainData = [
        ['News No', 'Message', 'Status', 'Post Date', 'Category', 'Directorate', 'Posted By', 'On Behalf Of'],
        ...filtered.map(item => [
          item.newsNo || '', item.message || item.originalMessage || '', item.status || '',
          item.postDate || '', item.category1 || '', item.directorate || '',
          item.postedBy || '', item.onBehalfOf || ''
        ])
      ];
      const mainWs = XLSX.utils.aoa_to_sheet(mainData);
      XLSX.utils.book_append_sheet(wb, mainWs, 'News Data');
      const fileName = `News_Export_${new Date().toISOString().split('T')[0]}_${Date.now()}.xlsx`;
      XLSX.writeFile(wb, fileName);
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    setLoading(true);
    try {
      const filtered = getFilteredData();
      if (filtered.length === 0) {
        alert('No data to export. Please adjust your filters.');
        setLoading(false);
        return;
      }
      const pdf = new jsPDF('l', 'mm', 'a4');
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('News Export Report', 20, 20);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 35);
      pdf.text(`Total Items: ${filtered.length}`, 20, 45);
      
      const tableData = filtered.map(item => [
        (item.newsNo || '').toString(),
        ((item.message || item.originalMessage || '').substring(0, 40) + '...'),
        (item.status || '').replace('TOBEUPDATED', 'TO BE UPDATED'),
        item.postDate ? new Date(item.postDate).toLocaleDateString() : 'N/A',
        (item.category1 || 'N/A').toString(),
        (item.directorate || 'N/A').toString()
      ]);

      autoTable(pdf, {
        startY: 55,
        head: [['News No', 'Message', 'Status', 'Post Date', 'Category', 'Directorate']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [102, 126, 234], fontSize: 10, textColor: [255, 255, 255], fontStyle: 'bold' },
        bodyStyles: { fontSize: 9, textColor: [0, 0, 0] }
      });

      const fileName = `News_Export_${new Date().toISOString().split('T')[0]}_${Date.now()}.pdf`;
      pdf.save(fileName);
      alert('PDF file exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      alert(`PDF export failed: ${error.message}. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (exportFormat === 'excel') {
      exportToExcel();
    } else if (exportFormat === 'pdf') {
      exportToPDF();
    }
  };

  const filteredData = getFilteredData();

  return (
    <div className="export-fullscreen-overlay">
      <div className="export-fullscreen-content">
        {/* Header */}
        <div className="export-header">
          <div className="export-title">
            <h2>📤 Export & Reports</h2>
            <span className="export-subtitle">
              {filteredData.length} items ready for export
            </span>
          </div>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        {/* Filters */}
        <div className="export-filters">
          <div className="filter-row">
            <div className="filter-group">
              <label>Date Range:</label>
              <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="regular-select">
                <option value="all">All Time</option>
                <option value="last7days">Last 7 Days</option>
                <option value="last30days">Last 30 Days</option>
                <option value="last90days">Last 90 Days</option>
                <option value="thisyear">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            
            {/* Calendar Date Range */}
            {dateRange === 'custom' && (
              <>
                <div className="filter-group">
                  <label>From Date:</label>
                  <input
                    type="date"
                    value={customDateRange.start}
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="regular-select"
                  />
                </div>
                <div className="filter-group">
                  <label>To Date:</label>
                  <input
                    type="date"
                    value={customDateRange.end}
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="regular-select"
                  />
                </div>
              </>
            )}
            
            {/* ✅ Status Multi-Select with Search and Select All */}
            <div className="filter-group" ref={statusDropdownRef}>
              <label>Status:</label>
              <div className="select-wrapper">
                <button 
                  className="regular-select dropdown-button"
                  onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                >
                  {getStatusDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {statusDropdownOpen && (
                  <div className="select-dropdown">
                    {/* ✅ Search Input */}
                    <div className="dropdown-search">
                      <input
                        type="text"
                        placeholder="Search statuses..."
                        value={statusSearchTerm}
                        onChange={(e) => setStatusSearchTerm(e.target.value)}
                        className="search-input"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input
                        type="checkbox"
                        checked={isAllStatusesSelected()}
                        onChange={handleSelectAllStatuses}
                      />
                      <span className="select-all-text">
                        {isAllStatusesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    {/* ✅ Divider */}
                    <div className="dropdown-divider"></div>
                    
                    {/* ✅ Filtered Options */}
                    {getFilteredStatuses().map(status => (
                      <label key={status} className="select-option">
                        <input
                          type="checkbox"
                          checked={selectedStatuses.includes(status)}
                          onChange={() => handleStatusChange(status)}
                        />
                        <span>{status.replace('TOBEUPDATED', 'TO BE UPDATED')}</span>
                      </label>
                    ))}
                    {getFilteredStatuses().length === 0 && (
                      <div className="no-results">No matches found</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ✅ Directorate Multi-Select with Search and Select All */}
            <div className="filter-group" ref={directorateDropdownRef}>
              <label>Directorate:</label>
              <div className="select-wrapper">
                <button 
                  className="regular-select dropdown-button"
                  onClick={() => setDirectorateDropdownOpen(!directorateDropdownOpen)}
                >
                  {getDirectorateDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {directorateDropdownOpen && (
                  <div className="select-dropdown">
                    {/* ✅ Search Input */}
                    <div className="dropdown-search">
                      <input
                        type="text"
                        placeholder="Search directorates..."
                        value={directorateSearchTerm}
                        onChange={(e) => setDirectorateSearchTerm(e.target.value)}
                        className="search-input"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input
                        type="checkbox"
                        checked={isAllDirectoratesSelected()}
                        onChange={handleSelectAllDirectorates}
                      />
                      <span className="select-all-text">
                        {isAllDirectoratesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    <div className="dropdown-divider"></div>
                    
                    {/* ✅ Filtered Options */}
                    {getFilteredDirectorates().map(dir => (
                      <label key={dir} className="select-option">
                        <input
                          type="checkbox"
                          checked={selectedDirectorates.includes(dir)}
                          onChange={() => handleDirectorateChange(dir)}
                        />
                        <span>{dir}</span>
                      </label>
                    ))}
                    {getFilteredDirectorates().length === 0 && (
                      <div className="no-results">No matches found</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ✅ Category Multi-Select with Search and Select All */}
            <div className="filter-group" ref={categoryDropdownRef}>
              <label>Category:</label>
              <div className="select-wrapper">
                <button 
                  className="regular-select dropdown-button"
                  onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                >
                  {getCategoryDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {categoryDropdownOpen && (
                  <div className="select-dropdown">
                    {/* ✅ Search Input */}
                    <div className="dropdown-search">
                      <input
                        type="text"
                        placeholder="Search categories..."
                        value={categorySearchTerm}
                        onChange={(e) => setCategorySearchTerm(e.target.value)}
                        className="search-input"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input
                        type="checkbox"
                        checked={isAllCategoriesSelected()}
                        onChange={handleSelectAllCategories}
                      />
                      <span className="select-all-text">
                        {isAllCategoriesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    <div className="dropdown-divider"></div>
                    
                    {/* ✅ Filtered Options */}
                    {getFilteredCategories().map(cat => (
                      <label key={cat} className="select-option">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat)}
                          onChange={() => handleCategoryChange(cat)}
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                    {getFilteredCategories().length === 0 && (
                      <div className="no-results">No matches found</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="filter-group">
              <label>Format:</label>
              <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)} className="regular-select">
                <option value="excel">Excel (.xlsx)</option>
                <option value="pdf">PDF Report</option>
              </select>
            </div>
          </div>

          {/* Date Range Info */}
          {dateRange === 'custom' && (
            <div className="date-range-info">
              <div className="info-box">
                <span>ℹ️</span>
                <span><strong>Custom Date Range:</strong> Filters by <strong>Post Date</strong> field.</span>
              </div>
            </div>
          )}
        </div>

        {/* Content Area - Same as before */}
        <div className="export-content">
          <div className="export-preview-section">
            <h3>📋 Export Preview</h3>
            
            <div className="stats-summary">
              <div className="stat-card">
                <div className="stat-value">{filteredData.length}</div>
                <div className="stat-label">Total Items</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {selectedStatuses.length > 0 ? selectedStatuses.join(', ').replace(/TOBEUPDATED/g, 'TO BE UPDATED') : 'All'}
                </div>
                <div className="stat-label">Statuses</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {selectedDirectorates.length > 0 ? `${selectedDirectorates.length} selected` : 'All'}
                </div>
                <div className="stat-label">Directorates</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{exportFormat.toUpperCase()}</div>
                <div className="stat-label">Export Format</div>
              </div>
            </div>

            <div className="data-preview">
              <h4>📊 Data Preview (First 5 items)</h4>
              {filteredData.length > 0 ? (
                <div className="preview-table">
                  <table>
                    <thead>
                      <tr>
                        <th>News No</th>
                        <th>Message</th>
                        <th>Status</th>
                        <th>Post Date</th>
                        <th>Directorate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData.slice(0, 5).map((item, index) => (
                        <tr key={index}>
                          <td>{item.newsNo}</td>
                          <td>{(item.message || item.originalMessage || '').substring(0, 50)}...</td>
                          <td>
                            <span className={`status-badge ${item.status.toLowerCase()}`}>
                              {item.status.replace('TOBEUPDATED', 'TO BE UPDATED')}
                            </span>
                          </td>
                          <td>{item.postDate}</td>
                          <td>{item.directorate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredData.length > 5 && (
                    <div className="more-items">... and {filteredData.length - 5} more items</div>
                  )}
                </div>
              ) : (
                <div className="no-data">⚠️ No data matches your current filters. Please adjust your selection.</div>
              )}
            </div>

            <div className="export-actions">
              <button 
                onClick={handleExport}
                disabled={loading || filteredData.length === 0}
                className="export-btn primary"
              >
                {loading ? <>🔄 Exporting...</> : <>📤 Export {exportFormat.toUpperCase()}</>}
              </button>
              <button onClick={onClose} className="export-btn secondary">❌ Cancel</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportPanel;

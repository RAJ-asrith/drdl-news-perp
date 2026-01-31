import React, { useState, useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import './analytics-panel.css';

Chart.register(...registerables);

// Disable all animations
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  animations: { colors: false, x: false, y: false },
  transitions: { active: { animation: { duration: 0 } } },
  interaction: { intersect: false, mode: 'index' },
  elements: { line: { tension: 0.1 } }
};

const AnalyticsPanel = ({ newsData, onClose }) => {
  const [activeTab, setActiveTab] = useState('status');
  const [chartType, setChartType] = useState('bar');
  const [dateRange, setDateRange] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  
  // Multi-select arrays
  const [selectedDirectorates, setSelectedDirectorates] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  
  // Dropdown states
  const [directorateDropdownOpen, setDirectorateDropdownOpen] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  
  // Search states
  const [directorateSearchTerm, setDirectorateSearchTerm] = useState('');
  const [categorySearchTerm, setCategorySearchTerm] = useState('');
  const [statusSearchTerm, setStatusSearchTerm] = useState('');
  
  // Chart refs
  const chartRef = useRef(null);
  const chartInstances = useRef({});
  
  // Refs for dropdowns
  const directorateDropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);
  const statusDropdownRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (directorateDropdownRef.current && !directorateDropdownRef.current.contains(event.target)) {
        setDirectorateDropdownOpen(false);
        setDirectorateSearchTerm('');
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target)) {
        setCategoryDropdownOpen(false);
        setCategorySearchTerm('');
      }
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setStatusDropdownOpen(false);
        setStatusSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Better color palettes
  const getDistinctColors = (count) => {
    const distinctColors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA', '#F1948A', '#85E3E3', '#D7BDE2',
      '#AED6F1', '#F9E79F', '#A9DFBF', '#FAD7A0', '#D5DBDB'
    ];
    return distinctColors.slice(0, count);
  };

  // Filter data based on selected filters (multi-select)
  const getFilteredData = () => {
    let filtered = newsData.filter(item => item.status !== 'DELETED');
    
    // Date range filter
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
        case 'last7days': startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000); break;
        case 'last30days': startDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000); break;
        case 'last90days': startDate = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000); break;
        case 'thisyear': startDate = new Date(today.getFullYear(), 0, 1); break;
        default: startDate = null;
      }
      
      if (startDate) {
        filtered = filtered.filter(item => {
          if (!item.postDate) return false;
          const itemDate = new Date(item.postDate);
          return itemDate >= startDate;
        });
      }
    }
    
    // Multi-select filters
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

  const filteredData = getFilteredData();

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

  const getFilteredStatuses = () => {
    return getUniqueStatuses().filter(status => 
      status.toLowerCase().includes(statusSearchTerm.toLowerCase())
    );
  };

  // ✅ SELECT ALL HANDLERS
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

  const handleSelectAllStatuses = () => {
    const allStatuses = getUniqueStatuses();
    if (selectedStatuses.length === allStatuses.length) {
      setSelectedStatuses([]);
    } else {
      setSelectedStatuses([...allStatuses]);
    }
  };

  // ✅ CHECK IF ALL SELECTED
  const isAllDirectoratesSelected = () => {
    return selectedDirectorates.length === getUniqueDirectorates().length;
  };

  const isAllCategoriesSelected = () => {
    return selectedCategories.length === getUniqueCategories().length;
  };

  const isAllStatusesSelected = () => {
    return selectedStatuses.length === getUniqueStatuses().length;
  };

  // Checkbox handlers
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

  const handleStatusChange = (status) => {
    if (selectedStatuses.includes(status)) {
      setSelectedStatuses(selectedStatuses.filter(s => s !== status));
    } else {
      setSelectedStatuses([...selectedStatuses, status]);
    }
  };

  // ✅ UPDATED: Better display text that shows "All Selected"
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

  const getStatusDisplayText = () => {
    if (selectedStatuses.length === 0) return 'All Statuses';
    if (selectedStatuses.length === getUniqueStatuses().length) return 'All Selected';
    if (selectedStatuses.length === 1) return selectedStatuses[0].replace('TOBEUPDATED', 'TO BE UPDATED');
    return `${selectedStatuses.length} selected`;
  };

  // Analytics calculations
  const getAnalytics = () => {
    const total = filteredData.length;
    
    const statusBreakdown = {
      ACTIVE: filteredData.filter(item => item.status === 'ACTIVE').length,
      FORTHCOMING: filteredData.filter(item => item.status === 'FORTHCOMING').length,
      TOBEUPDATED: filteredData.filter(item => item.status === 'TOBEUPDATED').length,
      ARCHIVED: filteredData.filter(item => item.status === 'ARCHIVED').length,
      REJECTED: filteredData.filter(item => item.status === 'REJECTED').length,
    };

    const directorateBreakdown = {};
    filteredData.forEach(item => {
      const dir = item.directorate || 'Unknown';
      directorateBreakdown[dir] = (directorateBreakdown[dir] || 0) + 1;
    });

    const categoryBreakdown = {};
    filteredData.forEach(item => {
      const cat = item.category1 || 'Unknown';
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
    });

    // ✅ FIXED: Monthly breakdown (last 12 months)
    const monthlyBreakdown = {};
    const today = new Date();
    
    // Initialize last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyBreakdown[key] = 0;
    }
    
    // Count items by month
    filteredData.forEach(item => {
      if (!item.postDate) return;
      const date = new Date(item.postDate);
      if (isNaN(date.getTime())) return; // Skip invalid dates
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyBreakdown.hasOwnProperty(key)) {
        monthlyBreakdown[key]++;
      }
    });

    // ✅ FIXED: Yearly breakdown
    const yearlyBreakdown = {};
    filteredData.forEach(item => {
      if (!item.postDate) return;
      const date = new Date(item.postDate);
      if (isNaN(date.getTime())) return; // Skip invalid dates
      const year = date.getFullYear();
      if (!isNaN(year) && year > 1900 && year < 2100) { // Valid year range
        yearlyBreakdown[year] = (yearlyBreakdown[year] || 0) + 1;
      }
    });

    return {
      total, statusBreakdown, directorateBreakdown, 
      categoryBreakdown, monthlyBreakdown, yearlyBreakdown
    };
  };

  const analytics = getAnalytics();

  // ✅ FIXED: Complete chart data with all cases working
  const getChartData = () => {
    switch (activeTab) {
      case 'status':
        const statusColors = getDistinctColors(5);
        return {
          labels: Object.keys(analytics.statusBreakdown).map(status => 
            status.replace('TOBEUPDATED', 'TO BE UPDATED')
          ),
          datasets: [{
            label: 'News Count',
            data: Object.values(analytics.statusBreakdown),
            backgroundColor: chartType === 'pie' ? statusColors : 
                             chartType === 'line' ? 'rgba(255, 107, 107, 0.1)' : statusColors[0],
            borderColor: chartType === 'pie' ? '#ffffff' : '#FF6B6B',
            borderWidth: chartType === 'pie' ? 4 : chartType === 'line' ? 3 : 2,
            hoverBorderWidth: chartType === 'pie' ? 6 : 3,
            fill: chartType === 'line' ? true : undefined,
            pointRadius: chartType === 'line' ? 6 : 0,
            pointBackgroundColor: chartType === 'line' ? '#FF6B6B' : undefined,
            pointBorderColor: chartType === 'line' ? '#ffffff' : undefined,
            pointBorderWidth: chartType === 'line' ? 2 : undefined,
            tension: chartType === 'line' ? 0.1 : undefined
          }],
          title: 'News Distribution by Status'
        };
      
      case 'directorate':
        const directorateData = Object.entries(analytics.directorateBreakdown)
          .sort(([,a], [,b]) => b - a).slice(0, 10);
        const directorateColors = getDistinctColors(directorateData.length);
        
        return {
          labels: directorateData.map(([dir]) => dir),
          datasets: [{
            label: 'Number of News',
            data: directorateData.map(([,count]) => count),
            backgroundColor: chartType === 'pie' ? directorateColors : 
                             chartType === 'line' ? 'rgba(59, 130, 246, 0.1)' : '#3b82f6',
            borderColor: chartType === 'pie' ? '#ffffff' : '#3b82f6',
            borderWidth: chartType === 'pie' ? 4 : chartType === 'line' ? 3 : 2,
            hoverBorderWidth: chartType === 'pie' ? 6 : 3,
            fill: chartType === 'line' ? true : undefined,
            pointRadius: chartType === 'line' ? 6 : 0,
            pointBackgroundColor: chartType === 'line' ? '#3b82f6' : undefined,
            pointBorderColor: chartType === 'line' ? '#ffffff' : undefined,
            pointBorderWidth: chartType === 'line' ? 2 : undefined,
            tension: chartType === 'line' ? 0.1 : undefined
          }],
          title: 'Top Directorates by News Count'
        };
      
      case 'category':
        const categoryData = Object.entries(analytics.categoryBreakdown)
          .sort(([,a], [,b]) => b - a);
        const categoryColors = getDistinctColors(categoryData.length);
        
        return {
          labels: categoryData.map(([cat]) => cat),
          datasets: [{
            label: 'Category Count',
            data: categoryData.map(([,count]) => count),
            backgroundColor: chartType === 'pie' ? categoryColors : 
                             chartType === 'line' ? 'rgba(34, 197, 94, 0.1)' : '#22c55e',
            borderColor: chartType === 'pie' ? '#ffffff' : '#22c55e',
            borderWidth: chartType === 'pie' ? 4 : chartType === 'line' ? 3 : 2,
            hoverBorderWidth: chartType === 'pie' ? 6 : 3,
            fill: chartType === 'line' ? true : undefined,
            pointRadius: chartType === 'line' ? 6 : 0,
            pointBackgroundColor: chartType === 'line' ? '#22c55e' : undefined,
            pointBorderColor: chartType === 'line' ? '#ffffff' : undefined,
            pointBorderWidth: chartType === 'line' ? 2 : undefined,
            tension: chartType === 'line' ? 0.1 : undefined
          }],
          title: 'Distribution by Category'
        };
      
      case 'monthly':
        const monthlyData = Object.entries(analytics.monthlyBreakdown);
        const monthlyColors = getDistinctColors(monthlyData.length);
        
        return {
          labels: monthlyData.map(([month]) => {
            const [year, monthNum] = month.split('-');
            const date = new Date(year, monthNum - 1);
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          }),
          datasets: [{
            label: 'News Published',
            data: monthlyData.map(([,count]) => count),
            backgroundColor: chartType === 'line' ? 'rgba(16, 185, 129, 0.1)' : 
                             chartType === 'pie' ? monthlyColors : '#10b981',
            borderColor: chartType === 'pie' ? '#ffffff' : '#10b981',
            borderWidth: chartType === 'pie' ? 4 : chartType === 'line' ? 3 : 2,
            fill: chartType === 'line' ? true : false,
            pointRadius: chartType === 'line' ? 6 : 0,
            pointBackgroundColor: chartType === 'line' ? '#10b981' : undefined,
            pointBorderColor: chartType === 'line' ? '#ffffff' : undefined,
            pointBorderWidth: chartType === 'line' ? 2 : undefined,
            hoverBorderWidth: chartType === 'pie' ? 6 : 3,
            tension: chartType === 'line' ? 0.1 : undefined
          }],
          title: 'Monthly News Trend (Last 12 Months)'
        };
      
      case 'yearly':
        const yearlyData = Object.entries(analytics.yearlyBreakdown)
          .sort(([a], [b]) => parseInt(a) - parseInt(b));
        const yearlyColors = getDistinctColors(yearlyData.length);
        
        return {
          labels: yearlyData.map(([year]) => year),
          datasets: [{
            label: 'News Count',
            data: yearlyData.map(([,count]) => count),
            backgroundColor: chartType === 'pie' ? yearlyColors : 
                             chartType === 'line' ? 'rgba(139, 92, 246, 0.1)' : '#8b5cf6',
            borderColor: chartType === 'pie' ? '#ffffff' : '#8b5cf6',
            borderWidth: chartType === 'pie' ? 4 : chartType === 'line' ? 3 : 2,
            hoverBorderWidth: chartType === 'pie' ? 6 : 3,
            fill: chartType === 'line' ? true : undefined,
            pointRadius: chartType === 'line' ? 6 : 0,
            pointBackgroundColor: chartType === 'line' ? '#8b5cf6' : undefined,
            pointBorderColor: chartType === 'line' ? '#ffffff' : undefined,
            pointBorderWidth: chartType === 'line' ? 2 : undefined,
            tension: chartType === 'line' ? 0.1 : undefined
          }],
          title: 'Yearly News Distribution'
        };
      
      default:
        return null;
    }
  };

  // ✅ FIXED: Create chart with proper configurations
  useEffect(() => {
    if (chartInstances.current.chart) {
      chartInstances.current.chart.destroy();
    }

    if (!chartRef.current) return;
    const chartData = getChartData();
    if (!chartData) return;

    const ctx = chartRef.current.getContext('2d');
    
    chartInstances.current.chart = new Chart(ctx, {
      type: chartType,
      data: { labels: chartData.labels, datasets: chartData.datasets },
      options: {
        ...chartOptions,
        spacing: chartType === 'pie' ? 3 : 0,
        plugins: {
          legend: { 
            position: chartType === 'pie' ? 'right' : 'top',
            labels: {
              padding: 20,
              usePointStyle: true,
              font: { size: 14, weight: 'bold' }
            }
          },
          title: { 
            display: true, 
            text: chartData.title, 
            font: { size: 24, weight: 'bold' }, 
            padding: 30 
          }
        },
        scales: (chartType === 'pie') ? {} : {
          x: { 
            ticks: { font: { size: 14 } },
            grid: { display: chartType === 'line' }
          },
          y: { 
            beginAtZero: true, 
            ticks: { precision: 0, font: { size: 14 } },
            grid: { color: 'rgba(0,0,0,0.1)' }
          }
        }
      }
    });

    return () => {
      if (chartInstances.current.chart) {
        chartInstances.current.chart.destroy();
      }
    };
  }, [analytics, activeTab, chartType]);

  return (
    <div className="analytics-fullscreen-overlay">
      <div className="analytics-fullscreen-content">
        {/* Header */}
        <div className="analytics-header">
          <div className="analytics-title">
            <h2>📊 Analytics Dashboard</h2>
            <span className="analytics-subtitle">{analytics.total} items analyzed</span>
          </div>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>

        {/* ✅ Filters with Multi-Select Dropdowns */}
        <div className="analytics-filters">
          <div className="filter-row">
            <div className="filter-group">
              <label>📅 Date Range:</label>
              <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="regular-select">
                <option value="all">All Time</option>
                <option value="last7days">Last 7 Days</option>
                <option value="last30days">Last 30 Days</option>
                <option value="last90days">Last 90 Days</option>
                <option value="thisyear">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            
            {dateRange === 'custom' && (
              <>
                <div className="filter-group">
                  <label>From:</label>
                  <input type="date" value={customDateRange.start} className="regular-select"
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))} />
                </div>
                <div className="filter-group">
                  <label>To:</label>
                  <input type="date" value={customDateRange.end} className="regular-select"
                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))} />
                </div>
              </>
            )}
            
            {/* ✅ Directorate Multi-Select with Select All */}
            <div className="filter-group multi-select-group" ref={directorateDropdownRef}>
              <label>🏢 Directorate:</label>
              <div className="select-wrapper">
                <button className="regular-select dropdown-button"
                  onClick={() => setDirectorateDropdownOpen(!directorateDropdownOpen)}>
                  {getDirectorateDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {directorateDropdownOpen && (
                  <div className="select-dropdown">
                    <div className="dropdown-search">
                      <input type="text" placeholder="Search directorates..." value={directorateSearchTerm}
                        onChange={(e) => setDirectorateSearchTerm(e.target.value)} className="search-input"
                        onClick={(e) => e.stopPropagation()} />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input type="checkbox" checked={isAllDirectoratesSelected()}
                        onChange={handleSelectAllDirectorates} />
                      <span className="select-all-text">
                        {isAllDirectoratesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    <div className="dropdown-divider"></div>
                    
                    {getFilteredDirectorates().map(dir => (
                      <label key={dir} className="select-option">
                        <input type="checkbox" checked={selectedDirectorates.includes(dir)}
                          onChange={() => handleDirectorateChange(dir)} />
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
            
            {/* ✅ Category Multi-Select with Select All */}
            <div className="filter-group multi-select-group" ref={categoryDropdownRef}>
              <label>📂 Category:</label>
              <div className="select-wrapper">
                <button className="regular-select dropdown-button"
                  onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}>
                  {getCategoryDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {categoryDropdownOpen && (
                  <div className="select-dropdown">
                    <div className="dropdown-search">
                      <input type="text" placeholder="Search categories..." value={categorySearchTerm}
                        onChange={(e) => setCategorySearchTerm(e.target.value)} className="search-input"
                        onClick={(e) => e.stopPropagation()} />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input type="checkbox" checked={isAllCategoriesSelected()}
                        onChange={handleSelectAllCategories} />
                      <span className="select-all-text">
                        {isAllCategoriesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    <div className="dropdown-divider"></div>
                    
                    {getFilteredCategories().map(cat => (
                      <label key={cat} className="select-option">
                        <input type="checkbox" checked={selectedCategories.includes(cat)}
                          onChange={() => handleCategoryChange(cat)} />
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
            
            {/* ✅ Status Multi-Select with Select All */}
            <div className="filter-group multi-select-group" ref={statusDropdownRef}>
              <label>📊 Status:</label>
              <div className="select-wrapper">
                <button className="regular-select dropdown-button"
                  onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}>
                  {getStatusDisplayText()}
                  <span className="select-arrow">▼</span>
                </button>
                {statusDropdownOpen && (
                  <div className="select-dropdown">
                    <div className="dropdown-search">
                      <input type="text" placeholder="Search statuses..." value={statusSearchTerm}
                        onChange={(e) => setStatusSearchTerm(e.target.value)} className="search-input"
                        onClick={(e) => e.stopPropagation()} />
                    </div>
                    
                    {/* ✅ SELECT ALL OPTION */}
                    <label className="select-option select-all-option">
                      <input type="checkbox" checked={isAllStatusesSelected()}
                        onChange={handleSelectAllStatuses} />
                      <span className="select-all-text">
                        {isAllStatusesSelected() ? 'Deselect All' : 'Select All'}
                      </span>
                    </label>
                    
                    <div className="dropdown-divider"></div>
                    
                    {getFilteredStatuses().map(status => (
                      <label key={status} className="select-option">
                        <input type="checkbox" checked={selectedStatuses.includes(status)}
                          onChange={() => handleStatusChange(status)} />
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
            
            <div className="filter-group">
              <label>📈 Chart Type:</label>
              <select value={chartType} onChange={(e) => setChartType(e.target.value)} className="regular-select">
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="pie">Pie Chart</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="analytics-tabs">
          <button className={`tab-btn ${activeTab === 'status' ? 'active' : ''}`}
            onClick={() => setActiveTab('status')}>📊 Status</button>
          <button className={`tab-btn ${activeTab === 'directorate' ? 'active' : ''}`}
            onClick={() => setActiveTab('directorate')}>🏢 Directorates</button>
          <button className={`tab-btn ${activeTab === 'category' ? 'active' : ''}`}
            onClick={() => setActiveTab('category')}>📂 Categories</button>
          <button className={`tab-btn ${activeTab === 'monthly' ? 'active' : ''}`}
            onClick={() => setActiveTab('monthly')}>📈 Monthly Trends</button>
          <button className={`tab-btn ${activeTab === 'yearly' ? 'active' : ''}`}
            onClick={() => setActiveTab('yearly')}>📅 Yearly</button>
        </div>

        {/* Chart Content */}
        <div className="chart-content">
          <div className="chart-container">
            <canvas ref={chartRef}></canvas>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel;

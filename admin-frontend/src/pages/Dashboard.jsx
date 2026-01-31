import React, { useState, useRef, useCallback, useEffect } from "react";
import NewsRow from "../components/NewsRow";
import RejectDialog from "../components/RejectDialog";
import EditDialog from "../components/EditDialog";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import StatusChangeDialog from "../components/StatusChangeDialog";
import AnalyticsPanel from "../components/AnalyticsPanel";
import ExportPanel from "../components/ExportPanel";
import { updateStatus, updateNews } from "../Api";
import "./dashboard.css";

export default function AdminDashboard({ newsData, onRefresh }) {
  const [rejectingItem, setRejectingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [statusChangingItem, setStatusChangingItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [localNewsData, setLocalNewsData] = useState(newsData);
  
  // Analytics state
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);
  
  // Toast and UI states
  const [toastMessage, setToastMessage] = useState(null);
  
  // ✅ ENHANCED: Global Search + Dropdown Filters + Date Range
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDirectorate, setSelectedDirectorate] = useState('');
  const [selectedPostedBy, setSelectedPostedBy] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // ✅ NEW: Date Filter with Quick Options + Recommendations
  const [dateFilter, setDateFilter] = useState('all'); // 'all', 'last7', 'last14', 'last30', 'custom'
  const [customDateRange, setCustomDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [showDateRecommendations, setShowDateRecommendations] = useState(false);
  
  // ✅ NEW: Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [pageSearchTerm, setPageSearchTerm] = useState('');
  
  // ✅ Simple view state - auto-opens when filtering
  const [currentView, setCurrentView] = useState(null);
  
  // ✅ Status change loading states
  const [statusChangingItems, setStatusChangingItems] = useState(new Set());
  
  // ✅ Sorting state for each column
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc'
  });

  // ✅ FIXED: Get unique values for filter dropdowns (EXCLUDES DELETED)
  const getUniqueValues = (field) => {
    const values = localNewsData
      .filter(item => item.status !== 'DELETED') // ✅ EXCLUDE DELETED
      .map(item => item[field])
      .filter(value => value && value.trim() !== '')
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort();
    return values;
  };

  // ✅ NEW: Get date recommendations (EXCLUDES DELETED)
  const getDateRecommendations = () => {
    const recentDates = localNewsData
      .filter(item => item.status !== 'DELETED' && item.postDate) // ✅ EXCLUDE DELETED
      .map(item => new Date(item.postDate))
      .sort((a, b) => b - a) // Most recent first
      .slice(0, 15) // Get last 15 dates
      .map(date => ({
        display: date.toLocaleDateString('en-GB', { 
          weekday: 'short', 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric' 
        }),
        shortDisplay: date.toLocaleDateString('en-GB', { 
          day: 'numeric', 
          month: 'short'
        }),
        value: date.toISOString().split('T')[0],
        date: date
      }));
    
    // Remove duplicates by date
    const uniqueDates = recentDates.filter((date, index, self) => 
      index === self.findIndex(d => d.value === date.value)
    );
    
    return uniqueDates.slice(0, 8); // Return top 8
  };
  
  // ✅ Clean message function (remove color tags)
  const cleanMessage = (message) => {
    if (!message) return 'No message available';
    return message.replace(/ ?\[COLOR:#[a-fA-F0-9]{6}\]/g, '').trim();
  };

  // ✅ NEW: Date helper functions
  const getDateRange = () => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    switch (dateFilter) {
      case 'last7':
        const last7Days = new Date(todayStart);
        last7Days.setDate(last7Days.getDate() - 7);
        return { start: last7Days, end: todayStart };
      
      case 'last14':
        const last14Days = new Date(todayStart);
        last14Days.setDate(last14Days.getDate() - 14);
        return { start: last14Days, end: todayStart };
      
      case 'last30':
        const last30Days = new Date(todayStart);
        last30Days.setDate(last30Days.getDate() - 30);
        return { start: last30Days, end: todayStart };
      
      case 'custom':
        return {
          start: customDateRange.startDate ? new Date(customDateRange.startDate) : null,
          end: customDateRange.endDate ? new Date(customDateRange.endDate) : null
        };
      
      default:
        return { start: null, end: null };
    }
  };

  // ✅ Sorting functions
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1); // Reset to first page when sorting
  };

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return '↕️';
    }
    return sortConfig.direction === 'asc' ? '⬆️' : '⬇️';
  };

  const sortData = (data) => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      switch (sortConfig.key) {
        case 'newsNo':
          aValue = parseInt(aValue) || 0;
          bValue = parseInt(bValue) || 0;
          break;
        case 'postDate':
        case 'voice':
        case 'eventFromDate':
          aValue = new Date(aValue || '1900-01-01').getTime();
          bValue = new Date(bValue || '1900-01-01').getTime();
          break;
        case 'message':
        case 'category1':
        case 'onBehalfOf':
        case 'directorate':
        case 'postedBy':
        case 'status':
        case 'rejectRemarks':
          aValue = (aValue || '').toString().toLowerCase();
          bValue = (bValue || '').toString().toLowerCase();
          break;
        case 'contactNumber':
          aValue = (aValue || '').toString();
          bValue = (bValue || '').toString();
          break;
        case 'drdlSiteInDrona':
          aValue = aValue === 'true' ? 1 : 0;
          bValue = bValue === 'true' ? 1 : 0;
          break;
        case 'attachment':
          aValue = (a.firstFile && a.firstFile.trim() !== '') ? 1 : 0;
          bValue = (b.firstFile && b.firstFile.trim() !== '') ? 1 : 0;
          break;
        default:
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

  // ✅ Include all data
  useEffect(() => {
    const cleanedData = newsData
      .map(item => ({
        ...item,
        originalMessage: item.message,
        message: cleanMessage(item.message || ''),
      }));
    setLocalNewsData(cleanedData);
  }, [newsData]);

  // ✅ AUTO-OPEN TABLE: When any filter is applied, automatically show all news
  useEffect(() => {
    if (globalSearch || selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all') {
      setCurrentView('all');
      setCurrentPage(1); // Reset pagination when filters change
    }
  }, [globalSearch, selectedCategory, selectedDirectorate, selectedPostedBy, selectedStatus, dateFilter, customDateRange]);

  // Toast notification function
  const showToast = useCallback((message, type = 'info') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  // Handle DELETE functionality
  const handleDelete = async (newsNo) => {
    const item = localNewsData.find(n => n.newsNo === newsNo);
    if (item) {
      setDeletingItem(item);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      setLoading(true);
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === deletingItem.newsNo 
            ? { ...item, status: 'DELETED', updating: true }
            : item
        )
      );
      await updateStatus(deletingItem.newsNo, 'DELETED');
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === deletingItem.newsNo 
            ? { ...item, updating: false }
            : item
        )
      );
      setDeletingItem(null);
      showToast('News item deleted successfully', 'success');
      if (onRefresh) {
        setTimeout(onRefresh, 1000);
      }
    } catch (error) {
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === deletingItem.newsNo 
            ? { ...item, status: item.status, updating: false }
            : item
        )
      );
      showToast(`Failed to delete news item: ${error.message}`, 'error');
      console.error("Failed to delete news:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeletingItem(null);
  };

  // ✅ Handle EDIT functionality
  const handleEdit = async (newsNo) => {
    const item = localNewsData.find(n => n.newsNo === newsNo);
    if (item) {
      setEditingItem({
        ...item,
        message: item.originalMessage || item.message,
      });
    }
  };

  const handleEditConfirm = async (editData) => {
    if (!editingItem) return;
    try {
      setLoading(true);
      setLocalNewsData(prev => 
        prev.map(item => {
          if (item.newsNo === editingItem.newsNo) {
            return {
              ...item,
              message: cleanMessage(editData.message),
              originalMessage: editData.message,
              eventFromDate: editData.eventFromDate,
              eventToDate: editData.eventToDate,
              updating: true
            };
          }
          return item;
        })
      );
      await updateNews(editingItem.newsNo, editData);
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === editingItem.newsNo 
            ? { ...item, updating: false }
            : item
        )
      );
      setEditingItem(null);
      showToast('News item updated successfully', 'success');
      if (onRefresh) {
        setTimeout(onRefresh, 1000);
      }
    } catch (error) {
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === editingItem.newsNo 
            ? { ...item, updating: false }
            : item
        )
      );
      showToast(`Failed to update news item: ${error.message}`, 'error');
      console.error("Failed to update news:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditCancel = () => {
    setEditingItem(null);
  };

  // Handle REJECT functionality  
  const handleReject = (newsNo) => {
    const item = localNewsData.find(n => n.newsNo === newsNo);
    if (item) {
      setRejectingItem(item);
    }
  };

  const handleRejectConfirm = async (remarks) => {
    try {
      setLoading(true);
      setLocalNewsData(prev => 
        prev.map(item => {
          if (item.newsNo === rejectingItem.newsNo) {
            return {
              ...item,
              status: "REJECTED",
              rejectRemarks: remarks,
              updating: true,
              originalStatus: item.status
            };
          }
          return item;
        })
      );
      await updateStatus(rejectingItem.newsNo, "REJECTED", remarks);
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === rejectingItem.newsNo 
            ? { ...item, updating: false }
            : item
        )
      );
      setRejectingItem(null);
      showToast('News item rejected successfully', 'success');
      if (onRefresh) {
        setTimeout(onRefresh, 1000);
      }
    } catch (error) {
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === rejectingItem.newsNo 
            ? { ...item, status: item.originalStatus, updating: false }
            : item
        )
      );
      showToast("Failed to reject news item", 'error');
      console.error("Failed to reject news:", error);
    } finally {
      setLoading(false);
    }
  };

  // Status update function
  const handleStatusUpdate = async (newsNo, newStatus, remarks = null) => {
    try {
      setStatusChangingItems(prev => new Set([...prev, newsNo]));
      
      setLocalNewsData(prev => 
        prev.map(item => {
          if (item.newsNo === newsNo) {
            return {
              ...item,
              status: newStatus,
              updating: true,
              originalStatus: item.status
            };
          }
          return item;
        })
      );

      await updateStatus(newsNo, newStatus, remarks);
      
      setStatusChangingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(newsNo);
        return newSet;
      });
      
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === newsNo 
            ? { ...item, updating: false }
            : item
        )
      );

      showToast(`Status updated to ${newStatus}`, 'success');
      
      if (onRefresh) {
        setTimeout(onRefresh, 1500);
      }
      
    } catch (error) {
      setStatusChangingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(newsNo);
        return newSet;
      });
      
      setLocalNewsData(prev => 
        prev.map(item => 
          item.newsNo === newsNo 
            ? { ...item, status: item.originalStatus, updating: false }
            : item
        )
      );
      
      showToast(`Failed to update status: ${error.message}`, 'error');
      console.error(`Failed to update status:`, error);
    }
  };

  // Handle status change from dropdown
  const handleStatusChange = async (newsNo, newStatus) => {
    const currentItem = localNewsData.find(item => item.newsNo === newsNo);
    
    if (!currentItem || currentItem.status === newStatus) {
      return;
    }

    if (newStatus === 'REJECTED') {
      setRejectingItem(currentItem);
    } else {
      setStatusChangingItem({
        newsNo: newsNo,
        currentStatus: currentItem.status,
        newStatus: newStatus,
        item: currentItem
      });
    }
  };

  // Handle status change confirmation
  const handleStatusChangeConfirm = async () => {
    if (!statusChangingItem) return;
    
    await handleStatusUpdate(
      statusChangingItem.newsNo, 
      statusChangingItem.newStatus
    );
    
    setStatusChangingItem(null);
  };

  const handleStatusChangeCancel = () => {
    setStatusChangingItem(null);
  };

  // ✅ Handle attachment view
  const handleViewAttachment = (item) => {
    if (item.firstFile && item.firstFile.trim() !== '') {
      const attachmentUrl = `http://localhost:8080/api/files/${item.firstFile}`;
      window.open(attachmentUrl, '_blank');
      showToast(`Opening document: ${item.firstFile}`, 'info');
    } else {
      showToast('No attachment available for this item', 'warning');
    }
  };

  // ✅ Check if item has attachment
  const hasAttachment = (item) => {
    return item.firstFile && item.firstFile.trim() !== '' && item.firstFile !== null;
  };

  // ✅ Get DRONA value
  const getDronaValue = (item) => {
    if (item.drdlSiteInDrona === 'true' || item.drdlSiteInDrona === true) {
      return 'Yes';
    } else if (item.drdlSiteInDrona === 'false' || item.drdlSiteInDrona === false) {
      return 'No';
    } else {
      return 'N/A';
    }
  };

  // ✅ COMPLETELY REWRITTEN: Get filtered data with DELETED exclusion + PROPERLY WORKING date search
  const getFilteredData = () => {
    if (!currentView) return [];
    
    let filtered = localNewsData;
    
    // ✅ CRITICAL: Filter by view status
    if (currentView === 'all') {
      // ✅ "All News" EXCLUDES DELETED unless specifically requested
      filtered = filtered.filter(item => item.status !== 'DELETED');
    } else {
      switch(currentView) {
        case 'active':
          filtered = filtered.filter(item => item.status === 'ACTIVE');
          break;
        case 'forthcoming':
          filtered = filtered.filter(item => item.status === 'FORTHCOMING');
          break;
        case 'tobeupdated':
          filtered = filtered.filter(item => item.status === 'TOBEUPDATED');
          break;
        case 'archived':
          filtered = filtered.filter(item => item.status === 'ARCHIVED');
          break;
        case 'rejected':
          filtered = filtered.filter(item => item.status === 'REJECTED');
          break;
        case 'deleted':
          // ✅ ONLY show deleted when explicitly requested
          filtered = filtered.filter(item => item.status === 'DELETED');
          break;
        default:
          return [];
      }
    }
    
    // ✅ Apply dropdown filters
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category1 === selectedCategory);
    }
    
    if (selectedDirectorate) {
      filtered = filtered.filter(item => item.directorate === selectedDirectorate);
    }
    
    if (selectedPostedBy) {
      filtered = filtered.filter(item => item.postedBy === selectedPostedBy);
    }
    
    if (selectedStatus) {
      filtered = filtered.filter(item => item.status === selectedStatus);
    }

    // ✅ Apply date range filter
    const { start, end } = getDateRange();
    if (start || end) {
      filtered = filtered.filter(item => {
        const itemDate = new Date(item.postDate || item.voice);
        let matchesStart = !start || itemDate >= start;
        let matchesEnd = !end || itemDate <= end;
        return matchesStart && matchesEnd;
      });
    }
    
    // ✅ COMPLETELY REWRITTEN: Enhanced Global search with PROPERLY WORKING date handling
    if (globalSearch.trim()) {
      const searchTerm = globalSearch.toLowerCase();
      
      filtered = filtered.filter(item => {
        // ✅ 1. Standard text searches (unchanged)
        const textMatch = 
          item.newsNo?.toString().toLowerCase().includes(searchTerm) ||
          item.message?.toLowerCase().includes(searchTerm) ||
          item.directorate?.toLowerCase().includes(searchTerm) ||
          item.category1?.toLowerCase().includes(searchTerm) ||
          item.postedBy?.toLowerCase().includes(searchTerm) ||
          item.onBehalfOf?.toLowerCase().includes(searchTerm) ||
          item.contactNumber?.toLowerCase().includes(searchTerm) ||
          item.purseNo?.toLowerCase().includes(searchTerm) ||
          item.rejectRemarks?.toLowerCase().includes(searchTerm) ||
          item.status?.toLowerCase().includes(searchTerm);

        // ✅ 2. COMPLETELY REWRITTEN: Date search with multiple intelligent approaches
        const dateMatch = (() => {
          // Helper function to generate ALL possible date format variations
          const getAllDateFormats = (dateValue) => {
            if (!dateValue) return [];
            
            try {
              const date = new Date(dateValue);
              if (isNaN(date.getTime())) return [];

              const day = date.getDate();
              const month = date.getMonth() + 1; // 1-12
              const year = date.getFullYear();
              
              // Padded versions
              const dayPad = day.toString().padStart(2, '0');
              const monthPad = month.toString().padStart(2, '0');
              
              // Month names
              const monthNames = [
                'january', 'february', 'march', 'april', 'may', 'june',
                'july', 'august', 'september', 'october', 'november', 'december'
              ];
              const monthShort = [
                'jan', 'feb', 'mar', 'apr', 'may', 'jun',
                'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
              ];
              
              // Day names
              const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
              const dayShort = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

              // ✅ Generate comprehensive list of searchable formats
              const formats = [
                // Basic numbers
                day.toString(),                    // 1, 2, 18
                dayPad,                           // 01, 02, 18
                month.toString(),                 // 1, 2, 9
                monthPad,                         // 01, 02, 09
                year.toString(),                  // 2025
                
                // Date combinations - DD/MM/YYYY variations
                `${day}/${month}/${year}`,        // 18/9/2025
                `${dayPad}/${monthPad}/${year}`,  // 18/09/2025
                `${day}/${monthPad}/${year}`,     // 18/09/2025
                `${dayPad}/${month}/${year}`,     // 18/9/2025
                
                // Date combinations - MM/DD/YYYY variations  
                `${month}/${day}/${year}`,        // 9/18/2025
                `${monthPad}/${dayPad}/${year}`,  // 09/18/2025
                `${month}/${dayPad}/${year}`,     // 9/18/2025
                `${monthPad}/${day}/${year}`,     // 09/18/2025
                
                // Date combinations - YYYY-MM-DD variations
                `${year}-${monthPad}-${dayPad}`,  // 2025-09-18
                `${year}-${month}-${day}`,        // 2025-9-18
                `${year}/${monthPad}/${dayPad}`,  // 2025/09/18
                `${year}/${month}/${day}`,        // 2025/9/18
                
                // Date with dots
                `${day}.${month}.${year}`,        // 18.9.2025
                `${dayPad}.${monthPad}.${year}`,  // 18.09.2025
                
                // Date with dashes
                `${day}-${month}-${year}`,        // 18-9-2025
                `${dayPad}-${monthPad}-${year}`,  // 18-09-2025
                
                // Month names (long)
                monthNames[month - 1],            // september
                
                // Month names (short)
                monthShort[month - 1],            // sep
                
                // Day names
                dayNames[date.getDay()],          // thursday
                dayShort[date.getDay()],          // thu
                
                // Combinations with month names
                `${day} ${monthNames[month - 1]}`,          // 18 september
                `${dayPad} ${monthNames[month - 1]}`,       // 18 september  
                `${monthNames[month - 1]} ${day}`,          // september 18
                `${monthNames[month - 1]} ${dayPad}`,       // september 18
                `${day} ${monthShort[month - 1]}`,          // 18 sep
                `${dayPad} ${monthShort[month - 1]}`,       // 18 sep
                `${monthShort[month - 1]} ${day}`,          // sep 18
                `${monthShort[month - 1]} ${dayPad}`,       // sep 18
                
                // With year
                `${day} ${monthNames[month - 1]} ${year}`,  // 18 september 2025
                `${monthNames[month - 1]} ${day} ${year}`,  // september 18 2025
                `${day} ${monthShort[month - 1]} ${year}`,  // 18 sep 2025
                `${monthShort[month - 1]} ${day} ${year}`,  // sep 18 2025
                
                // Browser locale formats
                date.toLocaleDateString('en-US'),           // 9/18/2025
                date.toLocaleDateString('en-GB'),           // 18/09/2025
                date.toLocaleDateString('en-CA'),           // 2025-09-18
                date.toISOString().split('T')[0],           // 2025-09-18
                
                // Year-month combinations  
                `${year}-${monthPad}`,            // 2025-09
                `${year}/${monthPad}`,            // 2025/09
                `${monthNames[month - 1]} ${year}`, // september 2025
                `${monthShort[month - 1]} ${year}`, // sep 2025
              ];

              return formats;
            } catch (error) {
              console.error('Date parsing error:', error);
              return [];
            }
          };

          // ✅ Check both postDate and eventFromDate
          const postDateFormats = getAllDateFormats(item.postDate);
          const eventDateFormats = getAllDateFormats(item.eventFromDate);
          
          // Combine all formats from both dates
          const allFormats = [...postDateFormats, ...eventDateFormats];
          
          // ✅ Check if search term matches any format (case insensitive)
          return allFormats.some(format => 
            format.toLowerCase().includes(searchTerm)
          );
        })();

        // Return true if either text or date matches
        return textMatch || dateMatch;
      });
    }
    
    // Apply sorting
    return sortData(filtered);
  };

  // ✅ NEW: Pagination functions
  const getPaginatedData = () => {
    const filteredData = getFilteredData();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    const filteredData = getFilteredData();
    return Math.ceil(filteredData.length / itemsPerPage);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  const getVisiblePageNumbers = () => {
    const totalPages = getTotalPages();
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  const handlePageSearchChange = (e) => {
    setPageSearchTerm(e.target.value);
  };

  const handlePageSearchSubmit = (e) => {
    e.preventDefault();
    const pageNum = parseInt(pageSearchTerm);
    const totalPages = getTotalPages();
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
      setPageSearchTerm('');
    }
  };

  // ✅ FIXED: Get statistics (INCLUDES DELETED for stats cards)
  const getStats = () => {
    const total = localNewsData.length;
    const active = localNewsData.filter(item => item.status === 'ACTIVE').length;
    const forthcoming = localNewsData.filter(item => item.status === 'FORTHCOMING').length;
    const toBeUpdated = localNewsData.filter(item => item.status === 'TOBEUPDATED').length;
    const archived = localNewsData.filter(item => item.status === 'ARCHIVED').length;
    const rejected = localNewsData.filter(item => item.status === 'REJECTED').length;
    const deleted = localNewsData.filter(item => item.status === 'DELETED').length;
    
    return { total, active, forthcoming, toBeUpdated, archived, rejected, deleted };
  };

  const handleStatCardClick = (status) => {
    // Clear filters when clicking status cards
    setGlobalSearch('');
    setSelectedCategory('');
    setSelectedDirectorate('');
    setSelectedPostedBy('');
    setSelectedStatus('');
    setDateFilter('all');
    setCustomDateRange({ startDate: '', endDate: '' });
    setCurrentPage(1);
    setShowDateRecommendations(false);
    
    if (currentView === status) {
      setCurrentView(null);
    } else {
      setCurrentView(status);
    }
  };

  // ✅ Clear all filters including date range
  const clearAllFilters = () => {
    setGlobalSearch('');
    setSelectedCategory('');
    setSelectedDirectorate('');
    setSelectedPostedBy('');
    setSelectedStatus('');
    setDateFilter('all');
    setCustomDateRange({ startDate: '', endDate: '' });
    setCurrentPage(1);
    setCurrentView(null);
    setShowDateRecommendations(false);
  };

  // ✅ NEW: Handle date recommendation selection
  const handleDateRecommendationClick = (dateValue) => {
    setCustomDateRange(prev => ({
      ...prev,
      startDate: dateValue,
      endDate: dateValue // Set both to same date for single day
    }));
    setDateFilter('custom');
    setShowDateRecommendations(false);
  };

  const stats = getStats();
  const paginatedData = getPaginatedData();
  const totalPages = getTotalPages();
  const totalFilteredItems = getFilteredData().length;
  const dateRecommendations = getDateRecommendations();

  const getViewTitle = () => {
  if (currentView === 'all') {
    return '📰 All News Items';
  }
  switch(currentView) {
    case 'active':
      return (
        <div className="active-title-with-warning">
          <span className="active-title">🟢 Active News Items</span>
          <div className="auto-archive-header-warning">
            <span className="warning-icon">⏰</span>
            <span className="warning-text">Items will be auto-archived after their event end dates</span>
          </div>
        </div>
      );
    case 'forthcoming':
      return '🔔 Forthcoming News Items';
    case 'tobeupdated':
      return '⏳ To Be Updated Items';
    case 'archived':
      return '📦 Archived News Items';
    case 'rejected':
      return '❌ Rejected News Items';
    case 'deleted':
      return '🗑️ Deleted News Items';
    default:
      return null;
  }
};


  // ✅ Status options
  const getStatusOptions = (currentStatus, isDeletedTable = false) => {
    if (isDeletedTable && currentStatus === 'DELETED') {
      return [
        { value: 'ACTIVE', label: 'Restore to Active' },
        { value: 'FORTHCOMING', label: 'Restore to Forthcoming' },
        { value: 'TOBEUPDATED', label: 'Restore to To Be Updated' },
        { value: 'ARCHIVED', label: 'Restore to Archived' },
        { value: 'DELETED', label: 'Keep Deleted' }
      ];
    }
    
    const allStatuses = [
      { value: 'ACTIVE', label: 'Active' },
      { value: 'FORTHCOMING', label: 'Forthcoming' },
      { value: 'TOBEUPDATED', label: 'To Be Updated' },
      { value: 'ARCHIVED', label: 'Archived' },
      { value: 'REJECTED', label: 'Rejected' }
    ];
    
    return allStatuses;
  };

  return (
    <div className="modern-admin-dashboard">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`modern-toast modern-toast-${toastMessage.type}`}>
          <div className="toast-icon">
            {toastMessage.type === 'success' && '✅'}
            {toastMessage.type === 'error' && '❌'}
            {toastMessage.type === 'info' && 'ℹ️'}
            {toastMessage.type === 'warning' && '⚠️'}
          </div>
          <span>{toastMessage.message}</span>
          <button onClick={() => setToastMessage(null)} className="toast-close">×</button>
        </div>
      )}

      {/* Header */}
      <div className="modern-header">
        <div className="header-left">
          <div className="logo-section">
            <div className="logo-icon">🏛️</div>
            <div className="logo-text">
              <h1>Admin Dashboard</h1>
              <span>News Management System</span>
            </div>
          </div>
        </div>
        
        <div className="header-center">
          <div className="modern-search">
            <div className="search-icon">🔍</div>
            <input
              type="text"
              placeholder="Search news, departments, authors, messages, dates..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="search-input"
            />
            {globalSearch && (
              <button 
                className="search-clear"
                onClick={() => setGlobalSearch('')}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="header-right">
          <button
            className={`header-btn ${showAnalytics ? 'active' : ''}`}
            onClick={() => setShowAnalytics(!showAnalytics)}
            title="Analytics"
          >
            📊 Analytics
          </button>
          <button
            className={`header-btn ${showExportPanel ? 'active' : ''}`}
            onClick={() => setShowExportPanel(!showExportPanel)}
            title="Export"
          >
            📤 Export
          </button>
        </div>
      </div>

      {/* ✅ ENHANCED: Filters Row with Date Recommendations */}
      <div className="filters-row">
        <div className="filters-container">
          {/* Category Filter */}
          <div className="filter-item">
            <label>📂 Category:</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {getUniqueValues('category1').map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Directorate Filter */}
          <div className="filter-item">
            <label>🏢 Directorate:</label>
            <select 
              value={selectedDirectorate} 
              onChange={(e) => setSelectedDirectorate(e.target.value)}
              className="filter-select"
            >
              <option value="">All Directorates</option>
              {getUniqueValues('directorate').map(directorate => (
                <option key={directorate} value={directorate}>{directorate}</option>
              ))}
            </select>
          </div>

          {/* Posted By Filter */}
          <div className="filter-item">
            <label>👤 Posted By:</label>
            <select 
              value={selectedPostedBy} 
              onChange={(e) => setSelectedPostedBy(e.target.value)}
              className="filter-select"
            >
              <option value="">All Authors</option>
              {getUniqueValues('postedBy').map(author => (
                <option key={author} value={author}>{author}</option>
              ))}
            </select>
          </div>

          {/* Status Filter - ✅ REMOVED DELETED OPTION */}
          <div className="filter-item">
            <label>📊 Status:</label>
            <select 
              value={selectedStatus} 
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="filter-select"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="FORTHCOMING">Forthcoming</option>
              <option value="TOBEUPDATED">To Be Updated</option>
              <option value="ARCHIVED">Archived</option>
              <option value="REJECTED">Rejected</option>
              {/* ✅ DELETED REMOVED FROM GENERAL FILTER */}
            </select>
          </div>

          {/* ✅ NEW: Date Filter with Quick Options + Recommendations */}
          <div className="filter-item date-filter-container">
            <label>📅 Posted Date:</label>
            <div className="date-filter-wrapper">
              <select 
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Dates</option>
                <option value="last7">Last 7 Days</option>
                <option value="last14">Last 14 Days</option>
                <option value="last30">Last 30 Days</option>
                <option value="custom">Custom Range</option>
              </select>
              
              {/* ✅ NEW: Date Recommendations Button */}
              {dateFilter === 'custom' && dateRecommendations.length > 0 && (
                <button 
                  className="date-recommendations-btn"
                  onClick={() => setShowDateRecommendations(!showDateRecommendations)}
                  title="Show recent dates"
                >
                  💡
                </button>
              )}
            </div>

            {/* ✅ NEW: Date Recommendations Dropdown */}
            {dateFilter === 'custom' && showDateRecommendations && dateRecommendations.length > 0 && (
              <div className="date-recommendations-dropdown">
                <div className="recommendations-header">📅 Recent Dates:</div>
                {dateRecommendations.map((dateRec, index) => (
                  <button
                    key={index}
                    className="date-recommendation-item"
                    onClick={() => handleDateRecommendationClick(dateRec.value)}
                    title={dateRec.display}
                  >
                    <span className="date-rec-short">{dateRec.shortDisplay}</span>
                    <span className="date-rec-full">{dateRec.display}</span>
                  </button>
                ))}
                <div className="recommendations-footer">
                  <button 
                    className="close-recommendations"
                    onClick={() => setShowDateRecommendations(false)}
                  >
                    ✕ Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ✅ Custom Date Range (shows when custom is selected) */}
          {dateFilter === 'custom' && (
            <div className="filter-item custom-date-range">
              <label>🗓️ Custom Range:</label>
              <div className="date-range-inputs">
                <input
                  type="date"
                  value={customDateRange.startDate}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="date-input"
                  placeholder="From Date"
                  title="From Date"
                />
                <span className="date-separator">to</span>
                <input
                  type="date"
                  value={customDateRange.endDate}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="date-input"
                  placeholder="To Date"
                  title="To Date"
                  min={customDateRange.startDate}
                />
              </div>
            </div>
          )}

          {/* Clear Filters Button */}
          {(globalSearch || selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all') && (
            <button 
              className="clear-filters-btn"
              onClick={clearAllFilters}
              title="Clear all filters"
            >
              🗑️ Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="modern-stats">
        <div 
          className={`stat-card total ${currentView === 'all' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('all')}
        >
          <div className="stat-icon total">📰</div>
          <div className="stat-content">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total News</div>
          </div>
          <div className="stat-trend">📈</div>
        </div>

        <div 
          className={`stat-card ${currentView === 'active' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('active')}
        >
          <div className="stat-icon active">🟢</div>
          <div className="stat-content">
            <div className="stat-number">{stats.active}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-percentage">
            {stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}%
          </div>
        </div>

        <div 
          className={`stat-card ${currentView === 'forthcoming' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('forthcoming')}
        >
          <div className="stat-icon forthcoming">🔔</div>
          <div className="stat-content">
            <div className="stat-number">{stats.forthcoming}</div>
            <div className="stat-label">Forthcoming</div>
          </div>
          <div className="stat-trend">📊</div>
        </div>

        <div 
          className={`stat-card ${currentView === 'tobeupdated' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('tobeupdated')}
        >
          <div className="stat-icon pending">⏳</div>
          <div className="stat-content">
            <div className="stat-number">{stats.toBeUpdated}</div>
            <div className="stat-label">To Be Updated</div>
          </div>
          <div className="stat-trend">📊</div>
        </div>

        <div 
          className={`stat-card ${currentView === 'archived' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('archived')}
        >
          <div className="stat-icon archived">📦</div>
          <div className="stat-content">
            <div className="stat-number">{stats.archived}</div>
            <div className="stat-label">Archived</div>
          </div>
          <div className="stat-trend">📉</div>
        </div>

        <div 
          className={`stat-card ${currentView === 'rejected' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('rejected')}
        >
          <div className="stat-icon rejected">❌</div>
          <div className="stat-content">
            <div className="stat-number">{stats.rejected}</div>
            <div className="stat-label">Rejected</div>
          </div>
          <div className="stat-trend">📉</div>
        </div>

        <div 
          className={`stat-card ${currentView === 'deleted' ? 'active' : ''}`}
          onClick={() => handleStatCardClick('deleted')}
        >
          <div className="stat-icon deleted">🗑️</div>
          <div className="stat-content">
            <div className="stat-number">{stats.deleted}</div>
            <div className="stat-label">Deleted</div>
          </div>
          <div className="stat-trend">📉</div>
        </div>
      </div>

      {/* Show content when a specific view is selected */}
      {currentView && (
        <div className="modern-content">
          <div className="content-header">
            <h2>{getViewTitle()}</h2>
            <div className="content-meta">
              Showing {paginatedData.length} of {totalFilteredItems} items
              {globalSearch && ` matching "${globalSearch}"`}
              {(selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all') && ` • Filtered`}
              {sortConfig.key && ` • Sorted by ${sortConfig.key} (${sortConfig.direction})`}
              
              {/* ✅ BIG Close Button at Right */}
              <button 
                className="close-table-btn-big"
                onClick={() => {
                  setCurrentView(null);
                  clearAllFilters();
                }}
                title="Close table"
              >
                ✕
              </button>
            </div>
          </div>

          {/* ✅ NEW: Pagination Controls Above Table */}
          {totalFilteredItems > 0 && (
            <div className="pagination-container">
              <div className="pagination-left">
                <div className="items-per-page">
                  <label>Show:</label>
                  <select 
                    value={itemsPerPage} 
                    onChange={(e) => handleItemsPerPageChange(parseInt(e.target.value))}
                    className="pagination-select"
                  >
                    <option value={5}>5 rows</option>
                    <option value={8}>8 rows</option>
                    <option value={10}>10 rows</option>
                    <option value={15}>15 rows</option>
                    <option value={20}>20 rows</option>
                    <option value={25}>25 rows</option>
                    <option value={50}>50 rows</option>
                  </select>
                </div>

                <div className="page-info">
                  Page {currentPage} of {totalPages} ({totalFilteredItems} total items)
                </div>
              </div>

              <div className="pagination-center">
                <div className="pagination-controls">
                  {/* Previous Button */}
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    title="Previous page"
                  >
                    ‹
                  </button>

                  {/* Page Numbers */}
                  {getVisiblePageNumbers().map(pageNum => (
                    <button
                      key={pageNum}
                      className={`pagination-btn ${pageNum === currentPage ? 'active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}

                  {/* Next Button */}
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    title="Next page"
                  >
                    ›
                  </button>
                </div>
              </div>

              <div className="pagination-right">
                {/* Page Search */}
                <form onSubmit={handlePageSearchSubmit} className="page-search">
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value={pageSearchTerm}
                    onChange={handlePageSearchChange}
                    placeholder="Go to page..."
                    className="page-search-input"
                  />
                  <button type="submit" className="page-search-btn" title="Go to page">
                    Go
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="admin-table-wrapper">
            {totalFilteredItems === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  {globalSearch || selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all' ? '🔍' : '📭'}
                </div>
                <div className="empty-title">
                  {globalSearch || selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all'
                    ? 'No results found' 
                    : `No ${currentView === 'all' ? '' : currentView} items to display`
                  }
                </div>
                <div className="empty-subtitle">
                  {globalSearch || selectedCategory || selectedDirectorate || selectedPostedBy || selectedStatus || dateFilter !== 'all'
                    ? 'No news items match your search criteria'
                    : `There are no news items${currentView !== 'all' ? ` with ${currentView} status` : ''}`
                  }
                </div>
                <button 
                  className="empty-action"
                  onClick={clearAllFilters}
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th onClick={() => handleSort('newsNo')} className="sortable-header">
                        NEWS NO. {getSortIcon('newsNo')}
                      </th>
                      <th onClick={() => handleSort('message')} className="sortable-header">
                        MESSAGE {getSortIcon('message')}
                      </th>
                      <th onClick={() => handleSort('postDate')} className="sortable-header">
                        POST DATE {getSortIcon('postDate')}
                      </th>
                      <th onClick={() => handleSort('category1')} className="sortable-header">
                        CATEGORY {getSortIcon('category1')}
                      </th>
                      <th onClick={() => handleSort('onBehalfOf')} className="sortable-header">
                        ON BEHALF OF {getSortIcon('onBehalfOf')}
                      </th>
                      <th onClick={() => handleSort('directorate')} className="sortable-header">
                        DIRECTORATE {getSortIcon('directorate')}
                      </th>
                      <th onClick={() => handleSort('contactNumber')} className="sortable-header">
                        CONTACT NUMBER {getSortIcon('contactNumber')}
                      </th>
                      <th onClick={() => handleSort('postedBy')} className="sortable-header">
                        POSTED BY {getSortIcon('postedBy')}
                      </th>
                      <th onClick={() => handleSort('voice')} className="sortable-header">
                        POSTED DATE {getSortIcon('voice')}
                      </th>
                      <th onClick={() => handleSort('eventFromDate')} className="sortable-header">
                        FROM DATE {getSortIcon('eventFromDate')}
                      </th>
                      <th onClick={() => handleSort('drdlSiteInDrona')} className="sortable-header">
                        DRONA {getSortIcon('drdlSiteInDrona')}
                      </th>
                      <th onClick={() => handleSort('attachment')} className="sortable-header">
                        ATTACHMENT {getSortIcon('attachment')}
                      </th>
                      <th onClick={() => handleSort('status')} className="sortable-header">
                        STATUS {getSortIcon('status')}
                      </th>
                      {currentView === 'rejected' && (
                        <th onClick={() => handleSort('rejectRemarks')} className="sortable-header">
                          REMARKS {getSortIcon('rejectRemarks')}
                        </th>
                      )}
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((item) => (
                      <tr key={item.newsNo} className={`${item.updating || statusChangingItems.has(item.newsNo) ? 'updating' : ''} ${item.status === 'DELETED' ? 'deleted-row' : ''}`}>
                        {/* News No */}
                        <td className="news-no-col">
                          <strong>{item.newsNo}</strong>
                        </td>
                        
                        {/* Message */}
                        <td className="message-col">
                          <div className="message-content">
                            {item.message || 'No message'}
                          </div>
                        </td>
                        
                        {/* Post Date */}
                        <td className="date-col">
                          {item.postDate ? new Date(item.postDate).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit', 
                            year: 'numeric'
                          }) : 'N/A'}
                        </td>
                        
                        {/* Category */}
                        <td className="category-col">
                          <span className="category-badge">
                            {item.category1 || 'GENERAL'}
                          </span>
                        </td>
                        
                        {/* On Behalf Of */}
                        <td className="behalf-col">
                          {item.onBehalfOf || 'N/A'}
                        </td>
                        
                        {/* Directorate */}
                        <td className="directorate-col">
                          {item.directorate || 'N/A'}
                        </td>
                        
                        {/* Contact Number */}
                        <td className="contact-col">
                          <span className="contact-number">
                            {item.contactNumber || 'N/A'}
                          </span>
                        </td>
                        
                        {/* Posted By */}
                        <td className="posted-by-col">
                          {item.postedBy || 'Unknown'}
                        </td>
                        
                        {/* Posted Date */}
                        <td className="date-col">
                          {item.voice ? new Date(item.voice).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit', 
                            year: 'numeric'
                          }) : new Date(item.postDate).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit', 
                            year: 'numeric'
                          })}
                        </td>
                        
                        {/* From Date */}
                        <td className="date-col">
                          {item.eventFromDate ? new Date(item.eventFromDate).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit', 
                            year: 'numeric'
                          }) : 'N/A'}
                        </td>
                        
                        {/* DRONA Column */}
                        <td className="drona-col">
                          <span className={`drona-value ${item.drdlSiteInDrona === 'true' ? 'drona-yes' : 'drona-no'}`}>
                            {getDronaValue(item)}
                          </span>
                        </td>
                        
                        {/* ATTACHMENT Column */}
                        <td className="attachment-col">
                          {hasAttachment(item) ? (
                            <button 
                              className="view-document-btn"
                              onClick={() => handleViewAttachment(item)}
                              title={`View Document: ${item.firstFile}`}
                            >
                              📄 View Document
                            </button>
                          ) : (
                            <span className="attachment-no">No</span>
                          )}
                        </td>
                        
                        {/* STATUS Column */}
                        <td className="status-col">
                          <div className="status-section">
                            <select
                              value={item.status}
                              onChange={(e) => handleStatusChange(item.newsNo, e.target.value)}
                              disabled={item.updating || statusChangingItems.has(item.newsNo)}
                              className="status-select"
                            >
                              {getStatusOptions(item.status, currentView === 'deleted').map(option => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            {statusChangingItems.has(item.newsNo) && (
                              <div className="status-loading">
                                <div className="loading-dot"></div>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        {/* REMARKS Column - only for rejected items */}
                        {currentView === 'rejected' && (
                          <td className="remarks-col">
                            <div className="remarks-content">
                              {item.rejectRemarks || 'No remarks provided'}
                            </div>
                          </td>
                        )}
                        
                        {/* ACTIONS Column */}
                        <td className="actions-col">
                          <div className="action-buttons">
                            {item.status !== 'DELETED' && (
                              <>
                                <button 
                                  className="edit-action-btn"
                                  onClick={() => handleEdit(item.newsNo)}
                                  disabled={item.updating || statusChangingItems.has(item.newsNo)}
                                  title="Edit Item"
                                >
                                  ✏️
                                </button>
                                <button 
                                  className="delete-action-btn"
                                  onClick={() => handleDelete(item.newsNo)}
                                  disabled={item.updating || statusChangingItems.has(item.newsNo)}
                                  title="Delete Item"
                                >
                                  🗑️
                                </button>
                              </>
                            )}
                            {item.status === 'DELETED' && (
                              <span className="deleted-actions">Recovery Available via Status</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ✅ NEW: Pagination Controls Below Table */}
          {totalFilteredItems > 0 && totalPages > 1 && (
            <div className="pagination-container-bottom">
              <div className="pagination-summary">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalFilteredItems)} of {totalFilteredItems} entries
              </div>
              
              <div className="pagination-controls">
                {/* First Page */}
                {currentPage > 2 && (
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(1)}
                    title="First page"
                  >
                    ««
                  </button>
                )}

                {/* Previous Button */}
                <button 
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  title="Previous page"
                >
                  ‹
                </button>

                {/* Page Numbers */}
                {getVisiblePageNumbers().map(pageNum => (
                  <button
                    key={pageNum}
                    className={`pagination-btn ${pageNum === currentPage ? 'active' : ''}`}
                    onClick={() => handlePageChange(pageNum)}
                  >
                    {pageNum}
                  </button>
                ))}

                {/* Next Button */}
                <button 
                  className="pagination-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  title="Next page"
                >
                  ›
                </button>

                {/* Last Page */}
                {currentPage < totalPages - 1 && (
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(totalPages)}
                    title="Last page"
                  >
                    »»
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Show welcome message when no table is selected */}
      {!currentView && (
        <div className="welcome-message">
          <div className="welcome-content">
            <div className="welcome-icon">🏛️</div>
            <h2>Welcome to Admin Dashboard</h2>
            <p>Use the search bar and filters above, or click on any status card to view news items.</p>
            <div className="welcome-stats">
              <div className="welcome-stat">
                <span className="welcome-stat-number">{stats.total}</span>
                <span className="welcome-stat-label">Total Items</span>
              </div>
              <div className="welcome-stat">
                <span className="welcome-stat-number">{stats.active}</span>
                <span className="welcome-stat-label">Active</span>
              </div>
              <div className="welcome-stat">
                <span className="welcome-stat-number">{stats.toBeUpdated}</span>
                <span className="welcome-stat-label">Pending</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Panel */}
      {showAnalytics && (
        <AnalyticsPanel 
          newsData={localNewsData} 
          onClose={() => setShowAnalytics(false)}
        />
      )}

      {/* Export Panel */}
      {showExportPanel && (
        <ExportPanel 
          newsData={localNewsData} 
          onClose={() => setShowExportPanel(false)}
        />
      )}

      {/* All Dialogs */}
      {rejectingItem && (
        <RejectDialog
          newsNo={rejectingItem.newsNo}
          onCancel={() => setRejectingItem(null)}
          onConfirm={handleRejectConfirm}
          loading={loading}
        />
      )}

      {editingItem && (
        <EditDialog
          editData={editingItem}
          onCancel={handleEditCancel}
          onConfirm={handleEditConfirm}
          loading={loading}
        />
      )}

      {deletingItem && (
        <DeleteConfirmDialog
          newsNo={deletingItem.newsNo}
          onCancel={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          loading={loading}
        />
      )}

      {statusChangingItem && (
        <StatusChangeDialog
          newsNo={statusChangingItem.newsNo}
          currentStatus={statusChangingItem.currentStatus}
          newStatus={statusChangingItem.newStatus}
          onConfirm={handleStatusChangeConfirm}
          onCancel={handleStatusChangeCancel}
          loading={loading}
        />
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/NewsBox.css'

const NewsBox = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('current');
  const scrollRef = useRef(null);
  const animationRef = useRef(null);
  const listRefs = useRef([React.createRef(), React.createRef()]);
  const navigate = useNavigate();

  // ✅ AUTO-REFRESH STATE - COMPLETELY INVISIBLE TO USER
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [autoRefreshActive, setAutoRefreshActive] = useState(true);
  const autoRefreshIntervalRef = useRef(null);

  // ✅ Function to extract color from message
  const extractMessageColor = (message) => {
    const colorMatch = message.match(/\[COLOR:(#[a-fA-F0-9]{6})\]/)
    return {
      color: colorMatch ? colorMatch[1] : '#000000', // Default black if no color
      cleanMessage: message.replace(/ ?\[COLOR:#[a-fA-F0-9]{6}\]/g, '').trim()
    }
  }

  // ✅ Date formatting function - Convert YYYY-MM-DD to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    // Convert "2025-09-17" to "17/09/2025"
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }

  // ✅ MAIN FETCH FUNCTION - Used for both initial load and auto-refresh
  const fetchNews = async (isAutoRefresh = false) => {
    try {
      if (!isAutoRefresh) {
        setLoading(true);
        setError(null);
      }
      
      const response = await fetch('http://localhost:8080/api/news?page=0&size=20');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();

      const transformedNews = data.content
        .filter(item => item.status === 'ACTIVE')
        .map(item => {
          // ✅ Extract color and clean message
          const { color, cleanMessage } = extractMessageColor(item.message || '');

          const possibleFile = item.firstFile ||
                               item.firstfile ||
                               item.fileName ||
                               item.filename ||
                               item.attachmentFileName ||
                               (item.attachmentFileNames && item.attachmentFileNames[0]) ||
                               item.file ||
                               item.filepath ||
                               item.attachment ||
                               null;
          
          const safeFile = typeof possibleFile === 'string' ? possibleFile.trim() : '';
          const hasAttachment = !!safeFile && safeFile !== 'undefined' && safeFile !== 'null';

          let attachmentRelativePath = '';
          if (hasAttachment) {
            attachmentRelativePath = `uploads/${safeFile}`;
          }

          return {
            newsNo: item.newsNo || item.id,
            message: cleanMessage, // ✅ Clean message without color
            color: color, // ✅ Extracted color
            hasAttachment: hasAttachment,
            attachments: hasAttachment ? [attachmentRelativePath] : [],
            directorate: item.directorate || '',
            onBehalfOf: item.onBehalfOf || '',
            contactNumber: item.contactNumber || '',
            postDate: item.postDate || ''
          };
        });
      
      setNews(transformedNews);
      setLastUpdated(new Date());
      
      if (isAutoRefresh) {
        console.log('🔄 NewsBox: Silent refresh completed at', new Date().toLocaleTimeString());
      }
      
    } catch (error) {
      console.error('❌ Error fetching news:', error);
      
      if (!isAutoRefresh) {
        setError(error.message);
        setNews([]);
      } else {
        // ✅ Silent error handling for auto-refresh - don't show errors to user
        console.error('❌ Silent refresh failed:', error);
      }
    } finally {
      if (!isAutoRefresh) {
        setLoading(false);
      }
    }
  };

  // ✅ INITIAL FETCH - Fetch news from backend API on component mount
  useEffect(() => {
    fetchNews(false); // Initial fetch with loading states
  }, []);

  // ✅ AUTO-REFRESH SYSTEM - COMPLETELY INVISIBLE TO USER
  useEffect(() => {
    if (autoRefreshActive) {
      // Clear any existing interval
      if (autoRefreshIntervalRef.current) {
        clearInterval(autoRefreshIntervalRef.current);
      }

      // Set up auto-refresh every 1 minute (60000ms)
      autoRefreshIntervalRef.current = setInterval(() => {
        // Only auto-refresh if component is still mounted and no errors
        if (!error) {
          fetchNews(true); // ✅ Silent refresh - no loading indicators
        }
      }, 60000); // 1 minute

      console.log('🔄 NewsBox: Auto-refresh started (every 1 minute)');
    }

    // Cleanup function
    return () => {
      if (autoRefreshIntervalRef.current) {
        clearInterval(autoRefreshIntervalRef.current);
        console.log('🛑 NewsBox: Auto-refresh stopped');
      }
    };
  }, [autoRefreshActive, error]);

  // ✅ PAUSE AUTO-REFRESH when user is interacting with the NewsBox
  const pauseAutoRefreshOnInteraction = () => {
    if (autoRefreshIntervalRef.current) {
      clearInterval(autoRefreshIntervalRef.current);
      
      // Resume after 5 seconds of no interaction
      setTimeout(() => {
        if (autoRefreshActive) {
          autoRefreshIntervalRef.current = setInterval(() => {
            if (!error) {
              fetchNews(true);
            }
          }, 60000);
        }
      }, 5000);
    }
  };

  // ✅ Smooth upward scroll using two lists
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || news.length === 0) return;

    const speed = 0.4;
    const [list1, list2] = listRefs.current.map(ref => ref.current);
    list1.style.top = `${container.clientHeight / 2}px`;
    list2.style.top = `${list1.offsetTop + list1.offsetHeight}px`;

    const step = () => {
      const h1 = list1.offsetHeight;
      const h2 = list2.offsetHeight;

      let t1 = parseFloat(list1.style.top);
      let t2 = parseFloat(list2.style.top);

      t1 -= speed;
      t2 -= speed;

      if (t1 + h1 <= 0) t1 = t2 + h2;
      if (t2 + h2 <= 0) t2 = t1 + h1;

      list1.style.top = `${t1}px`;
      list2.style.top = `${t2}px`;

      animationRef.current = requestAnimationFrame(step);
    };

    animationRef.current = requestAnimationFrame(step);

    const pauseScroll = () => {
      cancelAnimationFrame(animationRef.current);
      // ✅ Also pause auto-refresh when user hovers
      pauseAutoRefreshOnInteraction();
    };
    
    const resumeScroll = () => {
      animationRef.current = requestAnimationFrame(step);
    };

    container.addEventListener('mouseenter', pauseScroll);
    container.addEventListener('mouseleave', resumeScroll);

    return () => {
      cancelAnimationFrame(animationRef.current);
      container.removeEventListener('mouseenter', pauseScroll);
      container.removeEventListener('mouseleave', resumeScroll);
    };
  }, [news]);

  const handleTabClick = (tab) => {
    // ✅ Pause auto-refresh when user interacts with tabs
    pauseAutoRefreshOnInteraction();
    
    if (tab === 'newpost') {
      const actualUserId = 'USER12';
      window.open(`/new-post?userId=${actualUserId}&userName=Current User`, '_blank', 'noopener,noreferrer');
      return;
    }
    
    if (tab === 'archive' || tab === 'forthcoming') {
      const url = tab === 'archive' ? '/archive' : '/forthcoming';
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    
    setActiveTab(tab);
  };

  const getSafeFileUrl = (attachment) => {
    const filename = encodeURIComponent(attachment.split('/').pop());
    return `http://localhost:8080/api/files/${filename}`;
  };

  const handleAttachmentClick = (newsItem, e) => {
    e.stopPropagation();
    // ✅ Pause auto-refresh when user clicks attachments
    pauseAutoRefreshOnInteraction();
    
    if (newsItem.hasAttachment && newsItem.attachments?.length) {
      const fileUrl = getSafeFileUrl(newsItem.attachments[0]);
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // ✅ MANUAL REFRESH function (in case we want to add a refresh button later)
  const handleManualRefresh = () => {
    fetchNews(false); // Manual refresh with loading states
  };

  if (loading) return (
    <div className="news-container">
      <div className="news-box">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading news...</p>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="news-container">
      <div className="news-box">
        <div className="error-state">
          <p>⚠️ Error loading news: {error}</p>
          <button onClick={handleManualRefresh}>Retry</button>
        </div>
      </div>
    </div>
  );

  if (news.length === 0) return (
    <div className="news-container">
      <div className="news-box">
        <div className="empty-state">
          <p>📰 No news available</p>
          <p>Be the first to create a post!</p>
          <button onClick={() => handleTabClick('newpost')}>Create New Post</button>
        </div>
      </div>
    </div>
  );

  const renderNewsList = (keyIndex) => (
    <div className="news-list smooth-scroll" ref={listRefs.current[keyIndex]}>
      {news.map((item, idx) => {
        // ✅ Format date before using it
        const formattedDate = formatDate(item.postDate);
        
        // ✅ Create full line with labels and COMMAS as separator
        const parts = [
          item.message, // Message first
          item.directorate ? `Dir: ${item.directorate}` : null, // ✅ Dir: label
          item.onBehalfOf,
          item.contactNumber,
          formattedDate ? `Posted Date: ${formattedDate}` : null // ✅ Formatted date with label
        ].filter(Boolean);

        const fullLine = parts.join(', '); // ✅ Changed from ' - ' to ', '

        return (
          <div key={`${keyIndex}-item-${idx}`} className="news-item">
            <div className="news-content-wrapper">
              {/* ✅ CBSE Style - Single line with color and conditional underline */}
              <div 
                className="news-text"
                style={{ 
                  color: item.color,
                  fontWeight: 'bold',
                  textDecoration: item.hasAttachment ? 'underline' : 'none',
                  cursor: item.hasAttachment ? 'pointer' : 'default',
                  lineHeight: '1.4',
                  marginBottom: '8px'
                }}
                onClick={item.hasAttachment ? (e) => handleAttachmentClick(item, e) : undefined}
              >
                {fullLine}
              </div>
            </div>
          </div>
        );
      })}
      <div className="scroll-spacer"></div>
    </div>
  );

  return (
    <div className="news-container">
      <div className="news-box">
        {/* ✅ NO TIMESTAMP INDICATOR - Completely invisible auto-refresh */}
        
        <div className="news-nav">
          {['newpost','archive','forthcoming'].map(tab => (
            <a 
              key={tab}
              href={`#${tab}`} 
              className={`nav-link ${activeTab === tab ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleTabClick(tab); }}
            >
              {tab === 'newpost' ? 'New Post' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </a>
          ))}
        </div>
        <div className="news-scroll" ref={scrollRef}>
          {renderNewsList(0)}
          {renderNewsList(1)}
        </div>
      </div>
    </div>
  );
};

export default NewsBox;

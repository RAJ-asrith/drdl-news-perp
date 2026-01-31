import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import '../styles/NewPostForm.css'
import CustomAlert from './CustomAlert'

const NewPostForm = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  
  const userIdFromUrl = searchParams.get('userId')
  const userNameFromUrl = searchParams.get('userName')
  const userInfo = location.state || {}
  
  const userId = userIdFromUrl || userInfo.userId || 'Current User'
  const userName = userNameFromUrl || userInfo.userName || 'Current User'

  // ✅ Dynamic categories states
  const [category1List, setCategory1List] = useState([])
  const [category2List, setCategory2List] = useState([])
  const [loadingCategory1, setLoadingCategory1] = useState(true)
  const [loadingCategory2, setLoadingCategory2] = useState(false)

  // ✅ Scientists with search functionality
  const [scientists, setScientists] = useState([])
  const [filteredScientists, setFilteredScientists] = useState([])
  const [scientistSearch, setScientistSearch] = useState('')
  const [showScientistDropdown, setShowScientistDropdown] = useState(false)
  const [loadingScientists, setLoadingScientists] = useState(true)

  // ✅ Color picker state - DEFAULT BLACK
  const [selectedColor, setSelectedColor] = useState('#000000') // Default black

  // ✅ NEW: Auto-refresh state for data - INVISIBLE TO USER
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [autoRefreshActive, setAutoRefreshActive] = useState(true)

  // ✅ Get today's date for validation - NO DEFAULT
  const today = new Date().toISOString().split('T')[0]
  
  const [formData, setFormData] = useState({
    category1Id: '',
    category2Id: '',
    message: '',
    drdlSiteInDrona: '',
    eventFromDate: '', // ✅ NO DEFAULT - user must select
    eventToDate: '',   // ✅ NO DEFAULT - user must select
    postedBy: userId,
    onBehalfOfId: '',
    directorate: '',
    contactNumber: '',
    attachment: []
  })

  const [selectedScientist, setSelectedScientist] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [alert, setAlert] = useState({
    isVisible: false,
    message: '',
    type: 'info'
  })

  // ✅ NEW: AUTO-REFRESH SYSTEM - COMPLETELY INVISIBLE TO USER
  useEffect(() => {
    if (autoRefreshActive) {
      const interval = setInterval(() => {
        // Silent refresh of data every 2 minutes
        refreshDataSilently();
      }, 120000); // 2 minutes

      console.log('🔄 NewPostForm: Auto-refresh started (every 2 minutes)');

      return () => {
        clearInterval(interval);
        console.log('🛑 NewPostForm: Auto-refresh stopped');
      };
    }
  }, [autoRefreshActive]);

  // ✅ SILENT DATA REFRESH - INVISIBLE TO USER
  const refreshDataSilently = async () => {
    try {
      console.log('🔄 Silently refreshing categories and scientists at', new Date().toLocaleTimeString());
      
      // Refresh categories silently
      if (!loadingCategory1) {
        const category1Response = await fetch('http://localhost:8080/api/category1');
        if (category1Response.ok) {
          const category1Data = await category1Response.json();
          setCategory1List(category1Data);
        }
      }

      // Refresh scientists silently
      if (!loadingScientists) {
        const scientistsResponse = await fetch('http://localhost:8080/api/scientist?page=0&size=100');
        if (scientistsResponse.ok) {
          const scientistsData = await scientistsResponse.json();
          const scientistList = scientistsData.content || [];
          setScientists(scientistList);
          setFilteredScientists(scientistList);
        }
      }

      setLastUpdated(new Date());
      console.log('✅ Silent data refresh completed at', new Date().toLocaleTimeString());
    } catch (error) {
      console.error('❌ Silent refresh failed:', error);
      // Don't show error to user - it's a background operation
    }
  };

  // ✅ Function to get color name from hex
  const getColorName = (hexColor) => {
    const colorNames = {
      '#000000': 'Default Black',
      '#e74c3c': 'Alert Red', 
      '#3498db': 'Info Blue',
      '#2ecc71': 'Success Green',
      '#f39c12': 'Warning Orange',
      '#9b59b6': 'Royal Purple',
      '#e91e63': 'Bright Pink',
      '#1abc9c': 'Ocean Teal',
      '#f1c40f': 'Sunny Yellow',
      '#34495e': 'Dark Gray',
      '#95a5a6': 'Light Gray',
      '#e67e22': 'Burnt Orange'
    }
    return colorNames[hexColor] || 'Custom Color'
  }

  // ✅ Custom Alert Functions
  const showAlert = (message, type = 'info') => {
    setAlert({ isVisible: true, message, type })
  }

  const closeAlert = () => {
    setAlert({ isVisible: false, message: '', type: 'info' })
  }

  // ✅ Scientist search functionality
  const handleScientistSearch = (searchTerm) => {
    setScientistSearch(searchTerm)
    setShowScientistDropdown(true)
    
    if (searchTerm.length === 0) {
      setFilteredScientists(scientists)
    } else {
      const filtered = scientists.filter(scientist =>
        scientist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scientist.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (scientist.directorateDiv || scientist.directorate || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredScientists(filtered)
    }
  }

  // ✅ FIXED: Select scientist and populate directorate/contact
  const selectScientist = (scientist) => {
    const scientistId = scientist.purseNo || scientist.userId
    setFormData(prev => ({ 
      ...prev, 
      onBehalfOfId: scientistId,
      directorate: scientist.directorateDiv || scientist.directorate || '', // ✅ Immediate update
      contactNumber: scientist.contactNo || scientist.contactNumber || ''  // ✅ Immediate update
    }))
    setScientistSearch(`${scientist.name} (${scientist.designation})`)
    setShowScientistDropdown(false)
    setSelectedScientist(scientist)
  }

  // ✅ Remove file function
  const removeFile = () => {
    setFormData(prev => ({ ...prev, attachment: [] }))
    // Reset the file input
    const fileInput = document.getElementById('attachment')
    if (fileInput) {
      fileInput.value = ''
    }
  }

  useEffect(() => {
    setFormData(prev => ({ ...prev, postedBy: userId }))
  }, [userId])

  // ✅ Fetch Category1
  useEffect(() => {
    const fetchCategory1 = async () => {
      try {
        setLoadingCategory1(true)
        const response = await fetch('http://localhost:8080/api/category1')
        if (!response.ok) throw new Error('Failed to fetch Category1')
        
        const data = await response.json()
        setCategory1List(data)
      } catch (error) {
        console.error('Error fetching Category1:', error)
        showAlert('Failed to load categories. Please try again.', 'error')
      } finally {
        setLoadingCategory1(false)
      }
    }
    
    fetchCategory1()
  }, [])

  // ✅ Fetch Category2 when Category1 changes
  useEffect(() => {
    const fetchCategory2 = async () => {
      if (!formData.category1Id) {
        setCategory2List([])
        setFormData(prev => ({ ...prev, category2Id: '' }))
        return
      }

      try {
        setLoadingCategory2(true)
        const response = await fetch(`http://localhost:8080/api/category1/${formData.category1Id}/category2`)
        if (!response.ok) throw new Error('Failed to fetch Category2')
        
        const data = await response.json()
        setCategory2List(data)
        setFormData(prev => ({ ...prev, category2Id: '' }))
      } catch (error) {
        console.error('Error fetching Category2:', error)
        showAlert('Failed to load subcategories. Please try again.', 'error')
        setCategory2List([])
      } finally {
        setLoadingCategory2(false)
      }
    }
    
    fetchCategory2()
  }, [formData.category1Id])

  // ✅ Fetch scientists
  useEffect(() => {
    const fetchScientists = async () => {
      try {
        setLoadingScientists(true)
        const response = await fetch('http://localhost:8080/api/scientist?page=0&size=100')
        if (!response.ok) throw new Error('Failed to fetch scientists')
        
        const data = await response.json()
        const scientistList = data.content || []
        setScientists(scientistList)
        setFilteredScientists(scientistList)
      } catch (error) {
        console.error('Error fetching scientists:', error)
        showAlert('Failed to load scientists. Please try again.', 'error')
      } finally {
        setLoadingScientists(false)
      }
    }
    fetchScientists()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // ✅ File validation
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    
    if (files.length === 0) return

    const pdfFiles = files.filter(file => file.type === 'application/pdf')

    if (pdfFiles.length !== files.length) {
      showAlert('Only PDF files are allowed!', 'warning')
      e.target.value = ''
      return
    }

    if (pdfFiles.length > 1) {
      showAlert('Only 1 PDF file allowed!', 'warning')
      e.target.value = ''
      return
    }

    const maxSizeInBytes = 10 * 1024 * 1024
    const file = pdfFiles[0]
    
    if (file.size > maxSizeInBytes) {
      const fileSizeInMB = (file.size / (1024 * 1024)).toFixed(2)
      showAlert(`File is too big! File size: ${fileSizeInMB} MB. Maximum allowed size is 10 MB.`, 'error')
      e.target.value = ''
      return
    }

    setFormData(prev => ({ ...prev, attachment: pdfFiles }))
  }

  // ✅ FIXED: Submit handler - Send subcategory as CATEGORY2
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const submitDate = new Date()
      const submitData = new FormData()

      const selectedCategory1 = category1List.find(cat => cat.category1Id.toString() === formData.category1Id.toString())
      const selectedCategory2 = category2List.find(sub => sub.category2Id.toString() === formData.category2Id.toString())

      // ✅ APPEND COLOR TO MESSAGE (Hidden from user)
      const messageWithColor = formData.message + ` [COLOR:${selectedColor}]`

      submitData.append('category1', selectedCategory1 ? selectedCategory1.name.toUpperCase() : '')
      
      // ✅ FIXED: Send subcategory as 'category2' to match CATEGORY2 column
      if (selectedCategory2) {
        submitData.append('category2', selectedCategory2.name) // ✅ Changed from 'subcategory' to 'category2'
      } else {
        submitData.append('category2', '') // ✅ Send empty string if no subcategory
      }
      
      submitData.append('message', messageWithColor) // ✅ Send message with hidden color
      submitData.append('drdlSiteInDrona', formData.drdlSiteInDrona === 'yes')
      submitData.append('eventFromDate', formData.eventFromDate)
      submitData.append('eventToDate', formData.eventToDate)
      submitData.append('postedBy', formData.postedBy)

      if (formData.onBehalfOfId && selectedScientist) {
        submitData.append('onBehalfOf', selectedScientist.name)
        submitData.append('purseno', selectedScientist.purseNo.toString())
      }
      submitData.append('directorate', formData.directorate)
      submitData.append('contactNumber', formData.contactNumber)
      
      submitData.append('status', 'TOBEUPDATED')
      submitData.append('postDate', submitDate.toISOString().split("T")[0])
      submitData.append('createdAt', new Date().toISOString())

      if (formData.attachment.length > 0) {
        submitData.append('attachment', formData.attachment[0])
      }

      console.log('=== Sending FormData ===')
      console.log('✅ Posted By (userId):', formData.postedBy)
      console.log('✅ Selected Category1:', selectedCategory1?.name)
      console.log('✅ Selected Category2 (subcategory):', selectedCategory2?.name || 'None')
      console.log('✅ Sending as category2 field:', selectedCategory2?.name || '')
      for (let [key, value] of submitData.entries()) {
        console.log(`${key}:`, value)
      }

      const response = await fetch('http://localhost:8080/api/news', {
        method: 'POST',
        body: submitData
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP error! ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      showAlert(`Post submitted successfully! Generated NEWS_NO: ${result.newsNo}`, 'success')

      setTimeout(() => {
        setFormData({
          category1Id: '',
          category2Id: '',
          message: '',
          drdlSiteInDrona: '',
          eventFromDate: '',
          eventToDate: '',
          postedBy: userId,
          onBehalfOfId: '',
          directorate: '',
          contactNumber: '',
          attachment: []
        })
        setScientistSearch('')
        setSelectedScientist(null)
        setSelectedColor('#000000')
        if (document.getElementById('attachment')) {
          document.getElementById('attachment').value = ''
        }
        navigate('/')
      }, 2000)

    } catch (error) {
      console.error('❌ Error submitting form:', error)
      showAlert(`Error submitting post: ${error.message}`, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (window.opener) {
      window.close()
    } else {
      navigate('/')
    }
  }

  return (
    <div className="newpost-container">
      <CustomAlert 
        message={alert.message}
        type={alert.type}
        isVisible={alert.isVisible}
        onClose={closeAlert}
      />
      
      <div className="newpost-card">
        <div className="form-header">
          <div className="header-content">
            <div className="header-left">
              <h1>Create New Post</h1>
              <small style={{color: 'rgba(255,255,255,0.9)', fontWeight: '500'}}>
                Logged in as: {userId} ({userName})
              </small>
              {/* ✅ NEW: Auto-refresh indicator (subtle) */}
              <div style={{
                fontSize: '11px', 
                color: 'rgba(255,255,255,0.7)', 
                marginTop: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                {autoRefreshActive ? '🔄' : '⏸️'} 
                Auto-refresh: {autoRefreshActive ? 'ON' : 'OFF'} 
                • Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            </div>
            <div className="header-right">
              <button
                type="button"
                className="view-posts-btn"
                onClick={() => {
                  const url = `/user-dashboard?userId=${userId}&userName=${userName}`;
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
                title="View all your posts"
              >
                📊 My Posts
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="news-form">
          {/* ✅ Dynamic Category & Subcategory */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category1Id">Category <span className="required">*</span></label>
              {loadingCategory1 ? (
                <select disabled><option>Loading categories...</option></select>
              ) : (
                <select
                  id="category1Id"
                  name="category1Id"
                  value={formData.category1Id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Category</option>
                  {category1List.map(category => (
                    <option key={category.category1Id} value={category.category1Id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="category2Id">Subcategory <span className="required">*</span></label>
              {!formData.category1Id ? (
                <select disabled><option>Select category first</option></select>
              ) : loadingCategory2 ? (
                <select disabled><option>Loading subcategories...</option></select>
              ) : (
                <select
                  id="category2Id"
                  name="category2Id"
                  value={formData.category2Id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Subcategory</option>
                  {category2List.map(subcategory => (
                    <option key={subcategory.category2Id} value={subcategory.category2Id}>
                      {subcategory.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* ✅ Message */}
          <div className="form-group full-width">
            <label htmlFor="message">News Area <span className="required">*</span></label>
            <div className="textarea-wrapper">
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Enter your news content here..."
                required
                maxLength={4000}
              />
              <div className="char-count">{formData.message.length}/4000 characters</div>
            </div>
          </div>

          {/* ✅ PROFESSIONAL Color Picker - Like Your Image */}
          <div className="form-group full-width">
            <label>Display Color <span className="optional">(Choose theme for this news)</span></label>
            
            <div style={{ 
              display: 'flex', 
              gap: '16px', 
              alignItems: 'flex-start',
              padding: '16px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              border: '1px solid #e9ecef'
            }}>
              
              {/* Left side - Predefined colors in grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                minWidth: '180px'
              }}>
                {[
                  { name: 'Default Black', color: '#000000' }, // ✅ BLACK FIRST
                  { name: 'Alert Red', color: '#e74c3c' },
                  { name: 'Info Blue', color: '#3498db' },
                  { name: 'Success Green', color: '#2ecc71' },
                  { name: 'Warning Orange', color: '#f39c12' },
                  { name: 'Royal Purple', color: '#9b59b6' },
                  { name: 'Bright Pink', color: '#e91e63' },
                  { name: 'Ocean Teal', color: '#1abc9c' },
                  { name: 'Sunny Yellow', color: '#f1c40f' },
                  { name: 'Dark Gray', color: '#34495e' },
                  { name: 'Light Gray', color: '#95a5a6' },
                  { name: 'Burnt Orange', color: '#e67e22' }
                ].map(colorOption => (
                  <button
                    key={colorOption.color}
                    type="button"
                    onClick={() => setSelectedColor(colorOption.color)}
                    style={{
                      width: '36px',
                      height: '36px',
                      backgroundColor: colorOption.color,
                      border: selectedColor === colorOption.color ? '3px solid #333' : '2px solid #ddd',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      position: 'relative'
                    }}
                    title={colorOption.name}
                  >
                    {/* Checkmark for selected color */}
                    {selectedColor === colorOption.color && (
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        color: colorOption.color === '#000000' || colorOption.color === '#34495e' ? 'white' : 
                              colorOption.color === '#f1c40f' || colorOption.color === '#95a5a6' ? 'black' : 'white',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        ✓
                      </div>
                    )}
                  </button>
                ))}
              </div>
              
              {/* Right side - Custom color picker + Selected color info */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '12px',
                alignItems: 'flex-start',
                minWidth: '200px'
              }}>
                
                {/* Custom color picker */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <label style={{ fontSize: '14px', color: '#555', fontWeight: '500' }}>
                    Custom:
                  </label>
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    style={{
                      width: '50px',
                      height: '40px',  
                      border: '2px solid #ddd',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                    title="Pick custom color"
                  />
                </div>
                
                {/* Current selection display */}
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: selectedColor,
                  color: selectedColor === '#000000' || selectedColor === '#34495e' ? 'white' : 
                        selectedColor === '#f1c40f' || selectedColor === '#95a5a6' ? 'black' : 'white',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold', // ✅ BOLD text
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  minWidth: '140px',
                  textAlign: 'center'
                }}>
                  {getColorName(selectedColor)} {/* ✅ Shows color name, max 3 words */}
                </div>
                
                {/* Hex color code for reference */}
                <div style={{
                  fontSize: '12px',
                  color: '#666',
                  fontFamily: 'monospace',
                  backgroundColor: 'white',
                  padding: '6px 8px',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}>
                  {selectedColor.toUpperCase()}
                </div>
              </div>
            </div>
          </div>

          {/* Drona site */}
          <div className="form-group full-width">
            <label>Do you want this news to appear on DRDL site in Drona? <span className="required">*</span></label>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="drdlSiteInDrona"
                  value="yes"
                  checked={formData.drdlSiteInDrona === 'yes'}
                  onChange={handleInputChange}
                  required
                />
                <span className="radio-custom yes">Yes</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="drdlSiteInDrona"
                  value="no"
                  checked={formData.drdlSiteInDrona === 'no'}
                  onChange={handleInputChange}
                  required
                />
                <span className="radio-custom no">No</span>
              </label>
            </div>
          </div>

          {/* ✅ Dates with Validation - NO DEFAULT */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="eventFromDate">Date of Event (From) <span className="required">*</span></label>
              <input
                type="date"
                id="eventFromDate"
                name="eventFromDate"
                value={formData.eventFromDate}
                onChange={handleInputChange}
                min={today} // ✅ Prevent past dates
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="eventToDate">Date of Event (To) <span className="required">*</span></label>
              <input
                type="date"
                id="eventToDate"
                name="eventToDate"
                value={formData.eventToDate}
                onChange={handleInputChange}
                min={formData.eventFromDate || today} // ✅ Must be >= from date
                required
              />
            </div>
          </div>

          {/* Posted By & On Behalf */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="postedBy">Posted By</label>
              <input
                type="text"
                id="postedBy"
                name="postedBy"
                value={formData.postedBy}
                readOnly
                className="readonly-field"
              />
            </div>

            {/* ✅ FIXED: Searchable Scientists Dropdown */}
            <div className="form-group">
              <label htmlFor="onBehalfOfId">On Behalf Of <span className="required">*</span></label>
              {loadingScientists ? (
                <input type="text" disabled placeholder="Loading scientists..." />
              ) : (
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search scientist by name, designation, or directorate..."
                    value={scientistSearch}
                    onChange={(e) => handleScientistSearch(e.target.value)}
                    onFocus={() => setShowScientistDropdown(true)}
                    required
                    style={{ width: '100%' }}
                  />
                  
                  {showScientistDropdown && filteredScientists.length > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      backgroundColor: 'white',
                      border: '1px solid #ddd',
                      borderRadius: '4px', 
                      maxHeight: '200px',
                      overflowY: 'auto',
                      zIndex: 1000,
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                      {filteredScientists.slice(0, 20).map(scientist => {
                        const scientistId = scientist.purseNo || scientist.userId
                        return (
                          <div
                            key={scientistId}
                            onMouseDown={(e) => {
                              e.preventDefault() // ✅ Prevent blur event
                              selectScientist(scientist)
                            }}
                            style={{
                              padding: '8px 12px',
                              cursor: 'pointer',
                              borderBottom: '1px solid #eee',
                              backgroundColor: 'white'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                          >
                            <div style={{ fontWeight: '500' }}>{scientist.name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {scientist.designation} - {scientist.directorateDiv || scientist.directorate}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  
                  {/* ✅ Click outside to close dropdown */}
                  {showScientistDropdown && (
                    <div 
                      style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 999
                      }}
                      onClick={() => setShowScientistDropdown(false)}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Display selected scientist */}
          {selectedScientist && (
            <div className="selected-scientist-info">
              <div className="info-card">
                <h4>Selected Scientist Details:</h4>
                <p><strong>Name:</strong> {selectedScientist.name}</p>
                <p><strong>Designation:</strong> {selectedScientist.designation}</p>
                <p><strong>Directorate:</strong> {selectedScientist.directorateDiv || selectedScientist.directorate}</p>
                <p><strong>Contact:</strong> {selectedScientist.contactNo || selectedScientist.contactNumber}</p>
              </div>
            </div>
          )}

          {/* ✅ FIXED: Directorate & Contact - Auto-populated */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="directorate">Directorate Division</label>
              <input
                type="text"
                id="directorate"
                name="directorate"
                value={formData.directorate}
                readOnly
                className="readonly-field"
                placeholder="Select scientist first"
                style={{
                  backgroundColor: formData.directorate ? '#e8f5e8' : '#f8f9fa',
                  color: formData.directorate ? '#2ecc71' : '#6c757d'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contactNumber">Contact Number</label>
              <input
                type="text"
                id="contactNumber"
                name="contactNumber"
                value={formData.contactNumber}
                readOnly
                className="readonly-field"
                placeholder="Select scientist first"
                style={{
                  backgroundColor: formData.contactNumber ? '#e8f5e8' : '#f8f9fa',
                  color: formData.contactNumber ? '#2ecc71' : '#6c757d'
                }}
              />
            </div>
          </div>

          {/* ✅ IMPROVED: Attachment with Remove Option */}
          <div className="form-group full-width">
            <label htmlFor="attachment">
              Attachment <span className="optional">(Single PDF file only, max 10 MB)</span>
            </label>
            
            {formData.attachment.length === 0 ? (
              // ✅ Upload area when no file selected
              <div className="file-upload-wrapper">
                <input
                  type="file"
                  id="attachment"
                  name="attachment"
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="file-input"
                  style={{ display: 'none' }}
                />
                <label htmlFor="attachment" className="file-upload-label" style={{
                  padding: '12px 16px',
                  border: '2px dashed #ddd',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  backgroundColor: '#f8f9fa',
                  transition: 'all 0.3s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <span className="upload-icon" style={{ fontSize: '20px' }}>📎</span>
                    <span className="upload-text" style={{ fontSize: '14px', color: '#666' }}>
                      Click to upload PDF (max 10 MB)
                    </span>
                  </div>
                </label>
              </div>
            ) : (
              // ✅ File selected - show file info with remove option
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                backgroundColor: '#e8f5e8',
                border: '1px solid #2ecc71',
                borderRadius: '8px',
                marginTop: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '18px' }}>📄</span>
                  <div>
                    <div style={{ fontWeight: '500', color: '#2ecc71', fontSize: '14px' }}>
                      {formData.attachment[0].name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {(formData.attachment[0].size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={removeFile}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#e74c3c',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}
                  title="Remove file"
                >
                  ✕ Remove
                </button>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? <>Submitting...</> : <>Submit to Backend</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewPostForm

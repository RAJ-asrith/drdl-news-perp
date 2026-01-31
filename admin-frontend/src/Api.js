import axios from "axios";

/**
 * fetchNews - returns backend paginated result as-is
 */
export async function fetchNews(page = 0, size = 50) {
  const url = `http://localhost:8080/api/news?page=${page}&size=${size}`;
  console.log("Fetching news from:", url);
  const res = await axios.get(url);
  console.log("News data received:", res.data);
  return res.data;
}

/**
 * updateStatus - updates status of a news item
 */
export async function updateStatus(newsNo, status, rejectRemarks) {
  const encodedNewsNo = encodeURIComponent(newsNo);
  let url = `http://localhost:8080/api/news/${encodedNewsNo}/status?status=${encodeURIComponent(status)}`;
  
  if (rejectRemarks) {
    url += `&rejectRemarks=${encodeURIComponent(rejectRemarks)}`;
  }
  
  console.log("Updating status:", { newsNo, status, url });
  
  try {
    const response = await axios.put(url);
    console.log("Status update successful:", response.data);
    return response.data;
  } catch (error) {
    console.error("Status update failed:", error.response?.data || error.message);
    throw error;
  }
}
// Add these functions to your existing Api.js file

// Update news (for editing)
export const updateNews = async (newsNo, updateData) => {
  try {
    const response = await fetch(`http://localhost:8080/api/news/${newsNo}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      throw new Error(`Failed to update news: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Update news error:', error);
    throw error;
  }
};

// Delete news (permanent delete)
export const deleteNews = async (newsNo) => {
  try {
    const response = await fetch(`http://localhost:8080/api/news/${newsNo}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to delete news: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Delete news error:', error);
    throw error;
  }
};

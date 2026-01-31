// src/App.jsx
import React, { useEffect, useState } from "react";
import Dashboard from "./pages/Dashboard";
import { fetchNews } from "./Api";

export default function App() {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadNews() {
      try {
        setLoading(true);
        const data = await fetchNews(0, 20); // page=0, size=20
        // backend returns { content, pageable, ... }
        setNewsData(data.content || []);
      } catch (err) {
        console.error("Failed to load news:", err);
        setError("Unable to fetch news data");
      } finally {
        setLoading(false);
      }
    }
    loadNews();
  }, []);

  if (loading) return <div className="loader">Loading...</div>;
  if (error) return <div className="alert error">{error}</div>;

  return <Dashboard newsData={newsData} />;
}
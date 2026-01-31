import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NewsBox from './components/NewsBox';
import NewPostForm from './components/NewPostForm';
import Archive from './components/Archive';          // ✅ ADD
import Forthcoming from './components/Forthcoming';  // ✅ ADD
import UserDashboard from './components/UserDashboard'; // ✅ NEW: User Dashboard

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<NewsBox />} />
        <Route path="/new-post" element={<NewPostForm />} />
        <Route path="/archive" element={<Archive />} />           {/* ✅ ADD */}
        <Route path="/forthcoming" element={<Forthcoming />} />   {/* ✅ ADD */}
        <Route path="/user-dashboard" element={<UserDashboard />} /> {/* ✅ NEW */}
      </Routes>
    </Router>
  );
}

export default App;

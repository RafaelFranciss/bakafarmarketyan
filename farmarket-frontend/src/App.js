import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import NavigationBar from './components/Navbar';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Applicant from './pages/Applicant';
import Marketplace from './pages/Marketplace';

import ProtectedRoute from './ProtectedRoute';
import { profileUser } from './api';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      profileUser().then((res) => {
        if (!res.error) {
          setUser(res.user);
          localStorage.setItem('user', JSON.stringify(res.user));
        } else {
          setUser(JSON.parse(storedUser));
        }
      });
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      <NavigationBar user={user} setUser={setUser} onLogout={handleLogout} />
      <Routes>
        {/* Public Routes */}
        <Route path='/' element={<Landing />} />
        <Route path='/register' element={<Register setUser={setUser} />} />
        <Route path='/login' element={<Login setUser={setUser} />} />

        {/* Protected Routes */}
        <Route
          path='/profile'
          element={
            <ProtectedRoute user={user} allowedRoles={['Consumer', 'Farmer', 'Admin']}>
              <Profile user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path='/applicant'
          element={
            <ProtectedRoute user={user} allowedRoles={['Admin']}>
              <Applicant />
            </ProtectedRoute>
          }
        />

        <Route
          path='/marketplace'
          element={
            <ProtectedRoute user={user} allowedRoles={['Consumer', 'Admin', 'Farmer']}>
              <Marketplace />
            </ProtectedRoute>
          }
        />

        {/* Optionally: add 404 page */}
        {/* <Route path="*" element={<NotFound />} /> */}
      </Routes>
    </Router>
  );
}

export default App;

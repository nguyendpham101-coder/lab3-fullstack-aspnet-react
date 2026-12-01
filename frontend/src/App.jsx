import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import Login from './pages/Login';
import Register from './pages/Register';
import './pages/Style.css';

// Thanh Menu điều hướng: hiển thị theo trạng thái đăng nhập lấy từ AuthContext
function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">MyProject</Link>
      <ul className="nav-links">
        <li>
          <Link to="/">Trang chủ</Link>
        </li>
        <li>
          <Link to="/about-us">Giới thiệu (About Us)</Link>
        </li>
        {user ? (
          <>
            <li className="nav-user" title={user.email}>👤 {user.email}</li>
            <li>
              <button type="button" className="btn-outline" onClick={logout}>
                Đăng xuất
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login">Đăng nhập</Link>
            </li>
            <li>
              <Link to="/register" className="nav-register">Đăng ký</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />

        {/* Cấu hình định tuyến URL */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

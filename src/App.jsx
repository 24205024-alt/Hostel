import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { HostelProvider } from './context/HostelContext';
import AppLayout from './layouts/AppLayout';
import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import BookPage from './pages/BookPage';
import MyStayPage from './pages/MyStayPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HostelProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="/my-stay" element={<MyStayPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/residents" element={<AdminPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HostelProvider>
  );
}

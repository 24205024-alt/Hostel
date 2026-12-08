import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { HostelProvider } from './context/HostelContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChatDrawer from './components/AIChatDrawer';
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
        <div className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#0F172A]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/rooms" element={<RoomsPage />} />
              <Route path="/book" element={<BookPage />} />
              <Route path="/my-stay" element={<MyStayPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
          <AIChatDrawer />
        </div>
      </BrowserRouter>
    </HostelProvider>
  );
}

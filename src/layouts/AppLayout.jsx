import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import AIChatDrawer from '../components/AIChatDrawer';

export default function AppLayout() {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#0F172A]">
      <Navbar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

      <div className="flex flex-1">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main key={pathname} className="flex-1 animate-fadeIn">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>

      <AIChatDrawer />
    </div>
  );
}

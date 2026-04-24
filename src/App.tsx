import { useState } from "react";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import { ThemeProvider } from "./lib/ThemeContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Navbar } from "./components/layout/Navbar";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Shipments } from "./pages/Shipments";
import { Admins } from "./pages/Admins";
import { SettingsPage } from "./pages/Settings";
import { History, Settings as SettingsIcon, Package } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [shipmentFilter, setShipmentFilter] = useState("ALL");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  if (loading) return null;

  if (!isAuthenticated) {
    return <Login />;
  }

  const handleTabChange = (tab: string, filter?: string) => {
    setActiveTab(tab);
    if (filter) setShipmentFilter(filter);
    else setShipmentFilter("ALL");
    setShowMobileSidebar(false); // Close mobile sidebar on tab change
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard setActiveTab={handleTabChange} />;
      case "shipments":
        return <Shipments initialFilter={shipmentFilter} />;
      case "admins":
        return <Admins />;
      case "settings":
        return <SettingsPage />;
      default:
        return <Dashboard setActiveTab={handleTabChange} />;
    }
  };

  const getTitle = () => {
    const titles: Record<string, string> = {
      dashboard: "Analytics Overview",
      shipments: "Shipment Tracking",
      admins: "Team Management",
      settings: "System Settings",
    };
    return titles[activeTab] || "Dashboard";
  };

  return (
    <div className="flex min-h-screen bg-bg-base dark:bg-bg-dark transition-colors duration-300">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {showMobileSidebar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowMobileSidebar(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      <div className={`fixed inset-y-0 left-0 z-[70] lg:relative transition-all duration-300 transform ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />
      </div>

      <main className="flex-1 overflow-x-hidden flex flex-col w-full">
        <Navbar 
          title={getTitle()} 
          onOpenMobileSidebar={() => setShowMobileSidebar(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
        />
        <div className="flex-1 overflow-y-auto pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

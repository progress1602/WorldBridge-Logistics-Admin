import { motion, AnimatePresence } from "motion/react";
import { Package, Truck, Users, LayoutDashboard, LogOut, Settings, History, ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { useAuth } from "../../lib/AuthContext";

type NavItem = {
  name: string;
  id: string;
  icon: any;
  roles: string[];
};

const navItems: NavItem[] = [
  { name: "Dashboard", id: "dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN", "SUB_ADMIN"] },
  { name: "Shipments", id: "shipments", icon: Package, roles: ["SUPER_ADMIN", "SUB_ADMIN"] },
  { name: "Admins", id: "admins", icon: Users, roles: ["SUPER_ADMIN"] },
  { name: "Settings", id: "settings", icon: Settings, roles: ["SUPER_ADMIN", "SUB_ADMIN"] },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export function Sidebar({ activeTab, setActiveTab, isCollapsed, setIsCollapsed }: SidebarProps) {
  const { admin, logout } = useAuth();

  return (
    <div className={`flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full sticky top-0 overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
      <div className={`p-6 flex items-center gap-3 transition-opacity duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 bg-brand-orange rounded-lg flex items-center justify-center shrink-0">
          <Truck className="text-white w-5 h-5" />
        </div>
        {!isCollapsed && (
          <motion.h1 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-bold text-lg tracking-tight text-slate-800 dark:text-white whitespace-nowrap"
          >
            LOGIX <span className="text-brand-orange">ADMIN</span>
          </motion.h1>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.filter(item => item.roles.includes(admin?.role || '')).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            title={isCollapsed ? item.name : ""}
            className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? "bg-orange-50 dark:bg-brand-orange/10 text-brand-orange font-medium"
                : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white"
            } ${isCollapsed ? 'justify-center' : ''}`}
          >
            <item.icon className={`w-5 h-5 shrink-0 ${activeTab === item.id ? "text-brand-orange" : "text-slate-400"}`} />
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm font-semibold whitespace-nowrap tracking-tight"
              >
                {item.name}
              </motion.span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto px-4 py-4 space-y-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex w-full items-center gap-3 px-3.5 py-3 rounded-xl text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-all duration-200 group"
        >
          {isCollapsed ? (
             <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-widest">Collapse Menu</span>
            </>
          )}
        </button>

        <div className={`p-1.5 rounded-2xl bg-slate-900 dark:bg-brand-orange transition-all duration-300 ${isCollapsed ? 'p-2' : ''}`}>
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'p-3'}`}>
            <div className={`w-8 h-8 rounded-lg bg-slate-800 dark:bg-white/20 flex items-center justify-center shrink-0 overflow-hidden`}>
               <Users className="w-4 h-4 text-white" />
            </div>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 min-w-0"
              >
                <p className="text-[9px] text-slate-400 dark:text-orange-200 uppercase font-black tracking-widest leading-none mb-1">Authenticated</p>
                <p className="text-[11px] text-white font-black truncate uppercase tracking-tighter leading-none">
                  {admin?.role.replace('_', ' ')}
                </p>
              </motion.div>
            )}
            {!isCollapsed && (
              <button
                onClick={logout}
                className="p-2 bg-slate-800 dark:bg-brand-orange hover:bg-red-500 rounded-lg transition-colors text-white"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {isCollapsed && (
             <button
                onClick={logout}
                className="w-full h-10 mt-2 bg-slate-800 dark:bg-white/10 hover:bg-red-500 rounded-xl transition-colors text-white flex items-center justify-center"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
          )}
        </div>
      </div>
    </div>
  );
}

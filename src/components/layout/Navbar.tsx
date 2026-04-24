import { Bell, Search, User, Menu } from "lucide-react";
import { useAuth } from "../../lib/AuthContext";

interface NavbarProps {
  title: string;
  onOpenMobileSidebar: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
}

export function Navbar({ title, onOpenMobileSidebar }: NavbarProps) {
  const { admin } = useAuth();

  return (
    <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-8 flex items-center justify-between sticky top-0 z-50 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button 
          onClick={onOpenMobileSidebar}
          className="p-2 lg:hidden text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white truncate max-w-[150px] md:max-w-none">{title}</h2>
          <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-medium tracking-tight">System performance and operations</p>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <div className="relative hidden xl:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search records..."
            className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/20 w-48 2xl:w-64 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs md:text-sm font-bold text-slate-800 dark:text-white leading-tight">{admin?.email.split('@')[0]}</p>
            <p className="text-[9px] md:text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest leading-none">{admin?.role.replace('_', ' ')}</p>
          </div>
          <div className="relative">
            <div className="w-9 h-9 md:w-10 md:h-10 bg-brand-orange/10 dark:bg-brand-orange/20 text-brand-orange font-bold rounded-full flex items-center justify-center text-sm md:text-base">
              {admin?.email[0].toUpperCase()}{admin?.email[1].toUpperCase()}
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 md:w-3 md:h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
          </div>
        </div>
      </div>
    </header>
  );
}

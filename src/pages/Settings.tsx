import { useState } from "react";
import { Settings as SettingsIcon, Shield, Palette, Globe, Lock } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "../lib/ThemeContext";

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general");
  const { theme, setTheme } = useTheme();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [securityStates, setSecurityStates] = useState({
    tfa: true,
    ipWhitelist: false,
    auditLogs: true
  });

  const sections = [
    { id: "general", label: "General", icon: Globe, description: "System language, timezone and region" },
    { id: "security", label: "Security", icon: Shield, description: "Authentication and access logs" },
    { id: "appearance", label: "Appearance", icon: Palette, description: "Interface theme and branding" },
  ];

  const handleSecurityToggle = (key: keyof typeof securityStates) => {
    setSecurityStates(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto transition-colors duration-300">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-80 space-y-2 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0 scrollbar-hide">
          <div className="hidden lg:block mb-8 px-4 shrink-0">
            <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter uppercase mb-1">Command Center</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">System Architecture V4.1</p>
          </div>
          
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`min-w-[140px] lg:min-w-0 lg:w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 shrink-0 group ${
                activeSection === section.id 
                ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-xl ring-1 ring-brand-orange/10 transition-all' 
                : 'border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/20'
              }`}
            >
              <div className={`p-3 rounded-xl transition-all shadow-sm ${
                activeSection === section.id ? 'bg-brand-orange text-white scale-110' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
              }`}>
                <section.icon className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <p className={`text-xs font-black uppercase tracking-tight ${
                  activeSection === section.id ? 'text-slate-800 dark:text-white' : 'text-slate-500'
                }`}>{section.label}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter truncate max-w-[140px] opacity-60">{section.description}</p>
              </div>
              <div className="sm:hidden text-xs font-black uppercase tracking-tight dark:text-white">
                {section.label}
              </div>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <motion.div 
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm p-8"
          >
            {activeSection === 'general' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center pb-6 border-b border-slate-50 dark:border-slate-800">
                  <div>
                    <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Localisation</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Regional operational parameters</p>
                  </div>
                  <button className="px-4 py-2 bg-slate-900 dark:bg-brand-orange text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all">Sync Time</button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Default Data Region</label>
                    <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-xl text-[10px] font-bold uppercase tracking-widest outline-none text-slate-700 dark:text-slate-200 font-bold">
                      <option>North America (US-East)</option>
                      <option>Europe (EU-Central)</option>
                      <option>Asia Pacific (AP-South)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">System Language</label>
                    <select className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-xl text-[10px] font-bold uppercase tracking-widest outline-none text-slate-700 dark:text-slate-200 font-bold">
                      <option>English (US)</option>
                      <option>Deutsche (DE)</option>
                      <option>Français (FR)</option>
                    </select>
                  </div>
                </div>

                <div className="p-6 bg-orange-50 dark:bg-brand-orange/5 rounded-2xl border border-orange-100 dark:border-brand-orange/10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-brand-orange shadow-sm border border-orange-200 dark:border-slate-700">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight">Maintenance Mode</p>
                      <p className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tighter">Restrict write access for all sub-admins</p>
                    </div>
                  </div>
                  <div 
                    onClick={() => setMaintenanceMode(!maintenanceMode)}
                    className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${maintenanceMode ? 'bg-brand-orange' : 'bg-slate-200 dark:bg-slate-700'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${maintenanceMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center pb-6 border-b border-slate-50 dark:border-slate-800">
                  <div>
                    <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Firewall & Auth</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Identity security protocols</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { id: 'tfa' as const, label: "Two-Factor Authentication", desc: "Require OTP for all admin logins", status: securityStates.tfa },
                    { id: 'ipWhitelist' as const, label: "IP Whitelisting", desc: "Restrict access to corporate VPN", status: securityStates.ipWhitelist },
                    { id: 'auditLogs' as const, label: "Audit Log Retention", desc: "Store detailed tracking changes for 12 months", status: securityStates.auditLogs }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 border border-slate-50 dark:border-slate-800 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-tight">{item.label}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{item.desc}</p>
                      </div>
                      <div 
                        onClick={() => handleSecurityToggle(item.id)}
                        className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${item.status ? 'bg-brand-orange' : 'bg-slate-200 dark:bg-slate-700'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${item.status ? 'translate-x-6' : 'translate-x-0'}`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'appearance' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center pb-6 border-b border-slate-50 dark:border-slate-800">
                  <div>
                    <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Visual Identity</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Logo and primary color scheme</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div 
                    onClick={() => setTheme('orange')}
                    className={`p-5 border-2 rounded-3xl transition-all cursor-pointer space-y-4 group ${
                      theme === 'orange' ? 'border-brand-orange bg-orange-50/50 dark:bg-brand-orange/5' : 'border-slate-100 dark:border-slate-800 hover:border-brand-orange/30'
                    }`}
                  >
                    <div className="w-12 h-12 bg-brand-orange rounded-2xl shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform" />
                    <div>
                      <p className="text-xs font-black uppercase text-slate-800 dark:text-white">Logix Orange</p>
                      <p className={`text-[9px] font-bold uppercase ${theme === 'orange' ? 'text-brand-orange' : 'text-slate-400'}`}>
                        {theme === 'orange' ? 'Active Theme' : 'Click to Apply'}
                      </p>
                    </div>
                  </div>
                  <div 
                    onClick={() => setTheme('slate')}
                    className={`p-5 border-2 rounded-3xl transition-all cursor-pointer space-y-4 group ${
                      theme === 'slate' ? 'border-slate-800 dark:border-brand-orange bg-slate-50 dark:bg-slate-800/50' : 'border-slate-100 dark:border-slate-800 hover:border-slate-800/30 dark:hover:border-brand-orange/30'
                    }`}
                  >
                    <div className="w-12 h-12 bg-slate-900 dark:bg-slate-800 rounded-2xl shadow-lg shadow-slate-900/10 border border-slate-700/50 group-hover:scale-105 transition-transform flex items-center justify-center">
                       <div className="w-4 h-4 bg-brand-orange rounded-full" />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase text-slate-800 dark:text-white">Midnight Slate</p>
                      <p className={`text-[9px] font-bold uppercase ${theme === 'slate' ? 'text-brand-orange' : 'text-slate-400'}`}>
                        {theme === 'slate' ? 'Active Theme' : 'Click to Apply'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sidebar Density</p>
                   <div className="flex gap-2">
                     <button className="flex-1 py-3 bg-slate-900 dark:bg-brand-orange text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90">Condensed</button>
                     <button className="flex-1 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:opacity-90">Comfortable</button>
                   </div>
                </div>
              </div>
            )}

            <div className="mt-12 flex justify-end">
              <button className="px-8 py-4 bg-brand-orange text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-orange-500/20 hover:scale-[1.02] active:scale-95 transition-all">
                Publish Configuration
              </button>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
}

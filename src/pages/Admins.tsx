import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Users, Plus, Trash2, Shield, Mail, Calendar, X, Lock, LogOut } from "lucide-react";
import { api } from "../lib/api";
import { Admin } from "../types";

export function Admins() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    const res = await api.admins.getAll();
    if (res.success) setAdmins(res.admins);
  };

  const handleCreate = async (e: any) => {
    e.preventDefault();
    setError("");
    const res = await api.admins.create(formData);
    if (res.success) {
      fetchAdmins();
      setIsModalOpen(false);
      setFormData({ email: "", password: "" });
    } else {
      setError(res.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Remove this administrator? All their active sessions will be terminated.")) {
      const res = await api.admins.delete(id);
      if (res.success) fetchAdmins();
    }
  };

  const handleForceLogout = async (id: string) => {
    const res = await api.admins.forceLogout(id);
    if (res.success) alert("Sub-admin sessions invalidated.");
  };

  return (
    <div className="p-8 space-y-6 max-w-[1600px] mx-auto transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Admin Management</h1>
          <p className="text-slate-400 font-medium">Control system access and assign sub-admin roles</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-orange hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-100 dark:shadow-none transition-all active:scale-95 text-sm"
        >
          <Plus className="w-5 h-5" />
          Add Sub Administrator
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {admins.map((admin, i) => (
          <motion.div
            key={admin.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden group hover:shadow-2xl hover:border-brand-orange/30 transition-all dark:hover:shadow-none"
          >
            <div className={`absolute top-0 right-0 px-4 py-1.5 rounded-bl-2xl text-[9px] font-black uppercase tracking-widest ${
              admin.role === 'SUPER_ADMIN' ? 'bg-brand-orange text-white' : 'bg-slate-100 dark:bg-slate-950 text-slate-400 dark:text-slate-600'
            }`}>
              {admin.role.replace('_', ' ')}
            </div>

            <div className="flex items-center gap-4 mb-6 pt-2">
              <div className="w-14 h-14 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-slate-800 group-hover:bg-brand-orange/10 transition-all shadow-inner">
                <Shield className={`w-7 h-7 ${admin.role === 'SUPER_ADMIN' ? 'text-brand-orange' : 'text-slate-300 dark:text-slate-700'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-slate-800 dark:text-white truncate uppercase tracking-tighter leading-none mb-1.5">{admin.email.split('@')[0]}</p>
                <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  <div className={`w-2 h-2 rounded-full ${admin.isActive ? 'bg-green-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-800'}`}></div>
                  {admin.isActive ? 'Node Online' : 'Node Offline'}
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400 font-bold bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{admin.email}</span>
              </div>
            </div>

            {admin.role !== 'SUPER_ADMIN' && (
              <div className="flex gap-3">
                <button 
                  onClick={() => handleForceLogout(admin.id)}
                  className="flex-1 py-3.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 dark:text-slate-600 hover:text-brand-orange dark:hover:text-brand-orange rounded-xl font-black text-[10px] transition-all flex items-center justify-center gap-2 group/btn uppercase tracking-widest border border-slate-100 dark:border-slate-800 shadow-sm"
                >
                  <LogOut className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  Kill session
                </button>
                <button 
                  onClick={() => handleDelete(admin.id)}
                  className="w-12 py-3.5 bg-red-50 dark:bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center border border-red-100 dark:border-red-500/20 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-gray-900/40 dark:bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl relative z-10 overflow-hidden border border-transparent dark:border-slate-800"
            >
              <div className="p-8 border-b border-gray-50 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white">Add Sub-Admin</h3>
                  <p className="text-sm text-gray-400 font-medium">Create a new access point</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-3 bg-gray-50 dark:bg-slate-800 rounded-2xl text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 dark:text-slate-600" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-orange-500/20 outline-none text-sm font-semibold dark:text-white"
                        placeholder="admin@logistics.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Secure Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 dark:text-slate-600" />
                      <input
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-orange-500/20 outline-none text-sm font-semibold dark:text-white"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 rounded-2xl font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-100 dark:shadow-none text-white rounded-2xl font-bold transition-all"
                  >
                    Confirm & Add
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from "recharts";
import { Package, Truck, Clock, CheckCircle, TrendingUp, ArrowUpRight, Filter, AlertCircle, PlayCircle, PauseCircle, Ban, Shield } from "lucide-react";
import { api } from "../lib/api";
import { Shipment, ShipmentStatus } from "../types";

const COLORS = ["#FF6321", "#22C55E", "#3B82F6", "#EAB308", "#9333EA", "#EF4444"];

interface DashboardProps {
  setActiveTab: (tab: string, filter?: string) => void;
}

export function Dashboard({ setActiveTab }: DashboardProps) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, aRes] = await Promise.all([
        api.shipments.getAll(),
        api.admins.getAll()
      ]);
      if (sRes.success) setShipments(sRes.shipments);
      if (aRes.success) setAdmins(aRes.admins);
    } catch (err) {
      console.error("Dashboard synchronization failure:", err);
    } finally {
      setLoading(false);
    }
  };

  const statusCategories: { name: string; value: number }[] = [
    { name: "Delivered", value: shipments.filter(s => s.status === "DELIVERED").length },
    { name: "In Transit", value: shipments.filter(s => s.status === "IN_TRANSIT").length },
    { name: "Out for Delivery", value: shipments.filter(s => s.status === "OUT_FOR_DELIVERY").length },
    { name: "Pending", value: shipments.filter(s => s.status === "PENDING").length },
    { name: "On Hold", value: shipments.filter(s => s.status === "ON_HOLD").length },
    { name: "Cancelled", value: shipments.filter(s => s.status === "CANCELLED").length },
  ].filter(d => d.value > 0);

  const stats = [
    { label: "Total Shipments", value: shipments.length, change: "+12%", filter: "ALL" },
    { label: "Completion Rate", value: `${Math.round((shipments.filter(s => s.status === 'DELIVERED').length / (shipments.length || 1)) * 100)}%`, percent: (shipments.filter(s => s.status === 'DELIVERED').length / (shipments.length || 1)) * 100, filter: "DELIVERED" },
    { label: "Active Alerts", value: shipments.filter(s => s.status === 'ON_HOLD' || s.status === 'CANCELLED').length, badge: "URGENT", filter: "ON_HOLD" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
        <TrendingUp className="w-10 h-10 text-brand-orange" />
      </motion.div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-[1600px] mx-auto transition-colors duration-300">
      
      {/* Stat 1 */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
        className="col-span-1 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between min-h-[120px] cursor-pointer hover:border-brand-orange/30 transition-all group"
        onClick={() => setActiveTab('shipments', stats[0].filter)}
      >
        <div className="flex justify-between items-start">
          <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">{stats[0].label}</p>
          <div className="p-2 bg-brand-orange/10 rounded-lg text-brand-orange group-hover:scale-110 transition-transform">
            <Package className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-end justify-between mt-2">
          <span className="text-2xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{stats[0].value}</span>
          <span className="text-green-500 text-xs font-bold">{stats[0].change} ↑</span>
        </div>
      </motion.div>

      {/* Stat 2 */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} 
        className="col-span-1 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between min-h-[120px] cursor-pointer hover:border-brand-orange/30 transition-all group"
        onClick={() => setActiveTab('shipments', stats[1].filter)}
      >
        <div className="flex justify-between items-start">
          <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider text-wrap">{stats[1].label}</p>
          <div className="p-2 bg-green-50 dark:bg-green-500/10 rounded-lg text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-end justify-between mt-2">
          <span className="text-2xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{stats[1].value}</span>
          <div className="h-1.5 w-16 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-1">
            <div className="h-full bg-green-500" style={{ width: `${stats[1].percent}%` }}></div>
          </div>
        </div>
      </motion.div>

      {/* Stat 3 */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} 
        className="col-span-1 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between min-h-[120px] cursor-pointer hover:border-brand-orange/30 transition-all group"
        onClick={() => setActiveTab('shipments', stats[2].filter)}
      >
        <div className="flex justify-between items-start">
          <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">{stats[2].label}</p>
          <div className="p-2 bg-red-50 dark:bg-red-500/10 rounded-lg text-red-500 group-hover:scale-110 transition-transform">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-end justify-between mt-2">
          <span className="text-2xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{stats[2].value}</span>
          <span className="px-2 py-0.5 bg-orange-100 dark:bg-brand-orange/20 text-brand-orange text-[9px] font-bold rounded">{stats[2].badge}</span>
        </div>
      </motion.div>

      {/* Quick actions box - Bento style */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ delay: 0.3 }}
        className="col-span-1 sm:col-span-2 lg:col-span-1 bg-slate-900 dark:bg-slate-950 p-6 rounded-2xl shadow-xl flex flex-col justify-between text-white border border-slate-800 min-h-[160px]"
      >
        <div className="flex justify-between items-start">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">Rapid Controls</p>
          <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse"></div>
        </div>
        <div className="space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('shipments')}
            className="w-full bg-brand-orange text-white py-3 rounded-xl font-bold text-xs hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/20 active:scale-95 transform uppercase tracking-widest"
          >
            New Dispatch
          </button>
          <button 
            onClick={() => setActiveTab('admins')}
            className="w-full bg-slate-800 dark:bg-slate-900 text-white/80 py-3 rounded-xl font-bold text-xs border border-slate-700 dark:border-slate-800 hover:bg-slate-700 transition-colors active:scale-95 transform uppercase tracking-widest"
          >
            Access Roles
          </button>
        </div>
      </motion.div>

      {/* Main Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }}
        className="col-span-1 sm:col-span-2 lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col min-h-[300px]"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight text-sm">Operational Velocity</h3>
          <div className="flex gap-2 items-center">
            <span className="w-2 h-2 bg-brand-orange rounded-full"></span>
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Processed Nodes</span>
          </div>
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[
              { name: "MON", count: 42 },
              { name: "TUE", count: 68 },
              { name: "WED", count: 95 },
              { name: "THU", count: 58 },
              { name: "FRI", count: 82 },
              { name: "SAT", count: 35 }
            ]}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6321" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FF6321" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" opacity={0.1} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#020617', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff', boxShadow: '0 10px 20px -5px rgba(0,0,0,0.5)' }} />
              <Area type="monotone" dataKey="count" stroke="#FF6321" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Pie Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.5 }}
        className="col-span-1 lg:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center cursor-pointer hover:border-brand-orange/30 transition-all min-h-[300px]"
        onClick={() => setActiveTab('shipments')}
      >
        <h3 className="font-extrabold text-slate-800 dark:text-white self-start mb-4 uppercase tracking-tight text-sm">Flow Map</h3>
        <div className="relative w-full aspect-square flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusCategories}
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={6}
                dataKey="value"
                stroke="none"
              >
                {statusCategories.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={5} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
            <span className="text-2xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{shipments.length}</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Total Unit</span>
          </div>
        </div>
        <div className="mt-4 w-full grid grid-cols-2 gap-2">
          {statusCategories.slice(0, 4).map((cat, i) => (
            <div key={cat.name} className="flex items-center gap-2 overflow-hidden">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
              <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 truncate uppercase tracking-widest">{cat.name}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Large Table Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.6 }}
        className="col-span-1 lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col transition-all min-h-[400px]"
      >
        <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 sticky top-0 z-10 transition-colors duration-300">
          <h3 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight text-sm">System Logs</h3>
          <button 
            onClick={() => setActiveTab('shipments')}
            className="text-[10px] font-bold text-brand-orange hover:bg-orange-50 dark:hover:bg-orange-500/10 px-3 py-1.5 rounded-lg uppercase tracking-widest transition-colors flex items-center gap-1 group"
          >
            Review all
            <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
        <div className="overflow-x-auto flex-1 h-full">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10">
              <tr className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4">Global Link</th>
                <th className="px-6 py-4">Payload Transfer</th>
                <th className="px-6 py-4">Current Hub</th>
                <th className="px-6 py-4">Node State</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800 p-2">
              {shipments.slice(0, 8).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-5">
                    <p className="font-black text-slate-800 dark:text-white tracking-tighter">#{s.id}</p>
                    <p className="text-[9px] text-slate-400 font-bold tracking-widest uppercase">{s.trackingId}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="font-bold text-slate-700 dark:text-slate-200 tracking-tight">{s.senderName}</p>
                    <p className="text-[10px] text-slate-400 font-medium tracking-tight mt-1 opacity-70">to {s.receiverName}</p>
                  </td>
                  <td className="px-6 py-5 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest" style={{ fontSize: '9px' }}>{s.currentLocation}</td>
                  <td className="px-6 py-5">
                    <span className={`px-2 py-1 text-[8px] font-black rounded uppercase tracking-widest ${
                      s.status === 'DELIVERED' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' :
                      s.status === 'CANCELLED' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' :
                      s.status === 'ON_HOLD' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' :
                      s.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                      s.status === 'IN_TRANSIT' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' :
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {s.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => setActiveTab('shipments')}
                      className="text-[10px] font-black text-slate-300 dark:text-slate-600 hover:text-brand-orange transition-colors uppercase tracking-widest group-hover:text-brand-orange"
                    >
                      Audit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Admin Team Sidebar Box */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.7 }}
        className="col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col min-h-[400px]"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-tight text-sm">Security Cluster</h3>
          <button onClick={() => fetchData()} className="text-slate-300 dark:text-slate-600 hover:text-brand-orange transition-colors">
            <TrendingUp className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-4 flex-1 overflow-y-auto pr-1">
          {admins.map((u) => (
            <div key={u.id} className="flex items-center gap-3 group cursor-pointer" onClick={() => setActiveTab('admins')}>
              <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700 text-slate-400 group-hover:bg-brand-orange/10 group-hover:text-brand-orange transition-all">
                {u.role === 'SUPER_ADMIN' ? <Shield className="w-5 h-5 text-brand-orange" /> : <PlayCircle className="w-5 h-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-slate-800 dark:text-white truncate uppercase tracking-tighter">{u.email.split('@')[0]}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <div className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                   <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none truncate">{u.role.replace('_', ' ')}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button 
          onClick={() => setActiveTab('admins')}
          className="mt-6 w-full py-4 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-bold text-slate-400 hover:border-brand-orange hover:text-brand-orange transition-all uppercase tracking-widest active:scale-[0.98] transform"
        >
          + Provision More Admins
        </button>
      </motion.div>
    </div>
  );
}

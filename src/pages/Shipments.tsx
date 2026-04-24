import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Package, Plus, Search, MoreHorizontal, Trash2, Edit3, X, Truck, MapPin, Weight, User as UserIcon, Calendar, Hash, ArrowRight, PlaneTakeoff, Globe, History } from "lucide-react";
import { api } from "../lib/api";
import { Shipment, ShipmentStatus } from "../types";

export function Shipments({ initialFilter = "ALL" }: { initialFilter?: string }) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [trackingHistory, setTrackingHistory] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialFilter);

  // Form State
  const [formData, setFormData] = useState({
    trackingId: "",
    senderName: "",
    receiverName: "",
    origin_port: "",
    destination: "",
    currentLocation: "",
    status: "PENDING" as ShipmentStatus,
    weight: 0,
    carrier: "",
    shipmentDate: new Date().toISOString().split('T')[0],
    deliveryDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  });

  useEffect(() => {
    setStatusFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await api.shipments.getAll();
    if (res.success) setShipments(res.shipments);
    setLoading(false);
  };

  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const handleOpenTracking = async (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setIsTrackingModalOpen(true);
    const res = await api.tracking.getByShipment(shipment.id);
    if (res.success) setTrackingHistory(res.history);
  };

  const handleOpenModal = (shipment?: Shipment) => {
    if (shipment) {
      setEditingShipment(shipment);
      setFormData({
        trackingId: shipment.trackingId,
        senderName: shipment.senderName,
        receiverName: shipment.receiverName,
        origin_port: shipment.origin_port,
        destination: shipment.destination,
        currentLocation: shipment.currentLocation,
        status: shipment.status,
        weight: shipment.weight,
        carrier: shipment.carrier,
        shipmentDate: new Date(shipment.shipmentDate).toISOString().split('T')[0],
        deliveryDate: new Date(shipment.deliveryDate).toISOString().split('T')[0]
      });
    } else {
      setEditingShipment(null);
      setFormData({
        trackingId: `LX${Math.floor(100000000 + Math.random() * 900000000)}`,
        senderName: "",
        receiverName: "",
        origin_port: "",
        destination: "",
        currentLocation: "Ready for processing",
        status: "PENDING",
        weight: 1,
        carrier: "",
        shipmentDate: new Date().toISOString().split('T')[0],
        deliveryDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      if (editingShipment) {
        const res = await api.shipments.update(editingShipment.id, formData);
        if (res.success) await fetchData();
      } else {
        const res = await api.shipments.create(formData);
        if (res.success) await fetchData();
      }
      setIsModalOpen(false);
    } catch (err) {
      alert("Error saving shipment. Check server logs.");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Permanently delete this shipment records from the system?")) {
      const res = await api.shipments.delete(id);
      if (res.success) await fetchData();
    }
  };

  const filteredShipments = shipments.filter(s => {
    const matchesSearch = 
      s.trackingId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.receiverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.origin_port.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.destination.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8 space-y-6 max-w-[1600px] mx-auto transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter uppercase mb-1">Fleet Operations</h1>
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Global Logistics Network Interface</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-brand-orange hover:bg-orange-600 text-white px-6 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-100 dark:shadow-none transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus className="w-4 h-4" />
          Initialize Shipment
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden transition-all">
        <div className="p-4 md:p-6 border-b border-slate-50 dark:border-slate-800 flex flex-col lg:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="GLOBAL SEARCH: ID, CLIENT, ROUTE..."
              className="w-full pl-11 pr-4 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-black focus:outline-none focus:ring-2 focus:ring-brand-orange/20 uppercase tracking-widest dark:text-white transition-all shadow-inner"
            />
          </div>
          <div className="flex w-full lg:w-auto gap-3">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 lg:w-auto bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 px-4 py-4 rounded-xl text-[10px] font-black text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-brand-orange/20 uppercase tracking-widest appearance-none shadow-inner"
            >
              <option value="ALL">LOG STATUS: ALL</option>
              <option value="PENDING">PENDING</option>
              <option value="IN_TRANSIT">IN TRANSIT</option>
              <option value="ON_HOLD">ON HOLD</option>
              <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <div className="relative shrink-0">
              <button 
                onClick={() => setActiveMenu(activeMenu === 'global' ? null : 'global')}
                className="p-4 bg-brand-orange/10 dark:bg-slate-950 text-brand-orange rounded-xl border border-brand-orange/20 dark:border-slate-800 hover:bg-brand-orange hover:text-white transition-all shadow-sm"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {activeMenu === 'global' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 5 }} 
                    animate={{ opacity: 1, scale: 1, y: 0 }} 
                    exit={{ opacity: 0, scale: 0.95, y: 5 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 py-3 z-[100]"
                  >
                    <button onClick={() => { fetchData(); setActiveMenu(null); }} className="w-full text-left px-5 py-3 text-[10px] font-black text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border-l-2 border-transparent hover:border-brand-orange uppercase tracking-widest transition-all">
                      Refresh Cluster
                    </button>
                    <button onClick={() => setActiveMenu(null)} className="w-full text-left px-5 py-3 text-[10px] font-black text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border-l-2 border-transparent hover:border-brand-orange uppercase tracking-widest transition-all">
                      System Audit
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px] lg:min-w-0">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Global Link</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Stakeholders</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest hidden lg:table-cell">Route Vectors</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest hidden xl:table-cell">Payload</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Operational State</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-[10px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-widest animate-pulse">Syncing Network Latency...</td>
                </tr>
              ) : filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-[10px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-widest">Zero nodes detected in local cache</td>
                </tr>
              ) : filteredShipments.map((s) => (
                <tr key={s.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-950 transition-all cursor-pointer" onClick={() => handleOpenTracking(s)}>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-center text-slate-300 group-hover:bg-brand-orange group-hover:text-white transition-all border border-slate-100 dark:border-slate-800 shadow-sm">
                        <Truck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-black text-slate-800 dark:text-white text-xs tracking-tighter">#{s.id}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-60 leading-none mt-1">{s.trackingId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="max-w-[200px]">
                      <p className="font-black text-slate-800 dark:text-slate-200 text-xs truncate uppercase tracking-tighter">{s.senderName}</p>
                      <p className="text-[10px] font-bold text-slate-400 tracking-tight leading-none mt-1.5 group-hover:text-brand-orange transition-colors truncate">→ {s.receiverName}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden lg:table-cell">
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-black text-slate-600 dark:text-slate-300 flex items-center gap-2 uppercase tracking-wide">
                        <MapPin className="w-3 h-3 text-brand-orange/40" />
                        {s.origin_port}
                      </p>
                      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 flex items-center gap-2 uppercase tracking-wide opacity-50">
                        <ArrowRight className="w-3 h-3" />
                        {s.destination}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6 hidden xl:table-cell">
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-black text-slate-800 dark:text-slate-100 tracking-tighter uppercase">{s.weight} KG</p>
                      <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 opacity-70">
                        <PlaneTakeoff className="w-3 h-3" />
                        {s.carrier || 'VOID'}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-xs">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${
                      s.status === 'DELIVERED' ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20' :
                      s.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20' :
                      s.status === 'ON_HOLD' ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20' :
                      s.status === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20' :
                      s.status === 'IN_TRANSIT' ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20' :
                      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
                    }`}>
                      {s.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right relative">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === s.id ? null : s.id); }}
                      className="p-3 text-slate-300 dark:text-slate-700 hover:text-brand-orange hover:bg-brand-orange/10 dark:hover:bg-slate-950 rounded-2xl transition-all border border-transparent hover:border-brand-orange/20 shadow-sm"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                    
                    <AnimatePresence>
                      {activeMenu === s.id && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95, x: 20 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.95, x: 20 }}
                          className="absolute right-0 mr-16 mt-[-40px] w-48 bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 py-3 z-[100] text-left"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button 
                            onClick={() => { handleOpenModal(s); setActiveMenu(null); }}
                            className="w-full px-5 py-3 text-[10px] font-black text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border-l-2 border-transparent hover:border-brand-orange uppercase tracking-widest transition-all flex items-center gap-3"
                          >
                            <Edit3 className="w-4 h-4" /> Reconfigure
                          </button>
                          <button 
                            onClick={() => { handleOpenTracking(s); setActiveMenu(null); }}
                            className="w-full px-5 py-3 text-[10px] font-black text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border-l-2 border-transparent hover:border-brand-orange uppercase tracking-widest transition-all flex items-center gap-3"
                          >
                            <History className="w-4 h-4" /> History Log
                          </button>
                          <div className="h-[1px] bg-slate-50 dark:bg-slate-800 my-2 mx-3"></div>
                          <button 
                            onClick={() => { handleDelete(s.id); setActiveMenu(null); }}
                            className="w-full px-5 py-3 text-[10px] font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 border-l-2 border-transparent hover:border-red-500 uppercase tracking-widest transition-all flex items-center gap-3"
                          >
                            <Trash2 className="w-4 h-4" /> Purge Record
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tracking Modal */}
      <AnimatePresence>
        {isTrackingModalOpen && selectedShipment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsTrackingModalOpen(false)} className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl relative z-10 overflow-hidden border border-slate-100 dark:border-slate-800">
              <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Chain of Custody</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Audit Log for {selectedShipment.trackingId}</p>
                </div>
                <button onClick={() => setIsTrackingModalOpen(false)} className="p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-slate-400 hover:text-red-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-8 max-h-[60vh] overflow-y-auto">
                <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 dark:before:bg-slate-800">
                  {trackingHistory.length === 0 ? (
                    <p className="text-center text-[10px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest py-10">Initial manifest processing...</p>
                  ) : trackingHistory.map((log, idx) => (
                    <div key={log.id} className="relative pl-10">
                      <div className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border-4 border-white dark:border-slate-900 shadow-sm flex items-center justify-center ${idx === 0 ? 'bg-brand-orange' : 'bg-slate-200 dark:bg-slate-700'}`}>
                        <div className="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-300"></div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className={`text-[10px] font-black uppercase tracking-widest ${idx === 0 ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-400'}`}>{log.status.replace('_', ' ')}</p>
                          <p className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase">{new Date(log.timestamp).toLocaleString()}</p>
                        </div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{log.location}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">{log.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-8 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-50 dark:border-slate-800 flex justify-end">
                 <button onClick={() => setIsTrackingModalOpen(false)} className="px-6 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">Close Log Viewer</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Shipment Form Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl relative z-10 overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                <div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                    {editingShipment ? 'Reconfigure Record' : 'Network Initialization'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Data Entry Protocol V4.1</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-slate-400 hover:text-red-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                <div className="space-y-6">
                  {/* Row 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Manual Tracking Override</label>
                      <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.trackingId}
                          onChange={(e) => setFormData({...formData, trackingId: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold uppercase tracking-tighter dark:text-white"
                          placeholder="LX000000000"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Assigned Carrier</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.carrier}
                          onChange={(e) => setFormData({...formData, carrier: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold uppercase tracking-tight dark:text-white"
                          placeholder="e.g. DHL, FedEx"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Sender Entity</label>
                      <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.senderName}
                          onChange={(e) => setFormData({...formData, senderName: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold dark:text-white"
                          placeholder="Source Warehouse/Client"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Receiver Entity</label>
                      <div className="relative">
                        <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.receiverName}
                          onChange={(e) => setFormData({...formData, receiverName: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold dark:text-white"
                          placeholder="Final Destination Entity"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Origin Port</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.origin_port}
                          onChange={(e) => setFormData({...formData, origin_port: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold uppercase tracking-tight dark:text-white"
                          placeholder="Port Name, Country"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Logistical Destination</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.destination}
                          onChange={(e) => setFormData({...formData, destination: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold uppercase tracking-tight dark:text-white"
                          placeholder="City, Country"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 4 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Gross Weight (KG)</label>
                      <div className="relative">
                        <Weight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="number"
                          required
                          step="0.01"
                          value={formData.weight}
                          onChange={(e) => setFormData({...formData, weight: parseFloat(e.target.value)})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-black dark:text-white"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Manifest Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="date"
                          required
                          value={formData.shipmentDate}
                          onChange={(e) => setFormData({...formData, shipmentDate: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-[10px] font-bold uppercase dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Estimated ETA</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="date"
                          required
                          value={formData.deliveryDate}
                          onChange={(e) => setFormData({...formData, deliveryDate: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-[10px] font-bold uppercase dark:text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Operational State</label>
                      <div className="relative">
                        <Truck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <select
                          value={formData.status}
                          onChange={(e) => setFormData({...formData, status: e.target.value as ShipmentStatus})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-[10px] font-black text-slate-700 dark:text-slate-200 appearance-none uppercase tracking-widest"
                        >
                          <option value="PENDING" className="dark:bg-slate-900">PENDING PROCESSING</option>
                          <option value="IN_TRANSIT" className="dark:bg-slate-900">SYSTEM IN TRANSIT</option>
                          <option value="ON_HOLD" className="dark:bg-slate-900">HOLD AT STATION</option>
                          <option value="OUT_FOR_DELIVERY" className="dark:bg-slate-900">DISPATCHED: FINAL LEG</option>
                          <option value="DELIVERED" className="dark:bg-slate-900">SUCCESS: DELIVERED</option>
                          <option value="CANCELLED" className="dark:bg-slate-900">VOID: CANCELLED</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Current Node</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input
                          type="text"
                          required
                          value={formData.currentLocation}
                          onChange={(e) => setFormData({...formData, currentLocation: e.target.value})}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-orange/20 outline-none text-xs font-bold dark:text-white"
                          placeholder="Current Hub Location"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all active:scale-[0.98]"
                  >
                    Abort Changes
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-brand-orange hover:bg-orange-600 shadow-xl shadow-orange-500/20 dark:shadow-none text-white rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all active:scale-[0.98]"
                  >
                    {editingShipment ? 'Commit Configuration' : 'Confirm Network Entry'}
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

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Truck, Mail, Lock, Loader2, ArrowRight } from "lucide-react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError("");
    setIsLoggingIn(true);

    try {
      const res = await api.auth.login({ email, password });
      if (res.success && res.token && res.admin) {
        login(res.token, res.admin);
      } else {
        setError(res.message || "Invalid credentials");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row overflow-hidden font-sans transition-colors duration-300">
      {/* Visual Side */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 relative items-center justify-center p-20 overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,#FF6321_0%,transparent_50%)]"></div>
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,#3B82F6_0%,transparent_50%)]"></div>
        </div>
        
        <div className="relative z-10 space-y-6 max-w-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-20 h-20 bg-brand-orange rounded-3xl flex items-center justify-center shadow-2xl shadow-brand-orange/40 rotate-3"
          >
            <Truck className="text-white w-10 h-10" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-none">Logix<br/><span className="text-brand-orange">Control</span></h1>
            <p className="text-slate-400 text-lg font-medium mt-4 leading-relaxed">Enterprise Logistic Resource Planning & Global Fleet Intelligence.</p>
          </motion.div>
          
          <div className="grid grid-cols-2 gap-4 mt-12 pt-12 border-t border-slate-800">
            <div>
              <p className="text-white font-black text-2xl tracking-tighter">99.9%</p>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Uptime SLA</p>
            </div>
            <div>
              <p className="text-white font-black text-2xl tracking-tighter">256-bit</p>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Encryption</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-slate-900 relative">
        <div className="w-full max-w-sm space-y-10">
          <div className="md:hidden flex justify-center mb-10">
             <div className="w-14 h-14 bg-brand-orange rounded-2xl flex items-center justify-center shadow-lg rotate-3">
              <Truck className="text-white w-8 h-8" />
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Authentication</h2>
            <p className="text-slate-400 font-bold uppercase tracking-widest mt-2" style={{ fontSize: '10px' }}>Enter credentials to secondary node</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Terminal ID (Email)</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-slate-600 group-focus-within:text-brand-orange transition-colors" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-brand-orange/5 focus:border-brand-orange/50 outline-none transition-all font-bold text-sm text-slate-800 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600"
                    placeholder="operator@logix.hq"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Access Protocol (Pass)</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-slate-600 group-focus-within:text-brand-orange transition-colors" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl focus:ring-4 focus:ring-brand-orange/5 focus:border-brand-orange/50 outline-none transition-all font-bold text-sm text-slate-800 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 flex items-center gap-3 rounded-xl"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                  <p className="text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-widest leading-none">Auth Failure: {error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              disabled={isLoggingIn}
              className="w-full py-5 bg-brand-orange hover:bg-orange-600 active:scale-[0.98] text-white rounded-xl font-black tracking-widest shadow-xl shadow-orange-500/20 dark:shadow-none transition-all flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed uppercase text-[10px] relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Establish Connection
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="pt-10 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
             <div className="flex gap-1.5">
               <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
               <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
               <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse"></div>
             </div>
             <p className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest">Protocol v4.2.0-secure</p>
          </div>
        </div>
      </div>
    </div>
  );
}

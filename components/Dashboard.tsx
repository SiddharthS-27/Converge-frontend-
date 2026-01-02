import React, { useState, useEffect, useCallback } from 'react';
import { getProfile } from '../services/api.service';
import { ParsedProfile } from '../types';
import { Hexagon, LogOut, Terminal, Layers, Server, User, AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

/**
 * Dashboard Component
 * 
 * Displays the user's profile data fetched from the backend using the JWT token.
 */
export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<ParsedProfile | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProfile();
      setProfileData(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load profile data.");
      if (err.message.includes("Session expired") || err.message.includes("No access token")) {
          // Optional: Auto-logout could happen here
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800 flex flex-col">
      
      {/* 
        Header / Navigation
      */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-converge-bg p-1.5 rounded-lg">
                 <Hexagon className="h-5 w-5 text-converge-blue fill-converge-blue/20" />
              </div>
              <span className="ml-1 text-xl font-display font-bold text-slate-900 tracking-tight">Converge</span>
            </div>
            <div className="flex items-center">
              <div className="hidden md:flex items-center mr-6 text-xs text-slate-400 font-mono gap-1.5">
                <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : error ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
                System: {loading ? 'SYNCING' : error ? 'ERROR' : 'ONLINE'}
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-slate-600 hover:text-slate-900 hover:bg-gray-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900">Academic Node</h1>
            <p className="text-slate-500 mt-1">Your structured identity within the research network.</p>
          </div>
        </div>
        
        <div className="w-full h-full">
           <div className="bg-converge-bg rounded-xl shadow-lg border border-slate-700 overflow-hidden flex flex-col min-h-[600px]">
              
              {/* Panel Header */}
              <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center uppercase tracking-wider">
                  <Terminal className="w-4 h-4 mr-2 text-converge-emerald" />
                  Profile Entity Data
                </h3>
                {profileData ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <User className="w-3 h-3 mr-1" /> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-400">
                    Initializing
                  </span>
                )}
              </div>

              {/* Content Area */}
              <div className="p-0 flex-grow overflow-hidden relative bg-slate-900/50">
                {loading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                        <Server className="w-8 h-8 animate-pulse mb-4 text-converge-blue" />
                        <p className="font-mono text-sm">Fetching Node Data...</p>
                    </div>
                ) : error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-8 text-center z-20">
                        <div className="bg-red-500/10 p-4 rounded-full mb-4 border border-red-500/20">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <h4 className="font-medium text-lg text-white mb-2">Connection Error</h4>
                        <p className="text-sm opacity-80 max-w-md mb-6 whitespace-pre-wrap">{error}</p>
                        
                        {(error.includes("CORS") || error.includes("403")) && (
                           <div className="bg-black/30 p-4 rounded-lg text-left max-w-md mb-6 border border-slate-700">
                              <h5 className="flex items-center text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
                                <ShieldAlert className="w-3 h-3 mr-1" /> Developer Hint
                              </h5>
                              <p className="text-xs text-slate-400 font-mono">
                                The Backend is blocking the 'Authorization' header. Add <span className="text-slate-200">.allowedHeaders("Authorization")</span> to your Spring Boot CORS config.
                              </p>
                           </div>
                        )}

                        <button 
                            onClick={loadProfile}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors text-sm font-medium border border-slate-700"
                        >
                            <RefreshCw className="w-4 h-4" /> Retry Connection
                        </button>
                    </div>
                ) : profileData ? (
                  <div className="absolute inset-0 overflow-auto custom-scrollbar p-8">
                    {/* Render JSON nicely */}
                    <div className="space-y-2 font-mono text-sm">
                       {Object.entries(profileData).map(([key, value]) => (
                         <div key={key} className="flex flex-col sm:flex-row sm:items-start hover:bg-white/5 p-2 rounded transition-colors">
                            <span className="text-converge-violet font-semibold sm:w-48 shrink-0">{key}:</span>
                            <span className="text-slate-300 break-words flex-1">
                                {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                            </span>
                         </div>
                       ))}
                    </div>
                    
                    {/* Raw JSON Toggle could go here if needed, but the parsed list above is nicer */}
                    <div className="mt-8 pt-6 border-t border-slate-700/50">
                        <h4 className="text-xs uppercase tracking-widest text-slate-500 mb-4">Raw JSON Object</h4>
                        <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-emerald-400/80 bg-black/20 p-4 rounded-lg border border-white/5">
                            <code>{JSON.stringify(profileData, null, 2)}</code>
                        </pre>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-8 text-center">
                    <Layers className="w-8 h-8 opacity-40 mb-4" />
                    <p className="font-medium text-slate-400">No Profile Data Found</p>
                  </div>
                )}
              </div>
              
              {/* Footer status bar */}
              <div className="bg-slate-900 px-4 py-3 text-xs text-slate-500 flex justify-between border-t border-slate-800 font-mono">
                <span>GET /api/profile</span>
                <span>SECURE::JWT</span>
              </div>
            </div>
        </div>
      </main>
    </div>
  );
};
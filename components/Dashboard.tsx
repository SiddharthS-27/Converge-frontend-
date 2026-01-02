import React, { useState } from 'react';
import { parseResume, getProfile } from '../services/api.service';
import { ParsedProfile } from '../types';
import { Hexagon, UploadCloud, RefreshCw, AlertCircle, Check, Code, LogOut, Terminal, Layers, UserPlus, Server } from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

/**
 * Dashboard Component
 * 
 * Acts as the UI layer for the Spring Boot ChatBotController.
 * Flow:
 * 1. User inputs text -> Calls POST /api/parse
 * 2. App extracts ID from response -> Calls GET /api/profile/{id}
 * 3. App displays final JSON.
 */
export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<ParsedProfile | null>(null);

  const handleParse = async () => {
    if (!resumeText.trim()) {
      setError("Please paste your resume content to generate your profile.");
      return;
    }

    setLoading(true);
    setError(null);
    setProfileData(null);
    
    // Stage 1: Uploading
    setStatusMessage("Connecting to Spring Boot Backend...");

    try {
      // 1. Send text to Spring Boot backend
      const { id, message } = await parseResume(resumeText);
      
      // Stage 2: Fetching Result
      setStatusMessage(`${message}. Retrieving structure...`);

      // 2. Retrieve the processed JSON
      const data = await getProfile(id);
      
      setProfileData(data);
      setStatusMessage(null);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Is the Java backend running on port 8080?");
      setStatusMessage(null);
    } finally {
      setLoading(false);
    }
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
                <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></span>
                Backend: {loading ? 'PROCESSING' : 'READY'}
              </div>
              <button 
                onClick={onLogout}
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
            <h1 className="text-2xl font-display font-bold text-slate-900">Resume Intelligence</h1>
            <p className="text-slate-500 mt-1">Transform unstructured resume text into a structured JSON entity via Gemini.</p>
          </div>
          <div className="hidden sm:block">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-converge-blue border border-blue-200 shadow-sm">
              <UserPlus className="w-3 h-3 mr-1.5" />
              Integration Mode
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          
          {/* 
            LEFT COLUMN: Input Area 
          */}
          <div className="flex flex-col space-y-4 h-full">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[600px] lg:h-[700px]">
              
              {/* Panel Header */}
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700 flex items-center uppercase tracking-wider">
                  <UploadCloud className="w-4 h-4 mr-2 text-converge-blue" />
                  Source Input
                </h3>
                <span className="text-xs text-slate-400 font-mono border border-slate-200 px-2 py-0.5 rounded">TEXT/PLAIN</span>
              </div>

              {/* Text Area */}
              <div className="p-6 flex-grow flex flex-col relative">
                <textarea
                  id="resume"
                  className="flex-grow w-full h-full rounded-lg border-gray-200 bg-gray-50 p-4 font-mono text-sm text-slate-700 focus:border-converge-blue focus:ring-converge-blue/50 resize-none transition-shadow focus:bg-white"
                  placeholder="Paste your full resume text here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                ></textarea>
                
                {/* Error Banner */}
                {error && (
                  <div className="absolute bottom-24 left-6 right-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start animate-fade-in shadow-lg z-10">
                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-red-800">Integration Error</h4>
                      <p className="text-sm text-red-600 mt-1">{error}</p>
                    </div>
                  </div>
                )}

                {/* Status/Loading Banner */}
                {statusMessage && (
                   <div className="absolute bottom-24 left-6 right-6 p-4 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center animate-pulse shadow-lg z-10">
                   <Server className="w-5 h-5 text-converge-indigo mr-3 animate-bounce" />
                   <p className="text-sm text-converge-indigo font-medium">{statusMessage}</p>
                 </div>
                )}

                {/* Action Button */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={handleParse}
                    disabled={loading}
                    className="w-full flex justify-center items-center py-3.5 px-4 rounded-xl shadow-lg shadow-blue-500/20 text-sm font-semibold text-white bg-converge-blue hover:bg-blue-600 disabled:bg-slate-300 disabled:shadow-none transition-all transform active:scale-[0.99]"
                  >
                    {loading ? 'Processing on Server...' : 'Parse Resume'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 
            RIGHT COLUMN: Output Area 
          */}
          <div className="flex flex-col space-y-4 h-full">
             <div className="bg-converge-bg rounded-xl shadow-lg border border-slate-700 overflow-hidden flex flex-col h-[600px] lg:h-[700px]">
              
              {/* Panel Header */}
              <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center uppercase tracking-wider">
                  <Terminal className="w-4 h-4 mr-2 text-converge-emerald" />
                  Parsed Entity
                </h3>
                {profileData ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Check className="w-3 h-3 mr-1" /> JSON Valid
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700 text-slate-400">
                    WAITING
                  </span>
                )}
              </div>

              {/* Code Viewer */}
              <div className="p-0 flex-grow overflow-hidden relative">
                {profileData ? (
                  <div className="absolute inset-0 overflow-auto custom-scrollbar p-6">
                    <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-emerald-400 selection:bg-emerald-900/50">
                      <code>{JSON.stringify(profileData, null, 2)}</code>
                    </pre>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 p-8 text-center">
                    <div className="bg-slate-800 p-4 rounded-full mb-4 border border-slate-700">
                        <Layers className="w-8 h-8 opacity-40" />
                    </div>
                    <p className="font-medium text-slate-400">No Data Returned</p>
                    <p className="text-sm mt-2 opacity-60 max-w-xs">
                      Submit resume text on the left to trigger the Spring Boot extraction pipeline.
                    </p>
                  </div>
                )}
              </div>
              
              {/* Footer status bar */}
              <div className="bg-slate-900 px-4 py-3 text-xs text-slate-500 flex justify-between border-t border-slate-800 font-mono">
                <span>POST /api/parse</span>
                <span>GET /api/profile/:id</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
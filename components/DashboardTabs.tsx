import React, { useState, useEffect } from 'react';
import { ParsedProfile, Opportunity, TeammateMatch } from '../types';
import { 
  Terminal, User, Layers, Search, 
  Code, FlaskConical, Globe, Github, 
  ExternalLink, Send, Sparkles, CheckCircle,
  FileText, Trophy, Loader2, AlertCircle, 
  FolderGit2
} from 'lucide-react';
import { getMyProjects, getExploreProjects, createProject } from '../services/api.service';

/**
 * ============================================================================
 * TAB 1: PROFILE TAB
 * ============================================================================
 */
interface ProfileTabProps {
  data: ParsedProfile | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ data, loading, error, onRetry }) => {
  return (
    <div className="bg-converge-bg rounded-xl shadow-lg border border-slate-700 overflow-hidden flex flex-col min-h-[600px] h-full relative">
      <div className="px-6 py-4 border-b border-slate-700 bg-slate-800/50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center uppercase tracking-wider">
          <Terminal className="w-4 h-4 mr-2 text-converge-emerald" />
          Profile Entity Data
        </h3>
        {data && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <User className="w-3 h-3 mr-1" /> Active
          </span>
        )}
      </div>

      <div className="p-0 flex-grow overflow-hidden relative bg-slate-900/50">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-converge-blue" />
            <p className="font-mono text-sm">Fetching Node Data...</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-8 text-center">
            <div className="bg-red-500/10 p-4 rounded-full mb-4 border border-red-500/20">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h4 className="font-medium text-lg text-white mb-2">Connection Error</h4>
            <p className="text-sm opacity-80 max-w-md mb-6 whitespace-pre-wrap">{error}</p>
            <button onClick={onRetry} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700 text-sm">
              Retry Connection
            </button>
          </div>
        ) : data ? (
          <div className="absolute inset-0 overflow-auto custom-scrollbar p-8">
            <div className="space-y-2 font-mono text-sm">
              {Object.entries(data).map(([key, value]) => (
                <div key={key} className="flex flex-col sm:flex-row sm:items-start hover:bg-white/5 p-2 rounded transition-colors border-b border-white/5 last:border-0">
                  <span className="text-converge-violet font-semibold sm:w-48 shrink-0 uppercase text-xs tracking-wider pt-0.5">{key}</span>
                  <span className="text-slate-300 break-words flex-1">
                    {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <Layers className="w-8 h-8 mb-2 opacity-50" />
            <p>No Data Available</p>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * COMPONENT: GENERIC PROJECT FEED
 * Reused for both "My Projects" and "Global Explore"
 * ============================================================================
 */
interface ProjectFeedProps {
  title: string;
  fetchFunction: () => Promise<Opportunity[]>;
  emptyMessage: string;
  emptySubMessage?: string;
}

const ProjectFeed: React.FC<ProjectFeedProps> = ({ title, fetchFunction, emptyMessage, emptySubMessage }) => {
  const [filter, setFilter] = useState<'ALL' | 'PROJECT' | 'RESEARCH' | 'OPEN_SOURCE'>('ALL');
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFeed = () => {
    setLoading(true);
    fetchFunction()
      .then(data => setItems(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFeed();
  }, [fetchFunction]);

  const filteredItems = items.filter(item => {
    if (filter === 'ALL') return true;
    return item.type === filter;
  });

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
         <h2 className="text-xl font-display font-bold text-slate-900 hidden sm:block">{title}</h2>
         <div className="flex flex-wrap gap-2">
            {['ALL', 'PROJECT', 'RESEARCH', 'OPEN_SOURCE'].map((f) => (
            <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all border ${
                filter === f 
                ? 'bg-converge-blue text-white border-converge-blue shadow-lg shadow-blue-500/20' 
                : 'bg-white text-slate-500 border-gray-200 hover:border-converge-blue/50 hover:text-converge-blue'
                }`}
            >
                {f.replace('_', ' ')}
            </button>
            ))}
            <button onClick={fetchFeed} className="p-2 text-slate-400 hover:text-converge-blue transition-colors rounded-full hover:bg-slate-100" title="Refresh">
              <Layers className="w-4 h-4" />
            </button>
        </div>
      </div>

      <div className="space-y-4 pb-20">
        {loading ? (
           <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-converge-blue" /></div>
        ) : filteredItems.length === 0 ? (
           <div className="text-center py-20 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
               <p className="mb-2 font-medium">{emptyMessage}</p>
               {emptySubMessage && <p className="text-xs">{emptySubMessage}</p>}
           </div>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="bg-white border border-gray-100 p-6 rounded-xl hover:shadow-md transition-shadow group relative overflow-hidden">
               <div className={`absolute top-0 left-0 w-1 h-full ${
                 item.type === 'PROJECT' ? 'bg-converge-blue' : 
                 item.type === 'RESEARCH' ? 'bg-converge-violet' : 'bg-converge-emerald'
               }`}></div>
               
               <div className="flex justify-between items-start mb-3 pl-3">
                 <div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded border mb-2 inline-block ${
                      item.type === 'PROJECT' ? 'text-blue-600 bg-blue-50 border-blue-100' :
                      item.type === 'RESEARCH' ? 'text-violet-600 bg-violet-50 border-violet-100' :
                      'text-emerald-600 bg-emerald-50 border-emerald-100'
                    }`}>
                      {item.type} {item.subType ? `• ${item.subType}` : ''}
                    </span>
                    <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-converge-blue transition-colors">{item.title}</h3>
                 </div>
                 <span className="text-xs text-slate-400 font-mono">{item.date}</span>
               </div>

               <p className="text-slate-600 text-sm mb-4 leading-relaxed pl-3 max-w-3xl whitespace-pre-line">{item.description}</p>

               <div className="flex flex-wrap gap-2 mb-4 pl-3">
                 {Array.isArray(item.technologies) && item.technologies.map((tech, idx) => (
                   <span key={`${tech}-${idx}`} className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded">
                     {tech}
                   </span>
                 ))}
               </div>

               <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2 pl-3">
                 <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-[10px] text-slate-600">
                        {item.postedBy.substring(0,2).toUpperCase()}
                    </div>
                    {item.postedBy}
                 </div>
                 <div className="flex gap-3">
                    {item.githubUrl && (
                      <a href={item.githubUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-black transition-colors flex items-center gap-1 text-xs font-semibold">
                        <Github className="w-4 h-4" /> Code
                      </a>
                    )}
                 </div>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * TAB 2: MY PROJECTS TAB
 * ============================================================================
 */
export const MyProjectsTab: React.FC = () => {
  return (
    <ProjectFeed 
      title="My Projects"
      fetchFunction={getMyProjects} 
      emptyMessage="You haven't posted any projects yet."
      emptySubMessage="Use the 'Post Opportunity' tab to launch your first project."
    />
  );
};

/**
 * ============================================================================
 * TAB 2b: EXPLORE TAB
 * ============================================================================
 */
export const ExploreTab: React.FC = () => {
  return (
    <ProjectFeed 
      title="Global Explore Feed"
      fetchFunction={getExploreProjects} 
      emptyMessage="No global projects found."
      emptySubMessage="Check back later for updates from the network."
    />
  );
};

/**
 * ============================================================================
 * TAB 3: UPLOAD RESUME TAB (DUMMY)
 * ============================================================================
 */
export const UploadResumeTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 text-slate-400">
      <FileText className="w-16 h-16 mb-4 text-slate-300" />
      <h3 className="text-lg font-semibold text-slate-600">Resume Upload</h3>
      <p className="text-sm mb-6">Update your parsed identity node.</p>
      <button className="px-6 py-2 bg-white border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 font-medium text-sm disabled:opacity-50" disabled>
        Feature Disabled
      </button>
    </div>
  );
};

/**
 * ============================================================================
 * TAB 4: POST OPPORTUNITY TAB
 * ============================================================================
 */
export const PostOpportunityTab: React.FC = () => {
  const [step, setStep] = useState<'FORM' | 'LOADING' | 'RESULTS'>('FORM');
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'PROJECT',
    skills: '',         // Required Skills
    preferredTech: '',  // Preferred Technologies
    domains: '',        // Domains Involved
    github: '',
    isPublic: true
  });
  const [results, setResults] = useState<TeammateMatch[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('LOADING');
    setError(null);
    try {
        // CALL REAL API
        // Filter github: if not OPEN_SOURCE, ignore the field value even if state has it
        const finalData = {
           ...formData,
           github: formData.type === 'OPEN_SOURCE' ? formData.github : ''
        };
        const matches = await createProject(finalData);
        setResults(matches);
        setStep('RESULTS');
    } catch (e: any) {
        console.error(e);
        setError(e.message || "Failed to post opportunity.");
        setStep('FORM'); 
    }
  };

  if (step === 'LOADING') {
      return (
          <div className="flex flex-col items-center justify-center h-[600px] text-center">
             <div className="relative mb-8">
                 <div className="w-24 h-24 rounded-full border-4 border-slate-100"></div>
                 <div className="absolute top-0 left-0 w-24 h-24 rounded-full border-4 border-converge-violet border-t-transparent animate-spin"></div>
                 <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-converge-violet animate-pulse" />
             </div>
             <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Publishing to Network</h2>
             <p className="text-slate-500 max-w-md">Saving project to database and scanning for teammates...</p>
          </div>
      );
  }

  if (step === 'RESULTS') {
      return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-display font-bold text-slate-900">Project Launched</h2>
                    <p className="text-emerald-600 font-medium flex items-center gap-2 mt-1">
                        <CheckCircle className="w-4 h-4" /> Successfully stored in Database
                    </p>
                </div>
                <button 
                  onClick={() => { setStep('FORM'); setFormData({...formData, title: '', description: ''}); }} 
                  className="text-sm font-medium text-slate-500 hover:text-slate-900"
                >
                    Post Another
                </button>
             </div>
             
             <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800 flex items-center">
                <Sparkles className="w-4 h-4 mr-2" />
                <span>Here are your recommended teammates based on our initial scan:</span>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((person, idx) => (
                    <div key={person.id} className="bg-white border border-gray-100 p-6 rounded-xl shadow-sm hover:shadow-md transition-all flex gap-4 items-start relative overflow-hidden">
                        {idx === 0 && <div className="absolute top-0 right-0 bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-1 rounded-bl-lg">TOP MATCH</div>}
                        
                        <div className="w-14 h-14 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-slate-500 font-bold text-lg border-2 border-white shadow-sm">
                            {person.name.substring(0,1)}
                        </div>
                        
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-900 text-lg">{person.name}</h3>
                            <div className="text-sm text-slate-500 mb-1">{person.regNo}</div>
                            <div className="text-xs font-mono text-slate-400 mb-3">
                                Year {person.year} • {person.department}
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-converge-blue to-converge-violet" style={{width: `${person.matchScore}%`}}></div>
                                </div>
                                <span className="text-sm font-bold text-converge-violet">{person.matchScore}% Match</span>
                            </div>
                        </div>

                        <button className="absolute bottom-4 right-4 p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-converge-blue transition-colors">
                            <ExternalLink className="w-4 h-4" />
                        </button>
                    </div>
                ))}
             </div>
          </div>
      );
  }

  return (
    <div className="max-w-3xl mx-auto">
       <div className="mb-8 border-b border-gray-200 pb-6">
          <h2 className="text-2xl font-display font-bold text-slate-900">Post Opportunity</h2>
          <p className="text-slate-500 mt-1">Share your idea. It will be listed in the My Projects feed.</p>
       </div>

       {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                {error}
            </div>
       )}

       <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
            <input 
               required
               type="text" 
               className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all"
               placeholder="e.g. AI-Powered Traffic System"
               value={formData.title}
               onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
                <select 
                    className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                >
                    <option value="PROJECT">Project</option>
                    <option value="RESEARCH">Research</option>
                    <option value="OPEN_SOURCE">Open Source</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Visibility</label>
                <select 
                    className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none"
                    value={formData.isPublic ? 'public' : 'private'}
                    onChange={e => setFormData({...formData, isPublic: e.target.value === 'public'})}
                >
                    <option value="public">Public (Visible to all)</option>
                    <option value="private">Private (Invite only)</option>
                </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Required Skills</label>
            <input 
               type="text" 
               required
               className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all"
               placeholder="Python, React, TensorFlow (Comma separated)"
               value={formData.skills}
               onChange={e => setFormData({...formData, skills: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Preferred Technologies</label>
                <input 
                   type="text" 
                   className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all"
                   placeholder="Docker, AWS, Redis..."
                   value={formData.preferredTech}
                   onChange={e => setFormData({...formData, preferredTech: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Domains Involved</label>
                <input 
                   type="text" 
                   className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all"
                   placeholder="FinTech, Healthcare, ML..."
                   value={formData.domains}
                   onChange={e => setFormData({...formData, domains: e.target.value})}
                />
            </div>
          </div>

          {formData.type === 'OPEN_SOURCE' && (
            <div className="animate-in fade-in slide-in-from-top-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">GitHub Repository</label>
                <div className="relative">
                    <Github className="absolute top-3.5 left-3 w-5 h-5 text-gray-400" />
                    <input 
                    type="url" 
                    required
                    className="w-full pl-10 p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all"
                    placeholder="https://github.com/username/repo"
                    value={formData.github}
                    onChange={e => setFormData({...formData, github: e.target.value})}
                    />
                </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
            <textarea 
               required
               rows={5}
               className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-converge-blue/20 outline-none transition-all resize-none"
               placeholder="Describe the problem you are solving..."
               value={formData.description}
               onChange={e => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          <div className="pt-4">
             <button type="submit" className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors flex justify-center items-center gap-2">
                <Send className="w-4 h-4" /> Launch & Find Team
             </button>
          </div>
       </form>
    </div>
  );
};

/**
 * ============================================================================
 * TAB 5: HALL OF FAME TAB (PLACEHOLDER)
 * ============================================================================
 */
export const HallOfFameTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[500px] text-center p-8 bg-gradient-to-b from-amber-50 to-white rounded-xl border border-amber-100">
       <div className="p-4 bg-amber-100 rounded-full mb-6">
          <Trophy className="w-12 h-12 text-amber-600" />
       </div>
       <h2 className="text-3xl font-display font-bold text-amber-900 mb-2">Hall of Fame</h2>
       <p className="text-amber-700/60 max-w-md">Recognizing top contributors and groundbreaking research from the campus network.</p>
       <div className="mt-8 px-4 py-2 bg-white rounded-full border border-amber-200 text-xs font-bold text-amber-600 uppercase tracking-widest">
          Under Construction
       </div>
    </div>
  );
};

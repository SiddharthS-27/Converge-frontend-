import React, { useState, useEffect } from 'react';
import { 
  ParsedProfile, 
  Opportunity, 
  TeammateRequest, 
  MLMatchResponse, 
  MLMatchCandidate,
  RatingSubmission
} from '../types';
import { 
  getExploreProjects, 
  getTeammateRequests, 
  acceptTeammateRequest, 
  submitTeammateRating, 
  createProject, 
  uploadUserResume, 
  fileToBase64,
  getTeammateMatches,
  addTeammate,
  completeProject,
  downloadMyResume
} from '../services/api.service';
import { 
  Loader2, AlertCircle, RefreshCw, FileText, 
  Briefcase, Calendar, User, Code, CheckCircle, 
  XCircle, Star, Send, Download, Upload, Plus,
  Users, Trophy, Zap, ChevronRight, Github, ExternalLink
} from 'lucide-react';

// --- PROFILE TAB ---
export const ProfileTab = ({ data, loading, error, onRetry }: { 
    data: ParsedProfile | null, 
    loading: boolean, 
    error: string | null, 
    onRetry: () => void 
}) => {
    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-slate-400" /></div>;
    if (error) return (
        <div className="p-6 bg-red-50 rounded-xl border border-red-100 text-red-600 flex flex-col items-center text-center">
            <AlertCircle className="h-8 w-8 mb-2" />
            <p className="font-semibold">{error}</p>
            <button onClick={onRetry} className="mt-4 px-4 py-2 bg-white border border-red-200 rounded-lg text-sm font-medium hover:bg-red-50">Retry</button>
        </div>
    );
    if (!data) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">{data.fullName || data.name}</h2>
                    <p className="text-slate-500">{data.email}</p>
                </div>
                <button onClick={downloadMyResume} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                    <Download className="w-4 h-4" /> Download Resume
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-converge-blue" /> Academic Info
                    </h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between border-b border-slate-200/50 pb-2">
                            <span className="text-slate-500">Institution</span>
                            <span className="font-medium">{data.institution || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200/50 pb-2">
                            <span className="text-slate-500">Department</span>
                            <span className="font-medium">{data.department || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-200/50 pb-2">
                            <span className="text-slate-500">Year</span>
                            <span className="font-medium">{data.year || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Availability</span>
                            <span className={`font-medium px-2 py-0.5 rounded-full text-xs ${data.availability === 'Available' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                                {data.availability || 'Unknown'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Code className="w-4 h-4 text-converge-violet" /> Skills & Stats
                    </h3>
                    {data.skills && (
                        <div className="mb-4">
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detected Skills</p>
                            <div className="flex flex-wrap gap-2">
                                {(Array.isArray(data.skills) ? data.skills : (data.skills || '').split(',')).map((skill: string, i: number) => (
                                    <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600">
                                        {skill.trim()}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* Placeholder for ratings if available */}
                    <div className="flex items-center justify-between text-sm bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-slate-500">Community Trust Score</span>
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                            <Star className="w-4 h-4 fill-amber-500" />
                            <span>{data.rating || 'New'}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- MY PROJECTS TAB ---
export const MyProjectsTab = ({ projects, loading, onRefresh, currentUser }: { projects: Opportunity[], loading: boolean, onRefresh: () => void, currentUser: any }) => {
    const [matchingProject, setMatchingProject] = useState<string | null>(null);
    const [matches, setMatches] = useState<MLMatchResponse | null>(null);
    const [loadingMatches, setLoadingMatches] = useState(false);
    
    const handleFindMatches = async (projectId: string) => {
        setMatchingProject(projectId);
        setLoadingMatches(true);
        try {
            const data = await getTeammateMatches(projectId);
            setMatches(data);
        } catch (error) {
            console.error(error);
            alert("Failed to find matches.");
        } finally {
            setLoadingMatches(false);
        }
    };

    const handleInvite = async (projectId: string, email: string) => {
        try {
            await addTeammate(projectId, email);
            alert(`Invitation sent to ${email}`);
        } catch (e) {
            alert("Failed to send invitation.");
        }
    };

    const handleComplete = async (projectId: string) => {
        if(!confirm("Mark project as complete? This will trigger peer ratings.")) return;
        try {
            await completeProject(projectId);
            onRefresh();
        } catch(e) {
            alert("Failed to complete project.");
        }
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-slate-400" /></div>;

    if (matchingProject && matches) {
        return (
            <div>
                <button onClick={() => { setMatchingProject(null); setMatches(null); }} className="mb-6 flex items-center text-sm text-slate-500 hover:text-slate-900">
                    <ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Back to Projects
                </button>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold">AI Recommendations</h2>
                    <p className="text-slate-500">Top candidates for "{matches.project_metadata.title}"</p>
                </div>
                <div className="space-y-4">
                    {matches.matches.map((match) => (
                        <div key={match.resume_id} className="p-4 border border-slate-200 rounded-xl bg-white flex flex-col md:flex-row md:items-center gap-4 justify-between">
                            <div>
                                <h4 className="font-bold text-lg">{match.profile.name}</h4>
                                <p className="text-sm text-slate-500">{match.profile.availability} • Class of {match.profile.year}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-md font-mono">
                                        Score: {match.final_score.toFixed(1)}
                                    </span>
                                    <span className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded-md font-mono">
                                        Skill Match: {match.layer1_capability.s_skills.toFixed(1)}
                                    </span>
                                </div>
                            </div>
                            <button 
                                onClick={() => match.profile.email && handleInvite(matches.project_id.toString(), match.profile.email)}
                                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
                            >
                                Invite Teammate
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (projects.length === 0) {
        return (
            <div className="text-center py-20">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No Projects Yet</h3>
                <p className="text-slate-500">Create a project to start collaborating.</p>
            </div>
        );
    }

    return (
        <div className="grid gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Your Projects</h2>
                <button onClick={onRefresh} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
                    <RefreshCw className="w-4 h-4" />
                </button>
            </div>
            {projects.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-lg font-bold text-slate-900">{p.title}</h3>
                                {p.status === 'COMPLETED' ? (
                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-bold">Completed</span>
                                ) : (
                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-bold">Active</span>
                                )}
                            </div>
                            <p className="text-sm text-slate-500 line-clamp-2">{p.description}</p>
                        </div>
                        {p.status !== 'COMPLETED' && (
                             <div className="flex gap-2">
                                <button 
                                    onClick={() => handleFindMatches(p.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-converge-violet/10 text-converge-violet text-sm font-medium rounded-lg hover:bg-converge-violet/20"
                                >
                                    {loadingMatches && matchingProject === p.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <Zap className="w-3 h-3" />} AI Match
                                </button>
                                <button 
                                    onClick={() => handleComplete(p.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 text-sm font-medium rounded-lg hover:bg-green-100"
                                >
                                    <CheckCircle className="w-3 h-3" /> Complete
                                </button>
                             </div>
                        )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-1">
                            <Users className="w-3 h-3" /> {p.teammates?.length || 0} Members
                        </div>
                        <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {p.date}
                        </div>
                        <div className="ml-auto flex gap-1">
                            {p.technologies.slice(0,3).map((t,i) => (
                                <span key={i} className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{t}</span>
                            ))}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- EXPLORE TAB ---
export const ExploreTab = () => {
    const [projects, setProjects] = useState<Opportunity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getExploreProjects().then(setProjects).catch(console.error).finally(() => setLoading(false));
    }, []);

    const handleContact = (email?: string) => {
        if (email) window.location.href = `mailto:${email}`;
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-slate-400" /></div>;

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold mb-6">Explore Opportunities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map((p) => (
                    <div key={p.id} className="flex flex-col border border-slate-200 rounded-xl bg-white hover:border-converge-blue/50 transition-colors p-6 h-full">
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded mb-2 inline-block ${p.type === 'RESEARCH' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {p.type}
                                </span>
                                {p.githubUrl && (
                                    <a href={p.githubUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-900">
                                        <Github className="w-4 h-4" />
                                    </a>
                                )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">{p.title}</h3>
                            <p className="text-sm text-slate-500 mb-4 line-clamp-3">{p.description}</p>
                            
                            <div className="flex flex-wrap gap-2 mb-4">
                                {p.technologies.slice(0, 4).map((t, i) => (
                                    <span key={i} className="px-2 py-1 bg-slate-50 text-slate-600 text-xs rounded border border-slate-100">
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                                    {p.postedBy.charAt(0)}
                                </div>
                                <span className="text-xs text-slate-500 truncate max-w-[100px]">{p.postedBy}</span>
                            </div>
                            <button 
                                onClick={() => handleContact(p.ownerEmail)}
                                className="text-sm font-medium text-converge-blue hover:underline flex items-center gap-1"
                            >
                                Contact <ExternalLink className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- TEAMMATE REQUESTS TAB ---
export const TeammateRequestsTab = ({ onProjectUpdate }: { onProjectUpdate: () => void }) => {
    const [requests, setRequests] = useState<TeammateRequest[]>([]);
    const [loading, setLoading] = useState(true);
    // Rating State
    const [ratingRequest, setRatingRequest] = useState<TeammateRequest | null>(null);
    const [scores, setScores] = useState({
        technical: 3, reliability: 3, communication: 3, initiative: 3, overall: 3
    });

    const fetchRequests = () => {
        setLoading(true);
        getTeammateRequests()
            .then(setRequests)
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleAccept = async (id: number) => {
        try {
            await acceptTeammateRequest(id);
            fetchRequests();
            onProjectUpdate();
        } catch (e) {
            console.error(e);
            alert("Failed to accept request.");
        }
    };

    const handleSubmitRating = async () => {
        if (!ratingRequest) return;
        const currentUserId = localStorage.getItem('userId');
        if (!currentUserId) return;

        const payload: RatingSubmission = {
            rater_id: parseInt(currentUserId),
            ratee_id: Number(ratingRequest.rateeId),
            project_id: Number(ratingRequest.projectId),
            category_scores: scores
        };

        try {
            await submitTeammateRating(payload);
            setRatingRequest(null);
            fetchRequests(); // Refresh to remove the request
            alert("Rating submitted successfully!");
        } catch (e) {
            console.error(e);
            alert("Failed to submit rating.");
        }
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-slate-400" /></div>;

    // Render Rating Modal
    if (ratingRequest) {
        return (
            <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 shadow-lg">
                <h2 className="text-2xl font-bold mb-2">Rate Teammate</h2>
                <p className="text-slate-500 mb-6">Please rate your experience working with <span className="font-semibold text-slate-900">{ratingRequest.rateeName || 'Teammate'}</span> on <span className="italic">{ratingRequest.projectTitle}</span>.</p>
                
                <div className="space-y-4 mb-8">
                    {Object.entries(scores).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between">
                            <label className="capitalize text-sm font-medium text-slate-700">{key}</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button 
                                        key={star} 
                                        onClick={() => setScores({...scores, [key as keyof typeof scores]: star})}
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${star <= val ? 'bg-amber-100 text-amber-500' : 'bg-slate-50 text-slate-300'}`}
                                    >
                                        <Star className={`w-4 h-4 ${star <= val ? 'fill-amber-500' : ''}`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex gap-4">
                    <button onClick={() => setRatingRequest(null)} className="flex-1 py-3 text-slate-500 hover:bg-slate-50 rounded-xl font-medium">Cancel</button>
                    <button onClick={handleSubmitRating} className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-medium shadow hover:bg-slate-800">Submit Rating</button>
                </div>
            </div>
        );
    }

    if (requests.length === 0) return <div className="text-center py-12 text-slate-500">No pending requests.</div>;

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">Inbox</h2>
            {requests.map((req) => (
                <div key={req.requestId} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div>
                        {req.type === 'RATING_REQUEST' ? (
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Star className="w-5 h-5" /></div>
                                <div>
                                    <p className="font-medium text-slate-900">Rating Required</p>
                                    <p className="text-sm text-slate-500">Rate {req.rateeName} for {req.projectTitle}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><User className="w-5 h-5" /></div>
                                <div>
                                    <p className="font-medium text-slate-900">Join Request</p>
                                    <p className="text-sm text-slate-500">{req.requesterEmail} wants to join {req.projectTitle}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        {req.type === 'RATING_REQUEST' ? (
                            <button onClick={() => setRatingRequest(req)} className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600">Rate Now</button>
                        ) : (
                            <div className="flex gap-2">
                                <button onClick={() => handleAccept(req.requestId)} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800">Accept</button>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- UPLOAD RESUME TAB ---
declare global {
  interface Window {
    pdfjsLib: any;
  }
}
export const UploadResumeTab = () => {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    
    useEffect(() => {
        if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
    }, []);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !window.pdfjsLib) return;
        setLoading(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                fullText += content.items.map((item: any) => item.str).join(' ') + '\n';
            }
            setText(fullText);
        } catch (err) {
            console.error(err);
            alert("Failed to parse PDF");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!text) return;
        setLoading(true);
        try {
            await uploadUserResume(text);
            alert("Resume updated!");
            setText('');
        } catch (err) {
            console.error(err);
            alert("Update failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-6">Update Profile Resume</h2>
            <div className="bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
                 <div className="mb-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Upload New PDF</label>
                    <input type="file" accept="application/pdf" onChange={handleFile} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"/>
                 </div>
                 {text && (
                     <div className="mb-6">
                         <label className="block text-sm font-medium text-slate-700 mb-2">Extracted Content Preview</label>
                         <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full h-48 p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono" />
                     </div>
                 )}
                 <button 
                    onClick={handleUpdate} 
                    disabled={!text || loading}
                    className="w-full py-3 bg-converge-blue text-white font-bold rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                     {loading ? 'Processing...' : 'Update Resume Data'}
                 </button>
            </div>
        </div>
    );
};

// --- POST OPPORTUNITY TAB ---
export const PostOpportunityTab = () => {
    const [form, setForm] = useState({ title: '', description: '', skills: '', type: 'PROJECT', isPublic: true, github: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createProject(form);
            alert("Project Created!");
            setForm({ title: '', description: '', skills: '', type: 'PROJECT', isPublic: true, github: '' });
        } catch (err) {
            console.error(err);
            alert("Failed to create project.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-6">Post New Opportunity</h2>
            <form onSubmit={handleSubmit} className="bg-white p-8 border border-slate-200 rounded-xl shadow-sm space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Project Title</label>
                    <input required type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" placeholder="e.g. AI Research Initiative" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea required rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" placeholder="Describe the goals and requirements..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full p-3 border border-slate-200 rounded-lg bg-white">
                            <option value="PROJECT">Project</option>
                            <option value="RESEARCH">Research</option>
                            <option value="OPEN_SOURCE">Open Source</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Github URL (Optional)</label>
                        <input type="url" value={form.github} onChange={e => setForm({...form, github: e.target.value})} className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" placeholder="https://github.com/..." />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Required Skills (Comma separated)</label>
                    <input type="text" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" placeholder="Python, React, TensorFlow" />
                </div>
                <div className="flex items-center gap-2">
                    <input type="checkbox" id="public" checked={form.isPublic} onChange={e => setForm({...form, isPublic: e.target.checked})} className="w-4 h-4 text-blue-600 rounded" />
                    <label htmlFor="public" className="text-sm text-slate-700">Make this project public to the global explore feed</label>
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:opacity-70 transition-colors">
                    {loading ? 'Creating...' : 'Launch Project'}
                </button>
            </form>
        </div>
    );
};

// --- HALL OF FAME TAB ---
export const HallOfFameTab = () => {
    return (
        <div className="text-center py-20">
            <div className="bg-amber-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-amber-500" />
            </div>
            <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">Hall of Fame</h2>
            <p className="text-slate-500 max-w-md mx-auto">Top contributors and highest rated collaborators will be featured here.</p>
            <div className="mt-8 inline-block px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-500 uppercase tracking-widest">
                Coming Soon
            </div>
        </div>
    );
};

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
    LayoutDashboard, Coins, ShoppingBag, BarChart2, CheckCircle2, 
    Plus, Sword, Brain, Zap, Target, TrendingUp, Trophy, Dices, Ghost, 
    Trash2, Calendar, Percent, Activity, Settings, LogOut, User, AlertTriangle, Hash, ArrowRight
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    signInWithCustomToken, 
    signInAnonymously, 
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    deleteUser
} from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, updateDoc, addDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';

// --- FIREBASE CONFIGURATION ---
// We use the environment variable provided by the platform here.
// When deploying to Vercel/Netlify, you will replace this line with your actual config object.
const firebaseConfig = JSON.parse(__firebase_config || '{"apiKey":"demo"}');

// Initialize Firebase
// Ensure we don't crash if config is empty during initial load
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Sanitize appId to ensure it is a valid single segment for Firestore paths
// This replaces slashes and other non-safe characters with underscores
const rawAppId = typeof __app_id !== 'undefined' ? __app_id : 'level-up-daily';
const appId = rawAppId.replace(/[^a-zA-Z0-9_-]/g, '_');

// --- STYLES ---
const styles = `
    ::-webkit-scrollbar { width: 8px; }
    ::-webkit-scrollbar-track { background: #1e293b; }
    ::-webkit-scrollbar-thumb { background: #475569; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #64748b; }
    
    .app-background {
        background-color: #0f172a;
        background-image: 
            radial-gradient(circle at 10% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 90% 80%, rgba(147, 51, 234, 0.15) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0) 0%, rgba(15, 23, 42, 0.8) 100%);
        background-attachment: fixed;
    }

    .glass-panel {
        background: rgba(30, 41, 59, 0.35);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
    }

    .neon-text { text-shadow: 0 0 10px rgba(56, 189, 248, 0.5); }
    .animate-fade-in { animation: fadeIn 0.5s ease-in-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
`;

// --- HELPER COMPONENTS ---

const StatBar = ({ label, value, color, icon }) => (
    <div className="w-full">
        <div className="flex justify-between items-end mb-1">
            <span className="text-xs font-bold text-gray-400 flex items-center gap-1">{icon} {label}</span>
            <span className="text-xs font-mono text-white">{value}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1.5">
            <div className={`${color} h-1.5 rounded-full`} style={{ width: `${Math.min(value, 100)}%` }}></div>
        </div>
    </div>
);

const GameCard = ({ title, desc, icon, onClick }) => (
    <div onClick={onClick} className="glass-panel p-6 rounded-xl cursor-pointer hover:border-blue-500 transition-colors group text-center">
        <div className="bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            {icon}
        </div>
        <h3 className="font-bold text-xl mb-2">{title}</h3>
        <p className="text-gray-400 text-sm mb-6">{desc}</p>
        <button className="px-6 py-2 rounded-full bg-blue-600 text-white text-sm font-bold group-hover:bg-blue-500">Play Now</button>
    </div>
);

const Dice = ({ value, rolling }) => (
    <div className={`w-20 h-20 bg-white rounded-xl flex items-center justify-center text-4xl font-bold text-black shadow-lg ${rolling ? 'animate-bounce' : ''}`}>
        {value}
    </div>
);

const SummaryCard = ({ title, value, sub, color, icon }) => (
    <div className="glass-panel p-4 rounded-lg border-l-4 border-l-gray-600 hover:border-l-blue-500 transition-colors">
        <div className="text-gray-400 text-xs uppercase font-bold mb-1 flex items-center gap-2">
            {icon || <Calendar size={12} />} {title}
        </div>
        <div className={`text-2xl font-bold ${color}`}>{value}</div>
        <div className="text-gray-500 text-xs">{sub}</div>
    </div>
);

// --- MAIN PAGE COMPONENTS ---

const AuthScreen = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            setError(err.message.replace('Firebase: ', ''));
        } finally {
            setLoading(false);
        }
    };

    const handleGuest = async () => {
        setLoading(true);
        try {
            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                await signInWithCustomToken(auth, __initial_auth_token);
            } else {
                await signInAnonymously(auth);
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass-panel p-8 rounded-xl w-full max-w-md relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"></div>
                 <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold italic tracking-tighter mb-2 flex items-center justify-center gap-3">
                        <Sword className="text-blue-400" size={32} />
                        <span className="neon-text">LEVEL UP</span>
                    </h1>
                    <p className="text-gray-400">Enter the system, Hunter.</p>
                 </div>
                 {error && (
                     <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded text-sm mb-4 flex items-center gap-2">
                         <AlertTriangle size={16}/> {error}
                     </div>
                 )}
                 <form onSubmit={handleAuth} className="space-y-4">
                     <div>
                         <label className="text-xs font-bold text-gray-400 uppercase">Email</label>
                         <input type="email" required className="w-full bg-gray-800 border border-gray-700 rounded p-3 mt-1 focus:border-blue-500 outline-none text-white" value={email} onChange={e => setEmail(e.target.value)} />
                     </div>
                     <div>
                         <label className="text-xs font-bold text-gray-400 uppercase">Password</label>
                         <input type="password" required className="w-full bg-gray-800 border border-gray-700 rounded p-3 mt-1 focus:border-blue-500 outline-none text-white" value={password} onChange={e => setPassword(e.target.value)} />
                     </div>
                     <button type="submit" disabled={loading} className="w-full py-3 rounded font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg shadow-blue-500/20">
                         {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
                     </button>
                 </form>
                 <div className="mt-4 text-center">
                     <button onClick={() => setIsLogin(!isLogin)} className="text-sm text-gray-400 hover:text-white underline">
                         {isLogin ? "Need an account? Sign Up" : "Already have an account? Login"}
                     </button>
                 </div>
                 <div className="mt-6 pt-6 border-t border-gray-700">
                     <button onClick={handleGuest} className="w-full py-2 rounded border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 transition-colors text-sm font-bold">
                         Continue as Guest
                     </button>
                 </div>
            </div>
        </div>
    );
};

const SettingsPage = ({ user, userData, updateUserData }) => {
    const [newName, setNewName] = useState(userData.name || '');
    const [loading, setLoading] = useState(false);

    const handleUpdateName = async () => {
        if (!newName.trim()) return;
        setLoading(true);
        await updateUserData({ name: newName });
        setLoading(false);
        window.alert('Username updated successfully!');
    };

    const handleDeleteAccount = async () => {
        const confirm = window.confirm("Are you sure? This will delete all your data permanently. This action cannot be undone.");
        if (!confirm) return;
        setLoading(true);
        try {
            const questsRef = collection(db, 'artifacts', appId, 'users', user.uid, 'quests');
            const snapshot = await getDocs(questsRef);
            const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);
            await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile'));
            await deleteUser(user);
        } catch (error) {
            console.error(error);
            if (error.code === 'auth/requires-recent-login') {
                window.alert("For security, please logout and login again before deleting your account.");
            } else {
                window.alert("Error deleting account: " + error.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Settings className="text-gray-400"/> System Settings</h1>
            <div className="glass-panel p-6 rounded-xl">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><User size={20}/> User Profile</h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-400 uppercase">Hunter Name</label>
                        <div className="flex gap-2 mt-1">
                            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="flex-1 bg-gray-800 border border-gray-700 rounded p-2 text-white outline-none focus:border-blue-500" />
                            <button onClick={handleUpdateName} disabled={loading} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold">Update</button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-red-500/20">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-red-400"><AlertTriangle size={20}/> Danger Zone</h2>
                <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-gray-800/50 rounded-lg">
                        <div>
                            <div className="font-bold">Log Out</div>
                            <div className="text-xs text-gray-500">Sign out of this device</div>
                        </div>
                        <button onClick={() => signOut(auth)} className="px-4 py-2 border border-gray-600 hover:bg-gray-700 rounded text-sm font-bold flex items-center gap-2">
                            <LogOut size={14}/> Logout
                        </button>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-red-900/10 border border-red-900/30 rounded-lg">
                        <div>
                            <div className="font-bold text-red-400">Delete Account</div>
                            <div className="text-xs text-red-300/60">Permanently remove all data</div>
                        </div>
                        <button onClick={handleDeleteAccount} disabled={loading} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded text-sm font-bold flex items-center gap-2">
                            <Trash2 size={14}/> Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Dashboard = ({ user, userData, updateUserData, quests, addQuest, toggleQuest, deleteQuest }) => {
    const [newQuest, setNewQuest] = useState({ name: '', desc: '', difficulty: 'Medium', category: 'Work' });
    const handleAdd = () => {
        if (!newQuest.name) return;
        addQuest(newQuest);
        setNewQuest({ name: '', desc: '', difficulty: 'Medium', category: 'Work' });
    };
    const difficultyColors = { Easy: 'text-green-400', Medium: 'text-yellow-400', Hard: 'text-red-400' };
    const difficultyXP = { Easy: 10, Medium: 20, Hard: 50 };
    const productivityData = [
        { name: 'Mon', xp: 40 }, { name: 'Tue', xp: 120 }, { name: 'Wed', xp: 250 },
        { name: 'Thu', xp: 180 }, { name: 'Fri', xp: userData.xp || 0 }, { name: 'Sat', xp: 0 }, { name: 'Sun', xp: 0 }
    ];
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
            <div className="lg:col-span-12 glass-panel rounded-xl p-8 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500"></div>
                <h1 className="text-4xl font-bold italic tracking-tighter mb-2 flex items-center gap-3">
                    <Sword className="text-blue-400" size={32} />
                    <span className="neon-text">LEVEL UP</span> DAILY
                </h1>
                <p className="text-gray-400">Welcome back, <span className="font-bold text-white">{userData.name || 'Hunter'}</span> <span className="text-green-400 font-mono">[{userData.rank}]</span></p>
                <p className="text-sm text-gray-500 mt-1">Complete quests. Earn rewards. Evolve your character.</p>
            </div>
            <div className="lg:col-span-4 space-y-6">
                <div className="glass-panel rounded-xl p-6">
                    <h2 className="text-purple-400 font-bold mb-4 flex items-center gap-2"><Trophy size={18}/> Hunter Profile</h2>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-green-900 flex items-center justify-center border-2 border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.5)]">
                            <div className="text-center">
                                <div className="text-xs font-bold text-white">RANK</div>
                                <div className="text-xl font-black text-white">{userData.rank.charAt(0)}</div>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold">{userData.name}</h3>
                            <p className="text-gray-400 text-sm">Rising Hunter</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>LVL {userData.level}</span>
                            <span>{userData.xp} / {userData.nextLevelXp} XP</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-2 mb-6">
                            <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${(userData.xp / userData.nextLevelXp) * 100}%` }}></div>
                        </div>
                        <StatBar label="STRENGTH" value={userData.stats.strength} color="bg-red-500" icon={<Sword size={14}/>} />
                        <StatBar label="INTELLIGENCE" value={userData.stats.intelligence} color="bg-blue-500" icon={<Brain size={14}/>} />
                        <StatBar label="STAMINA" value={userData.stats.stamina} color="bg-green-500" icon={<Zap size={14}/>} />
                        <StatBar label="FOCUS" value={userData.stats.focus} color="bg-purple-500" icon={<Target size={14}/>} />
                        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-700">
                            <div className="text-center">
                                <div className="text-2xl font-bold">{userData.level}</div>
                                <div className="text-xs text-gray-500">Level</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-yellow-400">{userData.coins}</div>
                                <div className="text-xs text-gray-500">Coins</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-400">{userData.totalXp}</div>
                                <div className="text-xs text-gray-500">Total XP</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="glass-panel rounded-xl p-6">
                    <h2 className="text-blue-400 font-bold mb-4 flex items-center gap-2"><Plus size={18}/> Create New Quest</h2>
                    <div className="space-y-3">
                        <input type="text" placeholder="Quest Name" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none" value={newQuest.name} onChange={(e) => setNewQuest({...newQuest, name: e.target.value})} />
                        <textarea placeholder="Description (optional)" className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm focus:border-blue-500 outline-none h-20 resize-none" value={newQuest.desc} onChange={(e) => setNewQuest({...newQuest, desc: e.target.value})} />
                        <div className="grid grid-cols-2 gap-2">
                            <select className="bg-gray-800 border border-gray-700 rounded p-2 text-sm outline-none" value={newQuest.difficulty} onChange={(e) => setNewQuest({...newQuest, difficulty: e.target.value})}>
                                <option value="Easy">Easy (+10 XP)</option>
                                <option value="Medium">Medium (+20 XP)</option>
                                <option value="Hard">Hard (+50 XP)</option>
                            </select>
                            <select className="bg-gray-800 border border-gray-700 rounded p-2 text-sm outline-none" value={newQuest.category} onChange={(e) => setNewQuest({...newQuest, category: e.target.value})}>
                                <option value="Work">Work</option>
                                <option value="Health">Health</option>
                                <option value="Personal">Personal</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <button onClick={handleAdd} className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white font-bold py-2 px-4 rounded shadow-lg transform transition active:scale-95">+ Accept Quest</button>
                    </div>
                </div>
            </div>
            <div className="lg:col-span-8 space-y-6">
                <div className="glass-panel rounded-xl p-6 min-h-[400px]">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold flex items-center gap-2"><CheckCircle2 className="text-green-400"/> Daily Quest Log</h2>
                        <span className="text-sm text-gray-400">{quests.filter(q => q.completed).length}/{quests.length} Complete</span>
                    </div>
                    <div className="space-y-3">
                        <div className="bg-gray-800/50 p-3 rounded border border-yellow-500/30 flex items-center gap-3">
                            <div className="text-yellow-500"><Target size={20}/></div>
                            <div className="flex-1">
                                <div className="text-sm font-bold text-yellow-100">Daily Goal: Complete 3 Quests</div>
                                <div className="text-xs text-gray-400">Reward: 50 XP + 10 Coins</div>
                            </div>
                        </div>
                        <h3 className="text-xs font-bold text-gray-500 uppercase mt-4 mb-2">Active Quests</h3>
                        {quests.filter(q => !q.completed).length === 0 && <p className="text-gray-500 text-center py-4">No active quests.</p>}
                        {quests.filter(q => !q.completed).map(quest => (
                            <div key={quest.id} className="bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-lg p-4 flex justify-between items-center group transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`w-2 h-12 rounded-full ${quest.difficulty === 'Hard' ? 'bg-red-500' : quest.difficulty === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                                    <div>
                                        <div className="font-bold text-white">{quest.name}</div>
                                        <div className="text-xs text-gray-400 flex gap-2">
                                            <span className={`px-2 py-0.5 rounded bg-gray-900 ${difficultyColors[quest.difficulty]}`}>{quest.difficulty}</span>
                                            <span className="bg-gray-700 px-2 py-0.5 rounded">{quest.category}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => toggleQuest(quest)} className="px-4 py-2 bg-gray-700 hover:bg-green-600 hover:text-white rounded text-xs font-bold transition-colors">Complete</button>
                                    <button onClick={() => deleteQuest(quest.id)} className="p-2 text-gray-500 hover:text-red-400 hover:bg-gray-700/50 rounded transition-colors" title="Delete Quest"><Trash2 size={16}/></button>
                                </div>
                            </div>
                        ))}
                        <h3 className="text-xs font-bold text-gray-500 uppercase mt-6 mb-2">Completed</h3>
                        {quests.filter(q => q.completed).map(quest => (
                            <div key={quest.id} className="bg-gray-800/40 border border-gray-800 rounded-lg p-3 flex justify-between items-center opacity-70 group">
                                <div className="flex items-center gap-3">
                                    <CheckCircle2 size={16} className="text-green-500"/>
                                    <span className="line-through text-gray-400">{quest.name}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-green-400 text-xs font-mono">+{difficultyXP[quest.difficulty]} XP</div>
                                    <button onClick={() => deleteQuest(quest.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Delete Record"><Trash2 size={14}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="glass-panel rounded-xl p-6">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><TrendingUp size={18}/> Productivity Timeline</h2>
                    <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={productivityData}>
                                <defs>
                                    <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                                <YAxis stroke="#9ca3af" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} itemStyle={{ color: '#60a5fa' }} />
                                <Line type="monotone" dataKey="xp" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill:'#3b82f6'}} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Casino = ({ userData, updateUserData }) => {
    const [game, setGame] = useState(null);
    const [bet, setBet] = useState(10);
    const [result, setResult] = useState(null);
    const [rolling, setRolling] = useState(false);
    const [selectedNumber, setSelectedNumber] = useState(null);

    const handleBetChange = (e) => {
        const val = parseInt(e.target.value);
        if (!isNaN(val) && val >= 0) setBet(val);
    };

    const validateBet = () => {
        if (userData.coins < bet) { window.alert("Not enough coins!"); return false; }
        if (bet <= 0) { window.alert("Bet must be greater than 0"); return false; }
        return true;
    }

    const playGame7Up = (prediction) => {
        if (!validateBet()) return;
        setRolling(true); setResult(null);
        updateUserData({ coins: userData.coins - bet });
        setTimeout(() => {
            const die1 = Math.floor(Math.random() * 6) + 1;
            const die2 = Math.floor(Math.random() * 6) + 1;
            const sum = die1 + die2;
            let outcome = '';
            if (sum < 7) outcome = 'Down'; else if (sum > 7) outcome = 'Up'; else outcome = '7';
            const win = outcome === prediction;
            let winnings = 0;
            if (win) {
                winnings = prediction === '7' ? bet * 5 : bet * 2;
                updateUserData({ coins: userData.coins - bet + winnings });
            }
            setResult({ die1, die2, sum, win, winnings, type: '7up' });
            setRolling(false);
        }, 1000);
    };

    const playGameNumberMatch = () => {
        if (!selectedNumber) { window.alert("Please select a number first!"); return; }
        if (!validateBet()) return;
        setRolling(true); setResult(null);
        updateUserData({ coins: userData.coins - bet });
        setTimeout(() => {
            const computerNumber = Math.floor(Math.random() * 10) + 1;
            const win = selectedNumber === computerNumber;
            let winnings = 0;
            if (win) {
                winnings = bet * 5;
                updateUserData({ coins: userData.coins - bet + winnings });
            }
            setResult({ computerNumber, win, winnings, type: 'match' });
            setRolling(false);
        }, 1000);
    };

    const playGameRangeGuess = (rangeType) => {
        if (!validateBet()) return;
        setRolling(true); setResult(null);
        updateUserData({ coins: userData.coins - bet });
        setTimeout(() => {
            const num = Math.floor(Math.random() * 100) + 1;
            let win = false;
            let multiplier = 2;
            if (rangeType === 'low' && num >= 1 && num <= 50) win = true;
            else if (rangeType === 'high' && num >= 51 && num <= 100) win = true;
            else if (rangeType === 'q1' && num >= 1 && num <= 25) { win = true; multiplier = 4; }
            else if (rangeType === 'q2' && num >= 26 && num <= 50) { win = true; multiplier = 4; }
            else if (rangeType === 'q3' && num >= 51 && num <= 75) { win = true; multiplier = 4; }
            else if (rangeType === 'q4' && num >= 76 && num <= 100) { win = true; multiplier = 4; }
            let winnings = 0;
            if (win) {
                winnings = bet * multiplier;
                updateUserData({ coins: userData.coins - bet + winnings });
            }
            setResult({ num, win, winnings, type: 'range' });
            setRolling(false);
        }, 1000);
    };

    const BetControls = () => (
        <div className="mb-6 bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <label className="text-sm text-gray-400 block mb-2 font-bold">SET BET AMOUNT</label>
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Coins size={14} className="text-yellow-500"/></div>
                    <input type="number" value={bet} onChange={handleBetChange} className="pl-8 pr-4 py-2 bg-gray-800 border border-gray-600 rounded text-white text-center font-mono w-48 focus:border-yellow-500 outline-none transition-colors" />
                </div>
                <div className="flex justify-center gap-2">
                    {[10, 50, 100, Math.floor(userData.coins)].map((amt, idx) => (
                        <button key={idx} onClick={() => setBet(amt)} className={`px-3 py-1 text-xs rounded border transition-all ${bet === amt ? 'bg-yellow-500 text-black border-yellow-500 font-bold' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}>
                            {amt === Math.floor(userData.coins) ? 'ALL IN' : amt}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-yellow-500 mb-2 neon-text">SHADOW CASINO</h1>
                <p className="text-gray-400">Risk your coins for greater rewards.</p>
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/50 rounded-full text-yellow-400 font-bold">
                    <Coins size={18}/> {userData.coins} Shadow Coins
                </div>
            </div>
            {!game && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <GameCard title="7 Up Down" desc="Guess if dice total is above 7, below 7, or exactly 7." icon={<Dices size={32} className="text-purple-400"/>} onClick={() => setGame('7up')} />
                    <GameCard title="Number Match" desc="Match your number with the computer." icon={<Hash size={32} className="text-blue-400"/>} onClick={() => setGame('match')} />
                    <GameCard title="Range Guess" desc="Divide and conquer - guess where the number lies." icon={<Target size={32} className="text-green-400"/>} onClick={() => setGame('range')} />
                </div>
            )}
            {game === '7up' && (
                <div className="glass-panel p-8 rounded-xl max-w-2xl mx-auto text-center relative">
                    <button onClick={() => {setGame(null); setResult(null);}} className="absolute top-4 left-4 text-gray-400 hover:text-white text-sm flex items-center gap-1"><ArrowRight className="rotate-180" size={14}/> Back</button>
                    <h2 className="text-2xl font-bold mb-8">7 Up Down</h2>
                    <div className="flex justify-center gap-8 mb-8">
                        <Dice value={result?.type === '7up' ? result.die1 : '?'} rolling={rolling} />
                        <Dice value={result?.type === '7up' ? result.die2 : '?'} rolling={rolling} />
                    </div>
                    {result?.type === '7up' && (
                        <div className={`mb-6 text-xl font-bold ${result.win ? 'text-green-400' : 'text-red-400'}`}>
                            {result.win ? `YOU WON +${result.winnings} COINS!` : 'YOU LOST!'}
                        </div>
                    )}
                    <BetControls />
                    <div className="grid grid-cols-3 gap-4">
                        <button disabled={rolling} onClick={() => playGame7Up('Up')} className="p-4 bg-gray-800 border border-green-500/50 rounded-lg hover:bg-gray-700 transition"><div className="text-green-400 font-bold text-lg">UP (8-12)</div><div className="text-xs text-gray-500">2x Payout</div></button>
                        <button disabled={rolling} onClick={() => playGame7Up('7')} className="p-4 bg-gray-800 border border-yellow-500/50 rounded-lg hover:bg-gray-700 transition"><div className="text-yellow-400 font-bold text-lg">SAME (7)</div><div className="text-xs text-gray-500">5x Payout</div></button>
                        <button disabled={rolling} onClick={() => playGame7Up('Down')} className="p-4 bg-gray-800 border border-red-500/50 rounded-lg hover:bg-gray-700 transition"><div className="text-red-400 font-bold text-lg">DOWN (2-6)</div><div className="text-xs text-gray-500">2x Payout</div></button>
                    </div>
                </div>
            )}
            {game === 'match' && (
                <div className="glass-panel p-8 rounded-xl max-w-2xl mx-auto text-center relative">
                    <button onClick={() => {setGame(null); setResult(null);}} className="absolute top-4 left-4 text-gray-400 hover:text-white text-sm flex items-center gap-1"><ArrowRight className="rotate-180" size={14}/> Back</button>
                    <h2 className="text-2xl font-bold mb-4">Number Match</h2>
                    <p className="text-gray-400 mb-8">Pick a number between 1 and 10. Win 5x if you match!</p>
                    <div className="flex justify-center gap-8 mb-8">
                        <div className={`w-24 h-24 bg-gray-800 rounded-xl flex items-center justify-center text-5xl font-bold border-2 ${result?.win ? 'border-green-500 text-green-400' : 'border-gray-600 text-white'} ${rolling ? 'animate-bounce' : ''}`}>
                            {rolling ? '?' : (result?.type === 'match' ? result.computerNumber : '?')}
                        </div>
                    </div>
                    {result?.type === 'match' && (
                        <div className={`mb-6 text-xl font-bold ${result.win ? 'text-green-400' : 'text-red-400'}`}>
                            {result.win ? `MATCHED! +${result.winnings} COINS!` : `NO MATCH! IT WAS ${result.computerNumber}`}
                        </div>
                    )}
                    <div className="grid grid-cols-5 gap-2 mb-8 max-w-md mx-auto">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                            <button key={num} onClick={() => setSelectedNumber(num)} className={`p-3 rounded font-bold transition-all ${selectedNumber === num ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-500/50' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                                {num}
                            </button>
                        ))}
                    </div>
                    <BetControls />
                    <button disabled={rolling || !selectedNumber} onClick={playGameNumberMatch} className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-bold text-xl hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed">
                        {rolling ? 'ROLLING...' : 'TEST YOUR LUCK'}
                    </button>
                </div>
            )}
            {game === 'range' && (
                <div className="glass-panel p-8 rounded-xl max-w-2xl mx-auto text-center relative">
                    <button onClick={() => {setGame(null); setResult(null);}} className="absolute top-4 left-4 text-gray-400 hover:text-white text-sm flex items-center gap-1"><ArrowRight className="rotate-180" size={14}/> Back</button>
                    <h2 className="text-2xl font-bold mb-4">Range Guess</h2>
                    <p className="text-gray-400 mb-8">Where will the number (1-100) land?</p>
                    <div className="flex justify-center gap-8 mb-8">
                        <div className={`w-32 h-32 bg-gray-800 rounded-full flex items-center justify-center text-5xl font-bold border-4 ${result?.win ? 'border-green-500 text-green-400' : 'border-gray-600 text-white'} ${rolling ? 'animate-pulse' : ''}`}>
                            {rolling ? '...' : (result?.type === 'range' ? result.num : '?')}
                        </div>
                    </div>
                    {result?.type === 'range' && (
                        <div className={`mb-6 text-xl font-bold ${result.win ? 'text-green-400' : 'text-red-400'}`}>
                            {result.win ? `CORRECT! +${result.winnings} COINS!` : `WRONG! NUMBER WAS ${result.num}`}
                        </div>
                    )}
                    <BetControls />
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <button disabled={rolling} onClick={() => playGameRangeGuess('low')} className="p-4 bg-gray-800 border border-blue-500/30 hover:border-blue-500 rounded-lg hover:bg-gray-750 transition group">
                                <div className="text-blue-400 font-bold text-lg group-hover:scale-110 transition-transform">1 - 50</div><div className="text-xs text-gray-500">Low Range (2x)</div>
                            </button>
                            <button disabled={rolling} onClick={() => playGameRangeGuess('high')} className="p-4 bg-gray-800 border border-red-500/30 hover:border-red-500 rounded-lg hover:bg-gray-750 transition group">
                                <div className="text-red-400 font-bold text-lg group-hover:scale-110 transition-transform">51 - 100</div><div className="text-xs text-gray-500">High Range (2x)</div>
                            </button>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            <button disabled={rolling} onClick={() => playGameRangeGuess('q1')} className="p-2 bg-gray-800 border border-gray-700 hover:border-yellow-500 rounded hover:bg-gray-750 transition"><div className="text-yellow-400 font-bold">1-25</div><div className="text-[10px] text-gray-500">4x</div></button>
                            <button disabled={rolling} onClick={() => playGameRangeGuess('q2')} className="p-2 bg-gray-800 border border-gray-700 hover:border-yellow-500 rounded hover:bg-gray-750 transition"><div className="text-yellow-400 font-bold">26-50</div><div className="text-[10px] text-gray-500">4x</div></button>
                            <button disabled={rolling} onClick={() => playGameRangeGuess('q3')} className="p-2 bg-gray-800 border border-gray-700 hover:border-yellow-500 rounded hover:bg-gray-750 transition"><div className="text-yellow-400 font-bold">51-75</div><div className="text-[10px] text-gray-500">4x</div></button>
                            <button disabled={rolling} onClick={() => playGameRangeGuess('q4')} className="p-2 bg-gray-800 border border-gray-700 hover:border-yellow-500 rounded hover:bg-gray-750 transition"><div className="text-yellow-400 font-bold">76-100</div><div className="text-[10px] text-gray-500">4x</div></button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const Shop = ({ userData, updateUserData, inventory, buyItem }) => {
    const items = [
        { id: 'skin_shadow', name: 'Shadow Cloak Skin', desc: 'A dark cloak that emanates shadows', price: 100, type: 'Skin', icon: <Ghost/> },
        { id: 'wep_light', name: 'Sword of Light', desc: 'Upgrade your weapon visuals', price: 150, type: 'Weapon', icon: <Sword/> },
        { id: 'aura_crimson', name: 'Aura: Crimson Flame', desc: 'Change your aura color to crimson', price: 200, type: 'Aura', icon: <Zap/> },
        { id: 'aura_void', name: 'Aura: Void Purple', desc: 'Change your aura color to purple', price: 200, type: 'Aura', icon: <Zap/> },
        { id: 'title_breaker', name: 'Title: Dungeon Breaker', desc: 'Show off your achievements', price: 300, type: 'Title', icon: <Trophy/> },
        { id: 'boost_xp', name: 'XP Boost (24h)', desc: '+50% XP for 24 hours', price: 250, type: 'Boost', icon: <TrendingUp/> },
    ];
    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div><h1 className="text-3xl font-bold text-blue-400 mb-1">HUNTER SHOP</h1><p className="text-gray-400">Spend your hard-earned Shadow Coins.</p></div>
                <div className="px-4 py-2 bg-yellow-900/30 border border-yellow-600 rounded-lg text-yellow-400 font-bold flex items-center gap-2"><Coins/> {userData.coins}</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(item => {
                    const owned = inventory.includes(item.id);
                    return (
                        <div key={item.id} className="glass-panel p-5 rounded-xl border border-gray-700 hover:border-gray-500 transition relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-gray-800 rounded-lg text-blue-400 group-hover:text-white group-hover:bg-blue-600 transition-colors">{item.icon}</div>
                                <div className="text-xs font-bold px-2 py-1 bg-gray-800 rounded text-gray-400">{item.type}</div>
                            </div>
                            <h3 className="font-bold text-lg">{item.name}</h3>
                            <p className="text-sm text-gray-400 mb-6 h-10">{item.desc}</p>
                            <button disabled={owned || userData.coins < item.price} onClick={() => buyItem(item)} className={`w-full py-2 rounded font-bold flex items-center justify-center gap-2 ${owned ? 'bg-green-900/50 text-green-400 cursor-default' : userData.coins >= item.price ? 'bg-yellow-600 hover:bg-yellow-500 text-white' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}>
                                {owned ? (<> <CheckCircle2 size={16}/> Owned </>) : (<> <Coins size={16}/> {item.price} </>)}
                            </button>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

const Stats = ({ userData, quests }) => {
    const difficultyData = [ { name: 'Easy', count: 15, fill: '#4ade80' }, { name: 'Medium', count: 8, fill: '#facc15' }, { name: 'Hard', count: 3, fill: '#f87171' } ];
    const completedQuests = quests ? quests.filter(q => q.completed).length : 0;
    const totalQuests = quests ? quests.length : 0;
    const completionRate = totalQuests > 0 ? Math.round((completedQuests / totalQuests) * 100) : 0;
    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
                <h1 className="text-3xl font-bold mb-6 flex items-center gap-2"><Activity className="text-green-400"/> Hunter Analytics</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryCard title="Total XP" value={userData.totalXp} sub="Lifetime Earned" color="text-blue-400" icon={<Zap size={12}/>}/>
                    <SummaryCard title="Current Wealth" value={userData.coins} sub="Shadow Coins Available" color="text-yellow-400" icon={<Coins size={12}/>}/>
                    <SummaryCard title="Quests Completed" value={completedQuests} sub={`Out of ${totalQuests} total`} color="text-green-400" icon={<CheckCircle2 size={12}/>}/>
                    <SummaryCard title="Success Rate" value={`${completionRate}%`} sub="Completion Efficiency" color="text-purple-400" icon={<Percent size={12}/>}/>
                </div>
                <h3 className="text-sm font-bold text-gray-400 uppercase mb-3 border-t border-gray-700 pt-4">Time-based Projections</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <SummaryCard title="Daily Average" value="~350 XP" sub="5.2 Quests / Day" color="text-blue-400" />
                    <SummaryCard title="Monthly Total" value="10,450 XP" sub={`${userData.totalXp} Total All-Time`} color="text-purple-400" />
                    <SummaryCard title="Yearly Projection" value="125k XP" sub="Top 15% of Hunters" color="text-green-400" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-panel p-6 rounded-xl">
                        <h2 className="font-bold mb-4 flex items-center gap-2"><BarChart2 className="text-purple-400"/> Difficulty Distribution</h2>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={difficultyData} margin={{top: 5, right: 30, left: 20, bottom: 5}}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151"/>
                                    <XAxis type="number" stroke="#9ca3af"/>
                                    <YAxis dataKey="name" type="category" stroke="#fff" width={80}/>
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#1f2937', border: 'none' }}/>
                                    <Bar dataKey="count" barSize={20} radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="glass-panel p-6 rounded-xl flex flex-col justify-center">
                        <h2 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="text-blue-400"/> Rank Progress</h2>
                        <div className="flex justify-between mb-2 text-sm mt-4"><span className="font-bold text-white">{userData.xp} XP</span><span className="text-gray-400">{userData.nextLevelXp} XP to {userData.level + 1}</span></div>
                        <div className="w-full bg-gray-800 h-6 rounded-full overflow-hidden border border-gray-700 relative"><div className="h-full bg-gradient-to-r from-blue-600 via-purple-500 to-blue-600 animate-pulse" style={{ width: `${(userData.xp / userData.nextLevelXp) * 100}%` }}></div><div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white shadow-black drop-shadow-md">{Math.round((userData.xp / userData.nextLevelXp) * 100)}%</div></div>
                        <p className="text-center text-xs text-gray-500 mt-6 bg-gray-800/50 p-3 rounded-lg border border-gray-700">"The only true defeat is to stop leveling up." <br/><span className="text-blue-400 font-bold">- System Admin</span></p>
                    </div>
                </div>
        </div>
    );
};

export default function App() {
    const [user, setUser] = useState(null);
    const [view, setView] = useState('dashboard');
    const [loadingAuth, setLoadingAuth] = useState(true);
    
    // App State
    const [userData, setUserData] = useState({
        name: 'Hunter',
        rank: 'E-Rank',
        level: 1,
        xp: 0,
        nextLevelXp: 100,
        totalXp: 0,
        coins: 0,
        stats: { strength: 10, intelligence: 10, stamina: 10, focus: 10 },
        inventory: []
    });

    const [quests, setQuests] = useState([]);

    // Auth & Persistence
    useEffect(() => {
        const initAuth = async () => {
            try {
                if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                    await signInWithCustomToken(auth, __initial_auth_token);
                }
            } catch (err) {
                console.error("Auth error:", err);
            } finally {
                setLoadingAuth(false);
            }
        };
        initAuth();
        
        const unsubscribe = onAuthStateChanged(auth, (u) => {
            setUser(u);
            if (!u) {
                setLoadingAuth(false);
                setUserData({
                    name: 'Hunter',
                    rank: 'E-Rank',
                    level: 1,
                    xp: 0,
                    nextLevelXp: 100,
                    totalXp: 0,
                    coins: 0,
                    stats: { strength: 10, intelligence: 10, stamina: 10, focus: 10 },
                    inventory: []
                });
                setQuests([]);
            }
        });
        return () => unsubscribe();
    }, []);

    // Data Sync
    useEffect(() => {
        if (!user) return;

        const unsubUser = onSnapshot(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile'), (docSnap) => {
            if (docSnap.exists()) setUserData(docSnap.data());
            else setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile'), userData);
        }, (error) => console.error("User sync error:", error));
            
        const unsubQuests = onSnapshot(collection(db, 'artifacts', appId, 'users', user.uid, 'quests'), (snap) => {
            const qList = [];
            snap.forEach(d => qList.push({id: d.id, ...d.data()}));
            setQuests(qList);
        }, (error) => console.error("Quest sync error:", error));
            
        return () => { unsubUser(); unsubQuests(); };
    }, [user]);

    // Helpers
    const updateUserData = async (newData) => {
        const updated = { ...userData, ...newData };
        setUserData(updated);
        if (user) await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile'), newData);
    };

    const addQuest = async (quest) => {
        const newQ = { ...quest, completed: false, createdAt: Date.now() };
        if (user) await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'quests'), newQ);
    };

    const deleteQuest = async (questId) => {
        if (user) await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'quests', String(questId)));
    };

    const toggleQuest = async (quest) => {
        if (quest.completed) return;
        const xpGain = quest.difficulty === 'Easy' ? 10 : quest.difficulty === 'Medium' ? 20 : 50;
        const coinGain = quest.difficulty === 'Easy' ? 2 : quest.difficulty === 'Medium' ? 5 : 10;
        const newXp = userData.xp + xpGain;
        const levelUp = newXp >= userData.nextLevelXp;
        
        const newData = {
            xp: levelUp ? newXp - userData.nextLevelXp : newXp,
            level: levelUp ? userData.level + 1 : userData.level,
            nextLevelXp: levelUp ? Math.floor(userData.nextLevelXp * 1.2) : userData.nextLevelXp,
            totalXp: userData.totalXp + xpGain,
            coins: userData.coins + coinGain
        };
        updateUserData(newData);
        if (user) await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'quests', String(quest.id)), { completed: true });
    };

    const buyItem = (item) => {
        if (userData.coins >= item.price) {
            const newInv = [...(userData.inventory || []), item.id];
            updateUserData({ coins: userData.coins - item.price, inventory: newInv });
        }
    };

    if (loadingAuth) return <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-blue-500">Connecting to System...</div>;

    if (!user) {
        return (
            <>
                <style>{styles}</style>
                <div className="min-h-screen app-background text-white font-sans selection:bg-blue-500 selection:text-white">
                     <AuthScreen />
                </div>
            </>
        );
    }

    return (
        <div className="min-h-screen app-background text-white font-sans selection:bg-blue-500 selection:text-white pb-20 md:pb-0">
            <style>{styles}</style>
            <nav className="sticky top-0 z-50 glass-panel border-b border-gray-800 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter cursor-pointer" onClick={() => setView('dashboard')}>
                    <Sword className="text-blue-500" /> LEVEL UP DAILY
                </div>
                <div className="hidden md:flex gap-6 text-sm font-bold text-gray-400">
                    <button onClick={() => setView('dashboard')} className={`hover:text-white transition flex items-center gap-2 ${view === 'dashboard' ? 'text-white' : ''}`}><LayoutDashboard size={16}/> Dashboard</button>
                    <button onClick={() => setView('casino')} className={`hover:text-white transition flex items-center gap-2 ${view === 'casino' ? 'text-yellow-400' : ''}`}><Coins size={16}/> Casino</button>
                    <button onClick={() => setView('shop')} className={`hover:text-white transition flex items-center gap-2 ${view === 'shop' ? 'text-blue-400' : ''}`}><ShoppingBag size={16}/> Shop</button>
                    <button onClick={() => setView('stats')} className={`hover:text-white transition flex items-center gap-2 ${view === 'stats' ? 'text-green-400' : ''}`}><BarChart2 size={16}/> Stats</button>
                    <button onClick={() => setView('settings')} className={`hover:text-white transition flex items-center gap-2 ${view === 'settings' ? 'text-gray-200' : ''}`}><Settings size={16}/> Settings</button>
                </div>
            </nav>
            <main className="container mx-auto mt-4 animate-fade-in">
                {view === 'dashboard' && <Dashboard user={user} userData={userData} updateUserData={updateUserData} quests={quests} addQuest={addQuest} toggleQuest={toggleQuest} deleteQuest={deleteQuest} />}
                {view === 'casino' && <Casino userData={userData} updateUserData={updateUserData} />}
                {view === 'shop' && <Shop userData={userData} updateUserData={updateUserData} inventory={userData.inventory || []} buyItem={buyItem} />}
                {view === 'stats' && <Stats userData={userData} quests={quests} />}
                {view === 'settings' && <SettingsPage user={user} userData={userData} updateUserData={updateUserData} />}
            </main>
            <div className="md:hidden fixed bottom-0 w-full glass-panel border-t border-gray-800 flex justify-around p-4 z-50">
                    <button onClick={() => setView('dashboard')} className={`${view === 'dashboard' ? 'text-blue-500' : 'text-gray-500'}`}><LayoutDashboard/></button>
                    <button onClick={() => setView('casino')} className={`${view === 'casino' ? 'text-yellow-500' : 'text-gray-500'}`}><Coins/></button>
                    <button onClick={() => setView('shop')} className={`${view === 'shop' ? 'text-purple-500' : 'text-gray-500'}`}><ShoppingBag/></button>
                    <button onClick={() => setView('stats')} className={`${view === 'stats' ? 'text-green-500' : 'text-gray-500'}`}><BarChart2/></button>
                    <button onClick={() => setView('settings')} className={`${view === 'settings' ? 'text-gray-200' : 'text-gray-500'}`}><Settings/></button>
            </div>
        </div>
    );
}
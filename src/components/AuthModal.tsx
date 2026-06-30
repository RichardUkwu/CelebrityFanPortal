import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Mail, Key, User, UserPlus, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { UserAccount, SubscriptionStatus } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserAccount) => void;
  defaultTab?: 'login' | 'signup';
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, defaultTab = 'login' }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(defaultTab);
  
  // Login form states
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup form states
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupAlias, setSignupAlias] = useState('');

  // Status controls
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [successStep, setSuccessStep] = useState(false);
  const [createdUser, setCreatedUser] = useState<UserAccount | null>(null);

  // Read accounts list from localStorage
  const getStoredAccounts = (): UserAccount[] => {
    const data = localStorage.getItem('aria_vance_accounts');
    return data ? JSON.parse(data) : [];
  };

  // Safe Account persistent update
  const saveStoredAccounts = (accounts: UserAccount[]) => {
    localStorage.setItem('aria_vance_accounts', JSON.stringify(accounts));
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      // Clean states
      setLoginIdentifier('');
      setLoginPassword('');
      setSignupUsername('');
      setSignupEmail('');
      setSignupPassword('');
      setSignupAlias('');
      setErrors({});
      setLoading(false);
      setStatusMessage('');
      setSuccessStep(false);
      setCreatedUser(null);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const validateLogin = () => {
    const newErrors: Record<string, string> = {};
    if (!loginIdentifier.trim()) {
      newErrors.loginIdentifier = 'Identifier (Email or Username) is required';
    }
    if (!loginPassword) {
      newErrors.loginPassword = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoading(true);
    setStatusMessage('Querying credential registers...');

    // Simulate secure network audit lag
    await new Promise(resolve => setTimeout(resolve, 800));

    const accounts = getStoredAccounts();
    const targetId = loginIdentifier.trim().toLowerCase();

    const matchedUser = accounts.find(
      acc => acc.username.toLowerCase() === targetId || acc.email.toLowerCase() === targetId
    );

    if (!matchedUser) {
      setErrors({ loginIdentifier: 'No registered node matches this ID' });
      setLoading(false);
      setStatusMessage('');
      return;
    }

    if (matchedUser.passwordHash !== loginPassword) {
      setErrors({ loginPassword: 'Secure password handshake failed' });
      setLoading(false);
      setStatusMessage('');
      return;
    }

    // Success response
    setStatusMessage('Identity verified. Synchronizing node cache...');
    await new Promise(resolve => setTimeout(resolve, 600));

    setLoading(false);
    onAuthSuccess(matchedUser);
    onClose();
  };

  const validateSignup = () => {
    const newErrors: Record<string, string> = {};
    
    const cleanUser = signupUsername.trim();
    if (!cleanUser) {
      newErrors.signupUsername = 'Unique username is required';
    } else if (cleanUser.length < 3) {
      newErrors.signupUsername = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_-]+$/.test(cleanUser)) {
      newErrors.signupUsername = 'Letters, digits, underscores, and dashes only';
    }

    const cleanEmail = signupEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail) {
      newErrors.signupEmail = 'Valid contact email is required';
    } else if (!emailRegex.test(cleanEmail)) {
      newErrors.signupEmail = 'Email formatting error detected';
    }

    if (!signupPassword) {
      newErrors.signupPassword = 'Passphrase is required';
    } else if (signupPassword.length < 5) {
      newErrors.signupPassword = 'Passphrase must be at least 5 indices';
    }

    const accounts = getStoredAccounts();
    if (accounts.some(acc => acc.username.toLowerCase() === cleanUser.toLowerCase())) {
      newErrors.signupUsername = 'Username already occupied in central register';
    }
    if (accounts.some(acc => acc.email.toLowerCase() === cleanEmail.toLowerCase())) {
      newErrors.signupEmail = 'Email is already attached to an active node';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignup()) return;

    setLoading(true);
    setStatusMessage('Initiating security envelope...');
    await new Promise(resolve => setTimeout(resolve, 700));

    const accounts = getStoredAccounts();
    const cleanUser = signupUsername.trim();
    const cleanEmail = signupEmail.trim();
    const finalAlias = signupAlias.trim() || cleanUser;

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      username: cleanUser,
      email: cleanEmail,
      passwordHash: signupPassword,
      alias: finalAlias,
      membership: null // Default guest access tier
    };

    // Save registration
    const updated = [...accounts, newUser];
    saveStoredAccounts(updated);

    setStatusMessage('Encoding credentials into secure storage...');
    await new Promise(resolve => setTimeout(resolve, 600));

    setCreatedUser(newUser);
    setLoading(false);
    setSuccessStep(true);
  };

  const handleSuccessAcknowledge = () => {
    if (createdUser) {
      onAuthSuccess(createdUser);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div 
        id="auth-modal-backdrop" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-md overflow-hidden rounded-none border-2 border-white bg-black shadow-[8px_8px_0px_rgba(255,255,255,1)]"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-white/20 bg-zinc-950 px-6 py-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-500" />
              <span className="font-display font-black uppercase text-xs tracking-[0.15em] text-white">
                {successStep ? 'System Log Sequence' : 'Portal Access Authenticator'}
              </span>
            </div>
            {!loading && (
              <button 
                id="close-auth-modal"
                onClick={onClose} 
                className="rounded-none p-1 text-zinc-400 hover:bg-zinc-900 hover:text-white transition border border-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="p-6">
            {!successStep ? (
              <div className="space-y-6">
                {/* Tabs Selector */}
                <div className="grid grid-cols-2 border-b border-white/10 pb-1">
                  <button
                    onClick={() => { if (!loading) { setActiveTab('login'); setErrors({}); } }}
                    className={`pb-3 text-2xs font-mono uppercase tracking-[0.2em] font-black text-center transition duration-200 border-b-2 ${
                      activeTab === 'login' 
                        ? 'border-white text-white' 
                        : 'border-transparent text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    1. LOG IN
                  </button>
                  <button
                    onClick={() => { if (!loading) { setActiveTab('signup'); setErrors({}); } }}
                    className={`pb-3 text-2xs font-mono uppercase tracking-[0.2em] font-black text-center transition duration-200 border-b-2 ${
                      activeTab === 'signup' 
                        ? 'border-white text-white' 
                        : 'border-transparent text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    2. SIGN UP
                  </button>
                </div>

                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 font-mono">
                    <div className="h-10 w-10 rounded-none border-2 border-t-amber-500 border-white/10 animate-spin" />
                    <p className="text-3xs text-amber-500 uppercase tracking-widest animate-pulse font-black">
                      {statusMessage}
                    </p>
                    <p className="text-[10px] text-zinc-500 uppercase">Handshaking securely with system nodes...</p>
                  </div>
                ) : activeTab === 'login' ? (
                  /* LOGIN FORM */
                  <form onSubmit={handleLoginSubmit} className="space-y-4 font-mono">
                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Email or Username</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="e.g. user_fan_88"
                          value={loginIdentifier}
                          onChange={e => {
                            setLoginIdentifier(e.target.value);
                            if (errors.loginIdentifier) setErrors(prev => ({ ...prev, loginIdentifier: '' }));
                          }}
                          className={`w-full py-2.5 px-3.5 pl-10 bg-black border ${errors.loginIdentifier ? 'border-rose-500' : 'border-white/15'} rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                          id="login-id-input"
                        />
                        <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      {errors.loginIdentifier && (
                        <p className="text-3xs text-rose-500 font-bold mt-1 uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 inline" /> {errors.loginIdentifier}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Portal Passphrase</label>
                      <div className="relative">
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={loginPassword}
                          onChange={e => {
                            setLoginPassword(e.target.value);
                            if (errors.loginPassword) setErrors(prev => ({ ...prev, loginPassword: '' }));
                          }}
                          className={`w-full py-2.5 px-3.5 pl-10 bg-black border ${errors.loginPassword ? 'border-rose-500' : 'border-white/15'} rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                          id="login-password-input"
                        />
                        <Key className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      {errors.loginPassword && (
                        <p className="text-3xs text-rose-500 font-bold mt-1 uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 inline" /> {errors.loginPassword}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-4 bg-white hover:bg-amber-500 hover:text-black text-black font-mono font-black py-3.5 rounded-none text-3xs tracking-widest uppercase cursor-pointer border border-white transition flex items-center justify-center gap-2"
                      id="login-submit-button"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      Verify and Begin Session
                    </button>
                  </form>
                ) : (
                  /* SIGNUP FORM */
                  <form onSubmit={handleSignupSubmit} className="space-y-4 font-mono">
                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Unique Account ID (Username)</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="e.g. spectral_echo"
                          value={signupUsername}
                          onChange={e => {
                            setSignupUsername(e.target.value.replace(/\s+/g, ''));
                            if (errors.signupUsername) setErrors(prev => ({ ...prev, signupUsername: '' }));
                          }}
                          className={`w-full py-2.5 px-3.5 pl-10 bg-black border ${errors.signupUsername ? 'border-rose-500' : 'border-white/15'} rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                          id="signup-username-input"
                          maxLength={16}
                        />
                        <User className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      {errors.signupUsername ? (
                        <p className="text-3xs text-rose-500 font-bold mt-1 uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 inline" /> {errors.signupUsername}
                        </p>
                      ) : (
                        <p className="text-[9px] text-zinc-550 uppercase mt-1">NO SPACES. NUMBERS & LETTERS ONLY.</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Contact Email</label>
                      <div className="relative">
                        <input
                          type="email"
                          placeholder="you@domain.com"
                          value={signupEmail}
                          onChange={e => {
                            setSignupEmail(e.target.value);
                            if (errors.signupEmail) setErrors(prev => ({ ...prev, signupEmail: '' }));
                          }}
                          className={`w-full py-2.5 px-3.5 pl-10 bg-black border ${errors.signupEmail ? 'border-rose-500' : 'border-white/15'} rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                          id="signup-email-input"
                        />
                        <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      {errors.signupEmail && (
                        <p className="text-3xs text-rose-500 font-bold mt-1 uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 inline" /> {errors.signupEmail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Network Passphrase</label>
                      <div className="relative">
                        <input
                          type="password"
                          placeholder="At least 5 indices"
                          value={signupPassword}
                          onChange={e => {
                            setSignupPassword(e.target.value);
                            if (errors.signupPassword) setErrors(prev => ({ ...prev, signupPassword: '' }));
                          }}
                          className={`w-full py-2.5 px-3.5 pl-10 bg-black border ${errors.signupPassword ? 'border-rose-500' : 'border-white/15'} rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition`}
                          id="signup-password-input"
                        />
                        <Key className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      {errors.signupPassword && (
                        <p className="text-3xs text-rose-500 font-bold mt-1 uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 inline" /> {errors.signupPassword}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-3xs text-zinc-400 uppercase tracking-widest mb-1.5 font-bold">Public Alias / Signature Name (Optional)</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="e.g. Aura_Resonator"
                          value={signupAlias}
                          onChange={e => setSignupAlias(e.target.value)}
                          className="w-full py-2.5 px-3.5 pl-10 bg-black border border-white/15 rounded-none text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition"
                          id="signup-alias-input"
                          maxLength={16}
                        />
                        <User className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-zinc-600" />
                      </div>
                      <p className="text-[9px] text-zinc-550 uppercase mt-1">Defaults to Username if omitted.</p>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-4 bg-white hover:bg-amber-500 hover:text-black text-black font-mono font-black py-3.5 rounded-none text-3xs tracking-widest uppercase cursor-pointer border border-white transition flex items-center justify-center gap-2"
                      id="signup-submit-button"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Register Secure Acc
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* SUCCESS SCREEN */
              <div className="space-y-6 text-center py-4 font-mono">
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-12 w-12 rounded-none bg-amber-500/10 flex items-center justify-center border border-amber-500">
                    <CheckCircle2 className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-xs font-mono font-black text-white uppercase tracking-widest mt-2">Registration Complete</h3>
                  <p className="text-[11px] text-zinc-400 max-w-xs uppercase tracking-wide leading-relaxed">
                    YOUR ACCOUNT NODE ({createdUser?.username}) HAS BEEN SAFELY COMMITTED TO THE ENVELOPE.
                  </p>
                </div>

                <div className="rounded-none bg-zinc-950 border border-white/10 p-4 text-left text-3xs text-zinc-300 space-y-2.5">
                  <div className="flex justify-between border-b border-white/10 pb-1.5 mb-1.5">
                    <span className="font-bold text-white uppercase">Credentials Log</span>
                    <span className="text-amber-500">SECURE REGISTRY</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">USERNAME</span>
                    <span className="text-white font-bold">{createdUser?.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">EMAIL ADDRESS</span>
                    <span className="text-white truncate max-w-[180px]">{createdUser?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">ALIAS ATTACHED</span>
                    <span className="text-amber-500 font-bold">{createdUser?.alias}</span>
                  </div>
                </div>

                <button
                  onClick={handleSuccessAcknowledge}
                  className="w-full bg-white hover:bg-amber-500 text-black font-mono font-black py-3 rounded-none text-xs tracking-widest uppercase transition cursor-pointer"
                  id="signup-success-done-btn"
                >
                  Proceed to Portal Session
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

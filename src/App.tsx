import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageSquare, 
  Sparkles, 
  Crown, 
  ChevronRight, 
  User, 
  Clock, 
  Compass, 
  ArrowUpRight, 
  Send,
  Lock,
  Music,
  Maximize2,
  Bookmark,
  Share2,
  Calendar,
  CheckCircle,
  Hash,
  AlertTriangle,
  X,
  Volume2,
  Info
} from 'lucide-react';

import { Comment, GalleryItem, NewsItem, SubscriptionTier, SubscriptionStatus, AppNotification, UserAccount } from './types';
import { INITIAL_GALLERY, INITIAL_NEWS, INITIAL_NOTIFICATIONS, SUBSCRIPTION_TIERS } from './data';
import CheckoutModal from './components/CheckoutModal';
import AudioPlayerSection from './components/AudioPlayerSection';
import NotificationCenter from './components/NotificationCenter';
import AuthModal from './components/AuthModal';
import TelegramSupportChat from './components/TelegramSupportChat';

export default function App() {
  // Global React Persistent States
  const [gallery, setGallery] = useState<GalleryItem[]>(() => {
    const local = localStorage.getItem('aria_vance_gallery');
    return local ? JSON.parse(local) : INITIAL_GALLERY;
  });

  const [news, setNews] = useState<NewsItem[]>(() => {
    const local = localStorage.getItem('aria_vance_news');
    return local ? JSON.parse(local) : INITIAL_NEWS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const local = localStorage.getItem('aria_vance_notifications');
    return local ? JSON.parse(local) : INITIAL_NOTIFICATIONS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const local = localStorage.getItem('aria_vance_current_user');
    return local ? JSON.parse(local) : null;
  });

  const [membership, setMembership] = useState<SubscriptionStatus | null>(() => {
    const activeUser = localStorage.getItem('aria_vance_current_user');
    if (activeUser) {
      try {
        const parsed = JSON.parse(activeUser);
        if (parsed && parsed.membership) return parsed.membership;
      } catch (e) {}
    }
    const local = localStorage.getItem('aria_vance_membership');
    return local ? JSON.parse(local) : null;
  });

  const [activeTab, setActiveTab] = useState<'all' | 'Concert' | 'Studio' | 'Editorial' | 'Tour' | 'Behind-the-scenes'>('all');
  const [userAlias, setUserAlias] = useState(() => {
    const activeUser = localStorage.getItem('aria_vance_current_user');
    if (activeUser) {
      try {
        const parsed = JSON.parse(activeUser);
        if (parsed && parsed.alias) return parsed.alias;
      } catch (e) {}
    }
    return localStorage.getItem('aria_vance_user_alias') || 'Guest_Fan_42';
  });
  const [editingAlias, setEditingAlias] = useState(false);
  const [aliasInput, setAliasInput] = useState(userAlias);

  // Authentication Dialog States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'signup'>('login');

  // Modal Open/Close States
  const [checkoutTier, setCheckoutTier] = useState<SubscriptionTier | null>(null);
  const [activeLightbox, setActiveLightbox] = useState<GalleryItem | null>(null);
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);
  const [aboutTab, setAboutTab] = useState<'legacy' | 'roles' | 'timeline'>('legacy');

  // In-app Alert/Push Toast Feed
  const [toasts, setToasts] = useState<AppNotification[]>([]);

  // Sub-forms inside modals (like text fields)
  const [galleryCommentText, setGalleryCommentText] = useState('');
  const [newsCommentText, setNewsCommentText] = useState('');

  // Save states to local storage
  useEffect(() => {
    localStorage.setItem('aria_vance_gallery', JSON.stringify(gallery));
  }, [gallery]);

  useEffect(() => {
    localStorage.setItem('aria_vance_news', JSON.stringify(news));
  }, [news]);

  useEffect(() => {
    localStorage.setItem('aria_vance_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (membership) {
      localStorage.setItem('aria_vance_membership', JSON.stringify(membership));
    } else {
      localStorage.removeItem('aria_vance_membership');
    }
  }, [membership]);

  useEffect(() => {
    localStorage.setItem('aria_vance_user_alias', userAlias);
  }, [userAlias]);

  // Handle Log In and Sign Up sessions
  const handleAuthSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setUserAlias(user.alias);
    setMembership(user.membership || null);
    localStorage.setItem('aria_vance_current_user', JSON.stringify(user));

    const authAlert: AppNotification = {
      id: `notif-auth-${Date.now()}`,
      title: 'Identity Session Activated',
      message: `Authenticated as "${user.username}". Access permissions synchronised.`,
      timestamp: 'Just now',
      read: false,
      category: 'alert'
    };
    setNotifications(prev => [authAlert, ...prev]);
    triggerToast(authAlert);
  };

  const handleLogout = () => {
    localStorage.removeItem('aria_vance_current_user');
    setCurrentUser(null);
    setUserAlias('Guest_Fan_42');
    setMembership(null);

    const logoutAlert: AppNotification = {
      id: `notif-logout-${Date.now()}`,
      title: 'Session Terminated',
      message: 'Logged out successfully. Switched back to guest mode access.',
      timestamp: 'Just now',
      read: false,
      category: 'alert'
    };
    setNotifications(prev => [logoutAlert, ...prev]);
    triggerToast(logoutAlert);
  };

  // Handle active VIP subscription settling
  const handlePaymentSuccess = (invoice: SubscriptionStatus) => {
    setMembership(invoice);
    setCheckoutTier(null);

    // Synchronize to logged-in user if present
    if (currentUser) {
      const updatedUser = { ...currentUser, membership: invoice };
      setCurrentUser(updatedUser);
      localStorage.setItem('aria_vance_current_user', JSON.stringify(updatedUser));
      
      // Update in stored accounts list
      try {
        const stored = localStorage.getItem('aria_vance_accounts');
        const accounts: UserAccount[] = stored ? JSON.parse(stored) : [];
        const index = accounts.findIndex(acc => acc.id === currentUser.id);
        if (index !== -1) {
          accounts[index].membership = invoice;
          localStorage.setItem('aria_vance_accounts', JSON.stringify(accounts));
        }
      } catch (e) {
        console.error('Error synchronising membership to user collection:', e);
      }
    }

    // Create a greeting VIP notification in list
    const vipAlert: AppNotification = {
      id: `notif-vip-${Date.now()}`,
      title: 'Subscription Successfully Activated!',
      message: `You are now a registered member of the inner circle. Access code sequence: ${invoice.invoiceNumber}.`,
      timestamp: 'Just now',
      read: false,
      category: 'release'
    };

    setNotifications(prev => [vipAlert, ...prev]);
    triggerToast(vipAlert);
  };

  // Trigger Local Toasts (in-app slide ups)
  const triggerToast = (notif: AppNotification) => {
    // Generate notification sound chime if supported and active
    if (typeof window !== 'undefined') {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 chord
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5 chord
        
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      } catch (e) {
        // Audio blocking or sandbox limit fallback
      }
    }

    setNotifications(prev => {
      // Avoid inserting duplicates for periodic cron
      if (prev.some(x => x.title === notif.title)) return prev;
      return [notif, ...prev];
    });

    setToasts(prev => [...prev, notif]);

    // Automatically fade out toast after 6 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== notif.id));
    }, 6000);
  };

  // Interactive UI Likers
  const handleGalleryLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setGallery(prev => prev.map(item => {
      if (item.id === id) {
        const liked = !item.hasLiked;
        return {
          ...item,
          hasLiked: liked,
          likes: liked ? item.likes + 1 : item.likes - 1
        };
      }
      return item;
    }));
  };

  const handleNewsLike = (id: string) => {
    setNews(prev => prev.map(item => {
      if (item.id === id) {
        const liked = !item.hasLiked;
        return {
          ...item,
          hasLiked: liked,
          likes: liked ? item.likes + 1 : item.likes - 1
        };
      }
      return item;
    }));
  };

  // Gallery Comment Submission
  const handleAddGalleryComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryCommentText.trim() || !activeLightbox) return;

    const newComment: Comment = {
      id: `gc-${Date.now()}`,
      author: userAlias,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${userAlias}`,
      text: galleryCommentText,
      timestamp: 'Just now',
      isVip: membership?.active || false
    };

    setGallery(prev => prev.map(item => {
      if (item.id === activeLightbox.id) {
        return {
          ...item,
          comments: [newComment, ...item.comments]
        };
      }
      return item;
    }));

    // Local snapshot reflect
    setActiveLightbox(prev => {
      if (!prev) return null;
      return {
        ...prev,
        comments: [newComment, ...prev.comments]
      };
    });

    setGalleryCommentText('');
  };

  // News Comment Submission
  const handleAddNewsComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsCommentText.trim() || !activeNews) return;

    const newComment: Comment = {
      id: `nc-${Date.now()}`,
      author: userAlias,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${userAlias}`,
      text: newsCommentText,
      timestamp: 'Just now',
      isVip: membership?.active || false
    };

    setNews(prev => prev.map(item => {
      if (item.id === activeNews.id) {
        return {
          ...item,
          comments: [newComment, ...item.comments]
        };
      }
      return item;
    }));

    // Local snapshot reflect
    setActiveNews(prev => {
      if (!prev) return null;
      return {
        ...prev,
        comments: [newComment, ...prev.comments]
      };
    });

    setNewsCommentText('');
  };

  // Notifications central cleared callbacks
  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleMarkOneNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleSaveAlias = (e: React.FormEvent) => {
    e.preventDefault();
    if (aliasInput.trim()) {
      const finalAlias = aliasInput.trim();
      setUserAlias(finalAlias);
      setEditingAlias(false);

      if (currentUser) {
        const updatedUser = { ...currentUser, alias: finalAlias };
        setCurrentUser(updatedUser);
        localStorage.setItem('aria_vance_current_user', JSON.stringify(updatedUser));

        try {
          const stored = localStorage.getItem('aria_vance_accounts');
          const accounts: UserAccount[] = stored ? JSON.parse(stored) : [];
          const index = accounts.findIndex(acc => acc.id === currentUser.id);
          if (index !== -1) {
            accounts[index].alias = finalAlias;
            localStorage.setItem('aria_vance_accounts', JSON.stringify(accounts));
          }
        } catch (e) {
          console.error('Error synchronising alias to stored accounts:', e);
        }
      }
    }
  };

  // Filter dynamic gallery categories
  const filteredGallery = activeTab === 'all' 
    ? gallery 
    : gallery.filter(item => item.category === activeTab);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      
      {/* 1. Global Navigation Bar Header */}
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Name */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-none bg-white flex items-center justify-center font-display font-black text-lg tracking-tighter text-black">
              PP
            </div>
            <div className="text-left leading-none">
              <h1 className="font-display font-black tracking-wider text-xs text-white uppercase">Pedro Pascal</h1>
              <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-widest">Premium Portal</span>
            </div>
          </div>

          {/* Center navigation shortcuts */}
          <nav className="hidden md:flex items-center gap-8 text-3xs font-mono uppercase tracking-[0.2em] text-zinc-400">
            <a href="#gallery-viewport" className="hover:text-white hover:underline transition">Gallery</a>
            <a href="#about-pascal-viewport" className="hover:text-white hover:underline transition">About</a>
            <a href="#audio-viewport" className="hover:text-white hover:underline transition">VIP Audio</a>
            <a href="#fan-club-viewport" className="hover:text-white hover:underline transition">Fan Circle</a>
          </nav>

          {/* Right menu utility items */}
          <div className="flex items-center gap-4">
            
            {/* Alias Configuration badge */}
            <div className="hidden sm:flex items-center gap-2 py-1 px-2.5 bg-zinc-950 rounded-none border border-white/20">
              <div className="h-5 w-5 rounded-none bg-zinc-900 flex items-center justify-center">
                <User className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              
              {editingAlias ? (
                <form onSubmit={handleSaveAlias} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={aliasInput}
                    onChange={e => setAliasInput(e.target.value)}
                    className="bg-black border border-white/30 rounded-none px-1 text-4xs font-mono text-zinc-300 focus:outline-none focus:ring-1 focus:ring-amber-500 w-24"
                    maxLength={16}
                    autoFocus
                  />
                  <button type="submit" className="text-4xs text-amber-500 font-bold hover:text-white uppercase font-mono">Save</button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="text-4xs text-zinc-300 max-w-20 truncate">{userAlias}</span>
                  <button
                    onClick={() => {
                      setAliasInput(userAlias);
                      setEditingAlias(true);
                    }}
                    className="text-[9px] text-zinc-500 hover:text-amber-500 hover:underline transition uppercase font-bold font-mono"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>

            {/* Authenticated Actions */}
            {currentUser ? (
              <button
                onClick={handleLogout}
                className="text-3xs font-mono uppercase bg-black border border-rose-500/20 hover:border-rose-500 text-rose-400 hover:bg-rose-950/20 py-1.5 px-2.5 rounded-none transition cursor-pointer"
                id="header-logout-btn"
              >
                Log Out
              </button>
            ) : (
              <div className="flex items-center gap-1.5 font-mono">
                <button
                  onClick={() => {
                    setAuthDefaultTab('login');
                    setIsAuthOpen(true);
                  }}
                  className="text-3xs uppercase text-zinc-400 hover:text-white hover:underline transition cursor-pointer py-1 px-1"
                  id="header-login-btn"
                >
                  Log In
                </button>
                <span className="text-zinc-700 text-3xs select-none">|</span>
                <button
                  onClick={() => {
                    setAuthDefaultTab('signup');
                    setIsAuthOpen(true);
                  }}
                  className="text-3xs uppercase bg-white text-black font-black hover:bg-amber-500 hover:text-black py-1 px-2 rounded-none transition cursor-pointer border border-white"
                  id="header-signup-btn"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Subscribed Tier Indicator pill */}
            {membership?.active ? (
              <div className="flex items-center gap-1.5 py-1 px-2.5 bg-amber-500 text-black border border-amber-500 rounded-none text-4xs font-mono uppercase font-black tracking-widest">
                <Crown className="h-3 w-3 fill-black text-black" />
                <span>
                  {SUBSCRIPTION_TIERS.find(t => t.id === membership.tierId)?.name || 'MEMBERSHIP ACTIVE'}
                </span>
              </div>
            ) : (
              <a
                href="#fan-club-viewport"
                className="flex items-center gap-1 py-1 px-2.5 bg-black border border-white/20 text-zinc-400 hover:text-white hover:border-white rounded-none text-3xs font-mono uppercase tracking-wider transition"
              >
                <span>Guest Access</span>
              </a>
            )}

          </div>
        </div>
      </header>

      {/* Main Layout Area */}
      <main className="flex-1 space-y-20 pb-20">

        {/* 2. Brand Hero Segment Banner */}
        <section id="hero-viewport" className="relative min-h-[70vh] md:min-h-[80vh] flex items-center justify-center overflow-hidden border-b border-white/10">
          
          {/* Main Hero Backing Art Image */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=1920"
              alt="Pedro Pascal Spotlight Cinematic Background"
              className="w-full h-full object-cover scale-102 filter grayscale"
              referrerPolicy="no-referrer"
            />
            {/* Dark Cinematic Vignetting Cover */}
            <div className="absolute inset-0 hero-gradient-overlay"></div>
            <div className="absolute inset-0 bg-black/60"></div>
          </div>

          {/* Background Text Initials SV inspired -> PP */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.05] select-none pointer-events-none z-0">
            <span className="text-[170px] sm:text-[340px] md:text-[460px] font-black leading-none italic font-display text-white">PP</span>
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-8">
            
            {/* Digital Arpeggio visual cue */}
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-mono font-bold tracking-[0.25em] text-amber-500 uppercase bg-black px-4 py-2 rounded-none border border-amber-500/40">
              <Sparkles className="h-4 w-4 animate-pulse text-amber-500" />
              <span>COMMUNING SECURE PORTAL NET</span>
            </div>

            <div className="space-y-6">
              {/* Massive Sophia Valentine inspired Title */}
              <h1 className="text-[55px] sm:text-[100px] md:text-[140px] font-black leading-[0.85] tracking-tighter uppercase z-10 font-display text-white">
                PEDRO<br/>
                <span className="text-transparent mt-4 border-t-2 border-white inline-block hover:text-amber-500 transition-colors duration-300 select-none pb-2 cursor-pointer" style={{ WebkitTextStroke: '2px white' }}>PASCAL</span>
              </h1>
              <p className="text-xs sm:text-sm text-zinc-300 font-mono tracking-wide max-w-2xl mx-auto leading-relaxed">
                ENTER THE EXCLUSIVE RECORDING LOGS, CINEMATIC PORTFOLIOS, AND RED-CARPET BRIEFINGS OF PEDRO PASCAL. SECURE DIRECT CONVENTION TICKETS AND EXCLUSIVE VOICE JOURNALS.
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-2">
              <a
                href="#fan-club-viewport"
                className="w-full sm:w-auto bg-white hover:bg-amber-500 hover:text-black text-black font-black px-8 py-4 rounded-none text-xs sm:text-sm tracking-widest uppercase font-mono cursor-pointer transition border border-white"
              >
                Join Fan Circle
              </a>
              <a
                href="#gallery-viewport"
                className="w-full sm:w-auto border border-white/20 bg-black/80 hover:bg-zinc-900 text-white font-bold px-8 py-4 rounded-none text-xs sm:text-sm tracking-widest uppercase font-mono cursor-pointer transition"
              >
                Explore Media Log
              </a>
            </div>

            {/* Fast Stats panel */}
            <div className="pt-8 border-t border-white/10 max-w-3xl mx-auto grid grid-cols-3 gap-4 text-center font-mono">
              <div>
                <p className="text-2xl sm:text-3xl font-display font-black text-white">12.5M</p>
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-1">Global Fans</p>
              </div>
              <div className="border-x border-white/10">
                <p className="text-2xl sm:text-3xl font-display font-black text-amber-500">🏆</p>
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-1">EMMY NOMINEE</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-black text-white">45+</p>
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-1">PROJECT CREDITS</p>
              </div>
            </div>

          </div>
        </section>

        {/* 3. Media Gallery Viewport */}
        <section id="gallery-viewport" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Section title & filter buttons */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-white/10 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-3xs font-mono text-amber-500 font-black uppercase tracking-[0.2em]">
                <Compass className="h-4 w-4 text-amber-500" />
                <span>Fine Lens Archive</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-wider">Interactive Gallery</h3>
            </div>

            {/* Category tabs filters */}
            <div className="flex flex-wrap gap-2">
              {(['all', 'Concert', 'Studio', 'Behind-the-scenes', 'Editorial', 'Tour'] as const).map((catName) => (
                <button
                  key={catName}
                  onClick={() => setActiveTab(catName)}
                  className={`px-3.5 py-1.5 text-4xs font-mono uppercase tracking-[0.15em] rounded-none border transition cursor-pointer ${activeTab === catName ? 'bg-white border-white text-black font-black' : 'bg-black border-white/10 text-zinc-400 hover:border-white hover:text-white'}`}
                  id={`gallery-filter-btn-${catName}`}
                >
                  {catName}
                </button>
              ))}
            </div>
          </div>

          {/* Gallery grid layout */}
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredGallery.map((item) => (
              <motion.div
                key={item.id}
                layoutId={`gallery-wrap-${item.id}`}
                onClick={() => setActiveLightbox(item)}
                className="break-inside-avoid rounded-none border border-white/10 overflow-hidden bg-zinc-950 transition-all duration-300 hover:border-white hover:shadow-[4px_4px_0px_rgba(255,255,255,1)] group cursor-pointer relative"
              >
                {/* Media Image wrap */}
                <div className="relative overflow-hidden">
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    className="w-full h-auto object-cover transition duration-500 filter grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-101"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Category overlay label */}
                  <span className="absolute top-3 left-3 bg-black/95 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-none border border-white/20 uppercase tracking-widest">
                    {item.category}
                  </span>

                  {/* Quick Expand hover cover */}
                  <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200">
                    <div className="flex items-center gap-1.5 bg-white text-black font-mono text-3xs uppercase font-black tracking-widest py-2 px-4 rounded-none shadow-[2px_2px_0px_white]">
                      <Maximize2 className="h-3.5 w-3.5 text-black" />
                      View Comments ({item.comments.length})
                    </div>
                  </div>
                </div>

                {/* Info and quick reactions */}
                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-xs font-mono font-black text-white leading-snug group-hover:text-amber-500 transition-colors uppercase tracking-wider">
                      {item.title}
                    </h4>
                    <span className="text-[9px] font-mono text-zinc-500 shrink-0 uppercase">{item.date}</span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-zinc-400">
                    <div className="flex items-center gap-1 font-mono">
                      <span className="text-zinc-500">Ph:</span>
                      <span className="text-zinc-300 hover:text-white transition">{item.photographer}</span>
                    </div>

                    {/* Like and comment stats */}
                    <div className="flex items-center gap-4">
                      <button
                        onClick={(e) => handleGalleryLike(item.id, e)}
                        className={`flex items-center gap-1 font-mono hover:text-amber-500 transition ${item.hasLiked ? 'text-amber-500' : 'text-zinc-400'}`}
                        id={`like-gallery-btn-${item.id}`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${item.hasLiked ? 'fill-amber-500 stroke-amber-500 text-amber-500' : ''}`} />
                        <span>{item.likes}</span>
                      </button>
                      <div className="flex items-center gap-1 font-mono text-zinc-400">
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>{item.comments.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </section>

        {/* 4. About Pedro Pascal Section */}
        <section id="about-pascal-viewport" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="border-b border-white/10 pb-5">
            <div className="flex items-center gap-1.5 text-3xs font-mono text-amber-500 font-black uppercase tracking-[0.2em]">
              <Info className="h-4 w-4 text-amber-500" />
              <span>Biographical Dossier</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-wider">About Pedro Pascal</h3>
          </div>

          {/* Interactive Biography Tabs */}
          <div className="flex border-b border-white/10 font-mono text-3xs sm:text-2xs uppercase tracking-widest bg-zinc-950/40 p-1">
            <button
              onClick={() => setAboutTab('legacy')}
              className={`flex-1 py-3 text-center transition cursor-pointer font-black ${
                aboutTab === 'legacy' 
                  ? 'bg-white text-black font-black' 
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40'
              }`}
            >
              The Journey
            </button>
            <button
              onClick={() => setAboutTab('roles')}
              className={`flex-1 py-3 text-center transition cursor-pointer font-black ${
                aboutTab === 'roles' 
                  ? 'bg-white text-black font-black' 
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40'
              }`}
            >
              Iconic Portrayals
            </button>
            <button
              onClick={() => setAboutTab('timeline')}
              className={`flex-1 py-3 text-center transition cursor-pointer font-black ${
                aboutTab === 'timeline' 
                  ? 'bg-white text-black font-black' 
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40'
              }`}
            >
              Career Chronology
            </button>
          </div>

          {/* Tab Contents */}
          <AnimatePresence mode="wait">
            {aboutTab === 'legacy' && (
              <motion.div
                key="legacy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6"
              >
                {/* Image backing card */}
                <div className="md:col-span-5 relative h-80 sm:h-96 md:h-full border border-white/20 overflow-hidden bg-black group min-h-[350px]">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=1000"
                    alt="Pedro Pascal Editorial Portrait Concept"
                    className="w-full h-full object-cover filter grayscale contrast-125 brightness-90 group-hover:grayscale-0 transition duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                  <div className="absolute bottom-5 left-5 font-mono text-left">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block mb-1">CINEMATIC PRESENCE</span>
                    <h4 className="text-sm font-display font-black text-white uppercase tracking-wider">Pedro Pascal</h4>
                    <p className="text-[9px] text-zinc-400 uppercase mt-1">Actor, Icon, Cultural Luminary</p>
                  </div>
                </div>

                {/* Text biography detail */}
                <div className="md:col-span-7 bg-zinc-950 border border-white/10 p-6 sm:p-8 flex flex-col justify-between space-y-6 font-mono text-left">
                  <div className="space-y-4">
                    <div className="inline-flex py-1 px-2.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-4xs font-bold uppercase tracking-widest">
                      CHILEAN-AMERICAN ODYSSEY
                    </div>
                    <h4 className="text-base sm:text-lg font-display font-black text-white uppercase tracking-wide leading-tight">
                      A Rising Star Built On Perseverance, Grit, and Charisma
                    </h4>
                    <p className="text-xs text-zinc-300 leading-relaxed font-mono">
                      Born in Santiago, Chile, in 1975, José Pedro Balmaceda Pascal experienced an early life defined by geopolitical displacement. His family was forced to flee the Pinochet regime as political refugees, ultimately establishing roots in Denmark and later the United States (Orange County and San Antonio).
                    </p>
                    <p className="text-xs text-zinc-350 leading-relaxed font-mono">
                      Pascal spent nearly two decades navigating the exhausting off-Broadway theater landscapes and taking episodic television bit-parts, building a legendary reputation for artistic integrity and professional humility. His life transformed completely in 2014, when a guest stint as the fierce Dornish prince electrified audiences worldwide and ignited one of the most prolific acting ascents of the 21st century.
                    </p>
                    <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                      Today, Pascal is widely regarded as a premiere cinematic anchor, breathing profound humanity into iconic anti-heroes, masked bounty hunters, and rugged survivors, all while retaining his deep love for theatrical craft and collaborative playwriting.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                    <div>
                      <span className="text-3xs text-zinc-500 uppercase tracking-widest leading-none block">Born</span>
                      <strong className="text-zinc-300 text-xs font-bold">April 2, 1975 (Santiago, Chile)</strong>
                    </div>
                    <div>
                      <span className="text-3xs text-zinc-500 uppercase tracking-widest leading-none block">Education</span>
                      <strong className="text-zinc-300 text-xs font-bold">NYU Tisch School of the Arts</strong>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {aboutTab === 'roles' && (
              <motion.div
                key="roles"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {[
                  {
                    roleName: 'Din Djarin',
                    showTitle: 'The Mandalorian',
                    category: 'Disney+ / Star Wars Co.',
                    narrative: 'A quiet, helmet-bound bounty hunter traversing outer rim perimeters to protect an orphaned child. Pascal delivers a masterful performance utilizing bodily posture and precise, gravel-coated vocal tones.',
                    year: '2019 - Present',
                    stat: '900k+ Mandalorians Inspired'
                  },
                  {
                    roleName: 'Joel Miller',
                    showTitle: 'The Last of Us',
                    category: 'HBO Max original',
                    narrative: 'A rugged, grieving father figure tasked with transporting a cynical young girl across a post-pandemic United States. Pascal infuses Joel with deep vulnerability, emotional weariness, and fierce violence.',
                    year: '2023 - Present',
                    stat: 'Emmy Award Nominated'
                  },
                  {
                    roleName: 'Oberyn Martell',
                    showTitle: 'Game of Thrones',
                    category: 'HBO Television Series',
                    narrative: 'The Red Viper of Dorne. A passionate, lethal, bisexual prince driven by historical vengeance. This single-season masterclass propelled Pascal into the international cultural limelight.',
                    year: '2014 (Season 4)',
                    stat: 'Instant Fan Favorite'
                  },
                  {
                    roleName: 'Marcus Acacius',
                    showTitle: 'Gladiator II',
                    category: 'Paramount Pictures Big Screen',
                    narrative: 'A Roman general trained under Marcus Aurelius, battling not for conquer, but for the restoration of his own soul. Pascal joins Ridley Scott’s legendary colosseum sands.',
                    year: '2024 - 2026 Release',
                    stat: 'Blockbuster Cinematic lead'
                  }
                ].map((role, idx) => (
                  <div
                    key={idx}
                    className="bg-zinc-950 border border-white/15 p-5 text-left font-mono flex flex-col justify-between space-y-4 hover:border-amber-500 hover:shadow-[4px_4px_0px_rgba(245,158,11,0.1)] transition-all duration-300"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-4xs font-bold uppercase tracking-wider text-zinc-500">
                        <span>{role.category}</span>
                        <span>{role.year}</span>
                      </div>
                      <h4 className="text-sm font-display font-black text-amber-500 uppercase tracking-wide">{role.roleName}</h4>
                      <p className="text-3xs font-black text-white uppercase italic">{role.showTitle}</p>
                      <p className="text-3xs text-zinc-400 leading-relaxed font-mono pt-1">
                        {role.narrative}
                      </p>
                    </div>

                    <div className="border-t border-white/5 pt-3 text-[9px] text-zinc-500 uppercase font-black tracking-widest">
                      ★ {role.stat}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {aboutTab === 'timeline' && (
              <motion.div
                key="timeline"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-zinc-950 border border-white/10 p-6 sm:p-8 space-y-6 text-left font-mono"
              >
                <div className="border-l-2 border-amber-500/50 pl-6 ml-2 space-y-8 relative">
                  {[
                    {
                      date: '1999 - 2013',
                      title: 'The Gritty Off-Broadway Years',
                      description: 'Navigates minor cameos in Buffy the Vampire Slayer, Homeland, and The Good Wife, while performing extensive theatre work in New York to survive.'
                    },
                    {
                      date: '2014',
                      title: 'The Dornish Prince Arrives',
                      description: 'Cast as Oberyn Martell in Game of Thrones Season 4. His electric seven-episode arc charms critics and becomes a breakout cultural phenomenon.'
                    },
                    {
                      date: '2015 - 2017',
                      title: 'Narcos & Golden Globe Accents',
                      description: 'Takes the lead as DEA Agent Javier Peña in Netflix’s highly-acclaimed crime series Narcos, filming in Colombia and cementing his stature as a powerhouse lead actor.'
                    },
                    {
                      date: '2019',
                      title: 'Crowning as The Mandalorian',
                      description: 'Debuts as Din Djarin in Jon Favreau’s flagship Star Wars live-action series, creating an internationally beloved cultural icon from behind a Beskar steel mask.'
                    },
                    {
                      date: '2023 - 2026',
                      title: 'Decade Demolition & Prestige Icon Status',
                      description: 'Plays Joel Miller in HBO’s The Last of Us, garnering prime Emmy nominations. Follows up with major cinematic leading roles in Gladiator II and Reed Richards in Marvel’s Fantastic Four: First Steps.'
                    }
                  ].map((evt, eIdx) => (
                    <div key={eIdx} className="relative space-y-1">
                      {/* Timeline Dot */}
                      <div className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-none bg-black border-2 border-amber-500 flex items-center justify-center">
                        <div className="h-1.5 w-1.5 bg-amber-500 rounded-none"></div>
                      </div>
                      <span className="text-3xs font-black text-amber-500 tracking-widest">{evt.date}</span>
                      <h4 className="text-xs font-display font-black text-white uppercase tracking-wider">{evt.title}</h4>
                      <p className="text-[11px] text-zinc-450 leading-relaxed font-mono">
                        {evt.description}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </section>

        {/* 5. Exclusive Soundwave Area Viewport */}
        <section id="audio-viewport" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AudioPlayerSection 
            isVip={membership?.active || false}
            onUnlockClick={() => {
              const el = document.getElementById('fan-club-viewport');
              el?.scrollIntoView({ behavior: 'smooth' });
              
              // Trigger a small alert notifying they can register for VIP
              const tip: AppNotification = {
                id: `tip-vip-${Date.now()}`,
                title: 'Membership Required',
                message: 'Authenticate either the Mando VIP Pass or Beskar Oath Circle memberships to instantly unlock these exclusive voice log files.',
                timestamp: 'Just now',
                read: false,
                category: 'alert'
              };
              triggerToast(tip);
            }}
          />
        </section>

        {/* 6. Fan Club Subscription Circles Pricing Viewport */}
        <section id="fan-club-viewport" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-4 pb-4">
            <div className="inline-flex items-center gap-1.5 text-3xs font-mono text-amber-500 font-black uppercase tracking-[0.25em] bg-black px-4 py-2 rounded-none border border-amber-500/40">
              <Crown className="h-3.5 w-3.5 text-amber-500" />
              <span>THE INNER COMMUNION</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-wider">VIP Subscription Circles</h3>
            <p className="text-xs text-zinc-400 max-w-2xl mx-auto font-mono tracking-wide leading-relaxed">
              ASCEND TO PREMIUM TIERS TO UNLOCK MODULAR SOUND FILES, MEET & GREET UPDATES, PRIORITY PRESALE RESERVE KEYS, AND LIVE CHAT FEATURES.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SUBSCRIPTION_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-none border p-6 flex flex-col justify-between h-full relative overflow-hidden bg-black ${tier.color}`}
                id={`tier-card-${tier.id}`}
              >
                {/* Popularity Visual Badge */}
                {tier.popular && (
                  <div className="absolute top-4 right-4 bg-white text-black font-mono text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-none border border-black shadow-[2px_2px_0px_rgba(255,255,255,1)]">
                    Highest Value
                  </div>
                )}

                <div className="space-y-6">
                  {/* Title & description */}
                  <div className="space-y-1 font-mono">
                    <h4 className="text-base font-display font-black text-white uppercase tracking-wider">{tier.name}</h4>
                    <p className={`text-[9px] font-mono uppercase tracking-[0.15em] font-bold ${tier.textColor}`}>Level Tier Circle</p>
                  </div>

                  {/* Pricing element */}
                  <div className="font-mono">
                    <span className="text-2xl sm:text-3xl font-display font-black text-white">${tier.price}</span>
                    <span className="text-3xs font-mono text-zinc-500 uppercase tracking-widest"> / {tier.period}</span>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed min-h-12 font-mono italic">
                    "{tier.description}"
                  </p>

                  {/* Perks list */}
                  <div className="border-t border-white/5 pt-4 space-y-3 font-mono">
                    <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold">Active circle bonuses:</p>
                    <ul className="space-y-2.5">
                      {tier.benefits.map((perk, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2 text-[10px] text-zinc-300 leading-snug">
                          <CheckCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Selector Payment Trigger CTA */}
                <div className="pt-8">
                  {membership?.tierId === tier.id ? (
                    <div className="w-full bg-amber-500/10 border border-amber-500 text-amber-500 font-mono text-[10px] py-3.5 rounded-none uppercase tracking-widest text-center font-black flex items-center justify-center gap-1.5">
                      <CheckCircle className="h-4 w-4 text-amber-500" />
                      YOUR CURRENT ACTIVE TIER
                    </div>
                  ) : (
                    <button
                      onClick={() => setCheckoutTier(tier)}
                      className={`w-full py-3.5 rounded-none text-xs tracking-widest uppercase font-mono font-black cursor-pointer transition text-center duration-300 active:scale-[0.99] ${tier.btnBg}`}
                      id={`subscribe-trigger-btn-${tier.id}`}
                    >
                      Authenticate Access
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>

        </section>

      </main>      {/* 7. Portal Footer Section */}
      <footer className="bg-black border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-none bg-white flex items-center justify-center font-display font-black tracking-tighter text-black">
                PP
              </div>
              <span className="font-display font-black tracking-wide text-white uppercase text-xs">Pedro Pascal Portal</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm font-mono uppercase text-[10px]">
              Celebrating the cinematic roles, exclusive portfolios, and live conventions of actor Pedro Pascal. This portal acts as the secure connection structure for verified global fans.
            </p>
          </div>

          <div>
            <h5 className="font-mono font-black text-xs uppercase tracking-widest text-zinc-300 mb-3">Gateway Services</h5>
            <ul className="space-y-2 text-[10px] text-zinc-500 font-mono uppercase">
              <li>• PCI-DSS SSL encryption</li>
              <li>• Secure bank gateway</li>
              <li>• Local portal cookie</li>
              <li>• Simulated pre-sales</li>
            </ul>
          </div>

          <div>
            <h5 className="font-mono font-black text-xs uppercase tracking-widest text-zinc-300 mb-3">Official Credits</h5>
            <p className="text-[10px] font-mono text-zinc-500 leading-relaxed uppercase">
              Design Style: Bold Swiss Tech Minimal<br/>
              Typography: Syne + Archivo + Mono<br/>
              Icons: Powered by Lucide Elements<br/>
              Portal Build: 2.1.4-LTS (Verified)
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
          <p>© 2026 Pedro Pascal Fan Club. All media, logs, and layouts are trademarked circles.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <span>PCI-DSS SSL GATEWAY ENFORCED</span>
            <span>•</span>
            <span>DEVELOPER SANDBOX</span>
          </div>
        </div>
      </footer>

      {/* =========================================================================
          8. IMMERSIVE LIGHTBOX GALLERY DIALOG OVERLAY (With fully active comments) 
         ========================================================================= */}
      <AnimatePresence>
        {activeLightbox && (
          <div 
            id="gallery-lightbox-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative w-full max-w-5xl rounded-none overflow-hidden border-2 border-white bg-black shadow-[8px_8px_0px_rgba(255,255,255,1)] flex flex-col md:flex-row h-[90vh] md:h-[80vh]"
            >
              {/* Image Pane */}
              <div className="flex-1 bg-black p-4 flex items-center justify-center relative border-r border-white/10">
                <img
                  src={activeLightbox.mediaUrl}
                  alt={activeLightbox.title}
                  className="max-w-full max-h-[40vh] md:max-h-full object-contain rounded-none border border-white/10"
                  referrerPolicy="no-referrer"
                />
                
                {/* Close Button on image side (convenient zoom close) */}
                <button
                  onClick={() => setActiveLightbox(null)}
                  className="absolute top-4 left-4 bg-black/90 hover:bg-zinc-900 text-zinc-400 hover:text-white p-2 rounded-none border border-white/20 transition cursor-pointer"
                  id="close-lightbox-gallery-side"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Description & Comment Pane */}
              <div className="w-full md:w-[400px] bg-black flex flex-col justify-between h-[50vh] md:h-full relative overflow-hidden">
                
                {/* Header info */}
                <div className="p-5 border-b border-white/10 space-y-3 shrink-0 font-mono">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-widest">{activeLightbox.category}</span>
                    <button
                      onClick={() => setActiveLightbox(null)}
                      className="rounded-none p-1 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200 transition"
                      id="close-lightbox-comments-side"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <h4 className="text-xs font-mono font-black text-white uppercase tracking-wider">{activeLightbox.title}</h4>
                  <p className="text-[11px] text-zinc-300 leading-relaxed italic">"{activeLightbox.description}"</p>
                  
                  <div className="flex items-center justify-between pt-2 text-[9px] font-mono text-zinc-500 uppercase">
                    <div>DATE: {activeLightbox.date}</div>
                    <div>PHOTO: {activeLightbox.photographer}</div>
                  </div>
                </div>

                {/* Comments List scroller */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  <p className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 font-bold">Fan Reactions ({activeLightbox.comments.length})</p>
                  
                  {activeLightbox.comments.length === 0 ? (
                    <div className="text-center py-10 text-zinc-700 font-mono text-[10px] uppercase tracking-wider">
                      No visual logs. Be the first to express resonance.
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {activeLightbox.comments.map((comm) => (
                        <div key={comm.id} className="flex gap-2.5 items-start">
                          <img
                            src={comm.avatar}
                            alt={comm.author}
                            className="h-7 w-7 rounded-none bg-zinc-900 border border-white/20 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-1 bg-zinc-950 p-2.5 rounded-none border border-white/5 flex-grow">
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 font-mono">
                                <span className="text-[10px] text-zinc-300 font-bold max-w-28 truncate">{comm.author}</span>
                                {comm.isVip && (
                                  <span className="text-[7px] font-mono bg-amber-500/10 text-amber-500 font-black border border-amber-500/20 px-1 rounded-none uppercase">
                                    VIP MEMBER
                                  </span>
                                )}
                              </div>
                              <span className="text-[8px] font-mono text-zinc-650 shrink-0">{comm.timestamp}</span>
                            </div>
                            <p className="text-2xs text-zinc-300 font-mono leading-normal">{comm.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submitting Comments form */}
                <div className="p-4 border-t border-white/10 bg-black shrink-0">
                  <form onSubmit={handleAddGalleryComment} className="flex gap-2 font-mono">
                    <input
                      type="text"
                      placeholder="EXPRESS RESONANCE..."
                      value={galleryCommentText}
                      onChange={e => setGalleryCommentText(e.target.value)}
                      className="flex-1 bg-black border border-white/15 rounded-none py-2 px-3 text-[10px] text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                      id="gallery-comment-text-input"
                    />
                    <button
                      type="submit"
                      className="bg-white hover:bg-amber-500 text-black p-2.5 rounded-none transition active:scale-95 cursor-pointer border border-white"
                      id="submit-gallery-comment-btn"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          9. IMMERSIVE NEWS CARD DETAIL MODAL OVERLAY (With nested comment support)
         ========================================================================= */}
      <AnimatePresence>
        {activeNews && (
          <div 
            id="news-detail-overlay"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative w-full max-w-4xl rounded-none overflow-hidden border-2 border-white bg-black shadow-[8px_8px_0px_rgba(255,255,255,1)] flex flex-col h-[90vh] md:h-[80vh]"
            >
              {/* Header Visual Bar */}
              <div className="flex items-center justify-between border-b border-white/10 bg-zinc-950 px-6 py-4 shrink-0 font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20 px-2 py-0.5 rounded-none uppercase tracking-widest">
                    {activeNews.category}
                  </span>
                  <span className="text-4xs font-mono text-zinc-500 uppercase">| {activeNews.readTime}</span>
                </div>
                <button
                  onClick={() => setActiveNews(null)}
                  className="rounded-none px-1.5 py-1 text-zinc-400 hover:bg-zinc-900 hover:text-white transition"
                  id="close-news-detail-btn"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Core */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
                
                {/* Main Article Header */}
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-display font-black text-white uppercase tracking-tight leading-tight">
                    {activeNews.title}
                  </h3>
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1 pb-3 border-b border-white/5 uppercase">
                    <div>RELEASE DATE: {activeNews.date}</div>
                    <div className="flex gap-1.5">
                      {activeNews.tags.map((tag, tIdx) => (
                        <span key={tIdx} className="text-zinc-400 bg-zinc-950 px-1.5 py-0.5 rounded-none border border-white/10">
                          #{tag.toLowerCase().replace(/\s+/g, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Embedded Big Image */}
                <div className="h-64 sm:h-80 w-full overflow-hidden rounded-none border border-white/10 bg-zinc-950">
                  <img
                    src={activeNews.imageUrl}
                    alt={activeNews.title}
                    className="w-full h-full object-cover filter grayscale contrast-110"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Content Paragraphs split */}
                <div className="text-xs sm:text-sm font-light leading-relaxed text-zinc-300 space-y-4 font-mono uppercase tracking-wide border-b border-white/5 pb-8">
                  {activeNews.content.split('\n\n').map((paragraph, pIdx) => (
                    <p key={pIdx} className="leading-relaxed">{paragraph}</p>
                  ))}
                </div>

                {/* Nested Articles comments */}
                <div className="space-y-5">
                  <h4 className="font-mono font-black text-xs text-white uppercase tracking-widest flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-amber-500" />
                    <span>Fan Feed discussion ({activeNews.comments.length})</span>
                  </h4>

                  {/* Comment inputs */}
                  <form onSubmit={handleAddNewsComment} className="flex gap-2 max-w-xl font-mono">
                    <input
                      type="text"
                      placeholder="Contribute to discussion..."
                      value={newsCommentText}
                      onChange={e => setNewsCommentText(e.target.value)}
                      className="flex-1 bg-black border border-white/15 rounded-none py-2 px-3 text-[10px] text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                      id="news-comment-text-input"
                    />
                    <button
                      type="submit"
                      className="bg-white hover:bg-amber-500 py-2 px-4 rounded-none text-black font-mono text-[9px] font-black uppercase tracking-widest transition active:scale-95 cursor-pointer border border-white"
                      id="submit-news-comment-btn"
                    >
                      Comment
                    </button>
                  </form>

                  {/* Comment lines */}
                  {activeNews.comments.length === 0 ? (
                    <div className="text-left font-mono text-3xs text-zinc-600 py-4 uppercase tracking-wider">
                      No forum posts entered for this release updates. Express your thoughts above.
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-xl">
                      {activeNews.comments.map((comm) => (
                        <div key={comm.id} className="flex gap-2.5 items-start">
                          <img
                            src={comm.avatar}
                            alt={comm.author}
                            className="h-7 w-7 rounded-none bg-zinc-900 border border-white/10 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="space-y-1 bg-zinc-950 p-3 rounded-none border border-white/5 flex-grow">
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 font-mono">
                                <span className="text-[10px] text-zinc-300 font-bold">{comm.author}</span>
                                {comm.isVip && (
                                  <span className="text-[7px] font-mono bg-amber-500/10 text-amber-500 font-black border border-amber-500/20 px-1 rounded-none uppercase">
                                    VIP MEMBER
                                  </span>
                                )}
                              </div>
                              <span className="text-[8px] font-mono text-zinc-600 shrink-0">{comm.timestamp}</span>
                            </div>
                            <p className="text-2xs text-zinc-350 font-mono leading-normal">{comm.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================================
          10. PCI-DSS MULTI-STAGE CHECKOUT MODAL SYSTEM
         ========================================================================= */}
      <CheckoutModal
        isOpen={checkoutTier !== null}
        tier={checkoutTier}
        onClose={() => setCheckoutTier(null)}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* =========================================================================
          10.5 SYSTEM PORTAL AUTH MODAL (LOGIN & SIGN UP)
         ========================================================================= */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        defaultTab={authDefaultTab}
      />

      {/* =========================================================================
          10.6 TELEGRAM LIVE SUPPORT CHAT SYSTEM
         ========================================================================= */}
      <TelegramSupportChat />

    </div>
  );
}

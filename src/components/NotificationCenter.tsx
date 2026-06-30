import React, { useState, useEffect, useRef } from 'react';
import { Bell, BellOff, X, Megaphone, Radio, Calendar, Image as ImageIcon, Volume2, VolumeX, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppNotification } from '../types';

interface NotificationCenterProps {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  triggerToast: (notification: AppNotification) => void;
}

// Simulated automated notification releases
const CRON_NOTIFICATIONS = [
  {
    title: 'Pedro uploaded a Calgary rehearsal log!',
    message: 'Check out the fresh snow-filled behind-the-scenes polaroids added to the image portfolio.',
    category: 'gallery' as const
  },
  {
    title: 'Gladiator II Behind-the-Scenes Audio Diary',
    message: 'Listen to Pedro Pascal discussing costume fitment and shield choreography live in the audio room.',
    category: 'release' as const
  },
  {
    title: 'Comic-Con Reservation Seats opening soon!',
    message: 'Priority seating locks for Beskar Oath candidates open in less than 24 hours.',
    category: 'alert' as const
  },
  {
    title: 'Private Q&A Session Scheduled',
    message: 'Pedro is hosting a live virtual video call session next Tuesday. Access details in your dashboard.',
    category: 'chat' as const
  }
];

export default function NotificationCenter({ 
  notifications, 
  onMarkAllRead, 
  onMarkRead,
  triggerToast
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [permissionState, setPermissionState] = useState<NotificationPermission>('default');
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Monitor browser standard Push Notification permission if available
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionState(Notification.permission);
    }
  }, []);

  // Monitor clicks outside panel to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Interactive scheduler for fake push notifications to keep site alive
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick a random alert
      const model = CRON_NOTIFICATIONS[Math.floor(Math.random() * CRON_NOTIFICATIONS.length)];
      const newlyCreated: AppNotification = {
        id: `notif-dyn-${Date.now()}`,
        title: model.title,
        message: model.message,
        timestamp: 'Just now',
        read: false,
        category: model.category
      };

      // Push browser standard notification if compatible & available
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(newlyCreated.title, {
            body: newlyCreated.message,
            icon: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=120'
          });
        } catch (e) {
          console.log('Failing Web Push: using high-craft inline toast instead');
        }
      }

      // Trigger standard in-app feedback toast
      triggerToast(newlyCreated);
    }, 65000); // Trigger simulated alerts approximately every 65 seconds

    return () => clearInterval(interval);
  }, [triggerToast]);

  const requestNativeNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Your browser does not support desktop push notifications. Standard visual in-app notifications are active instead.');
      return;
    }

    try {
      const decision = await Notification.requestPermission();
      setPermissionState(decision);
    } catch (e) {
      console.warn('Native notification prompt restricted: falling back to in-app notifier.');
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getCategoryIcon = (category: AppNotification['category']) => {
    switch (category) {
      case 'alert':
        return <Megaphone className="h-4 w-4 text-amber-500" />;
      case 'release':
        return <Radio className="h-4 w-4 text-white" />;
      case 'gallery':
        return <ImageIcon className="h-4 w-4 text-amber-500" />;
      default:
        return <Bell className="h-4 w-4 text-white" />;
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Dynamic Trigger Bell Bell Icon */}
      <button
        id="notification-bell-btn"
        className="relative p-2 text-zinc-100 hover:text-white bg-black border border-white/20 rounded-none transition active:scale-95 cursor-pointer flex items-center justify-center font-mono text-xs uppercase"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className={`h-4 w-4 ${unreadCount > 0 ? 'animate-swing' : ''}`} />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-none bg-amber-500 text-black flex items-center justify-center font-mono text-[9px] font-black"
              id="unread-notifications-count"
            >
              {unreadCount}
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* Notifications Drawer Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 5 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-12 right-0 z-40 w-80 md:w-96 rounded-none border-2 border-white bg-black p-4 shadow-[8px_8px_0px_rgba(255,255,255,1)] overflow-hidden"
            id="notification-center-drawer"
          >
            {/* Header Area */}
            <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3">
              <div className="flex items-center gap-1.5">
                <Bell className="h-4 w-4 text-amber-500" />
                <h4 className="font-display text-xs font-black uppercase tracking-wider text-white">Live Portal Alerts</h4>
              </div>
              <div className="flex items-center gap-2">
                {/* Audio chime toggle */}
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-1 rounded-none text-zinc-400 hover:bg-zinc-900 ${soundEnabled ? 'text-amber-500 hover:text-amber-400' : 'hover:text-zinc-200'}`}
                  title={soundEnabled ? 'Chime sound enabled' : 'Chime sound muted'}
                  id="mute-sound-btn"
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    className="text-4xs font-mono uppercase text-amber-500 hover:text-amber-400 font-bold tracking-wider"
                    id="mark-all-read-btn"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Web Notification Request Box */}
            {permissionState === 'default' && (
              <div className="mb-4 rounded-none bg-zinc-900 border border-white/10 p-3 flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  <Megaphone className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-3xs text-zinc-300 font-mono tracking-tight leading-normal">
                    Enable standard system push notifications to receive real-time schedule announcements and ticket booking slots directly on your dashboard.
                  </p>
                </div>
                <button
                  onClick={requestNativeNotificationPermission}
                  className="w-full bg-white hover:bg-amber-500 text-black font-mono font-bold text-3xs py-1.5 rounded-none cursor-pointer transition uppercase tracking-wider text-center"
                  id="request-push-permit-btn"
                >
                  Request System Push Keys
                </button>
              </div>
            )}

            {/* Notifications Scroller container */}
            <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
              {notifications.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 space-y-2">
                  <BellOff className="h-8 w-8 mx-auto stroke-1" />
                  <p className="text-xs font-bold uppercase tracking-wide">No alerts registered</p>
                  <p className="text-4xs font-mono uppercase text-zinc-600">Sync parameters are fully optimized</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onMarkRead(item.id)}
                    className={`p-3 rounded-none border text-left cursor-pointer transition relative group ${item.read ? 'bg-black border-white/10 hover:bg-zinc-900' : 'bg-zinc-900 border-amber-500 hover:bg-zinc-900'}`}
                    id={`notif-card-${item.id}`}
                  >
                    {!item.read && (
                      <div className="absolute top-3.5 right-3 h-1.5 w-1.5 rounded-none bg-amber-500 animate-pulse" />
                    )}
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-none bg-black border border-white/10">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="space-y-1 pr-4">
                        <h5 className="text-xs font-black uppercase text-white leading-snug tracking-tight">{item.title}</h5>
                        <p className="text-3xs text-zinc-300 font-mono leading-normal">{item.message}</p>
                        <span className="block text-4xs font-mono text-zinc-500">{item.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bottom info bar */}
            <div className="mt-3 pt-3 border-t border-white/10 text-center text-4xs font-mono text-zinc-500 uppercase tracking-widest leading-none">
              {permissionState === 'granted' ? (
                <span className="text-amber-500 font-bold">● System Push Enabled</span>
              ) : (
                <span>● Local Native Mode Active</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

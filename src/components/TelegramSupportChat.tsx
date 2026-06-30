import React, { useState, useEffect, useRef, type ChangeEvent, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  X,
  Send,
  ExternalLink,
  Headphones,
  RefreshCw,
  CheckCheck,
  Bot,
  User,
  Settings,
} from 'lucide-react';

declare module 'react/jsx-runtime' {
  export function jsx(type: any, props: any, key?: string | number): any;
  export function jsxs(type: any, props: any, key?: string | number): any;
  export function jsxDEV(type: any, props: any, key?: string | number, isStaticChildren?: boolean): any;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
}

export default function TelegramSupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text: "Welcome to the Pedro Pascal Fan Club Ledger Support. How can we help you authorize your Silver, Gold, or Diamond member ledger today?",
      timestamp: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sessionId, setSessionId] = useState<string | null>(() => sessionStorage.getItem('telegram-chat-session-id'));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Poll for new messages from the agent (via Telegram)
  useEffect(() => {
    if (!isOpen) return;

    const pollInterval = setInterval(async () => {
      // Don't poll if we don't have a session ID yet
      if (!sessionId) return;

      try {
        const response = await fetch(`/api/get-updates?sessionId=${sessionId}`);
        if (response.ok) {
          const newMessages: ChatMessage[] = await response.json();
          if (newMessages.length > 0) {
            setMessages(prev => [...prev, ...newMessages.filter(msg => !prev.some(p => p.id === msg.id))]);
          }
        }
      } catch (error) {
        console.error("Failed to poll for messages:", error);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [isOpen, sessionId]);

  const handleOpenToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Forward message to Telegram via our server proxy.
    // The server will use environment variables for credentials.
    try {
      const formattedText = `👤 *New Fan Support Message*\n\n💬 *Message*: ${userText}\n\n🕒 *Timestamp*: ${new Date().toLocaleString()}`;
      
      const response = await fetch('/api/telegram-sendMessage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: formattedText, sessionId })
      });

      const responseData = await response.json();

      // If this was the first message, the server returns a new session ID (thread ID).
      // We must store it for all future communication in this session.
      if (!sessionId && responseData.result && responseData.result.message_thread_id) {
        const newSessionId = String(responseData.result.message_thread_id);
        console.log("New chat session started. Session ID:", newSessionId);
        setSessionId(newSessionId);
        sessionStorage.setItem('telegram-chat-session-id', newSessionId);
      }

        if (!response.ok) {
          const errData = responseData;
          console.error('Telegram API error:', errData.description);
          const errorMsg: ChatMessage = {
            id: `system-err-${Date.now()}`,
            sender: 'agent',
            text: `⚠️ API Send Failure: ${errData.description || 'Could not send message.'}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
          setMessages(prev => [...prev, errorMsg]);
        }
    } catch (err: any) {
      console.error('Telegram Connection Error:', err);
      const errorMsg: ChatMessage = {
        id: `system-err-${Date.now()}`,
        sender: 'agent',
        text: `⚠️ Network Error: Could not connect to local support server proxy.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'agent',
        text: "Welcome back! The support ledger is cleared. How can we assist you with our decentralized fan portal today?",
        timestamp: 'Just now'
      }
    ]);
    setSessionId(null);
    sessionStorage.removeItem('telegram-chat-session-id');
  };

  return (
    <div id="telegram-support-floating-system" className="fixed bottom-6 left-6 z-40 text-left">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="w-80 sm:w-96 h-[500px] bg-black border-2 border-white rounded-none shadow-[6px_6px_0px_rgba(255,255,255,1)] flex flex-col overflow-hidden mb-4 font-mono text-xs text-white"
          >
            {/* Chat Window Header */}
            <div className="flex items-center justify-between border-b-2 border-white bg-zinc-950 px-4 py-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="h-8 w-8 rounded-none border border-white/20 bg-zinc-900 flex items-center justify-center">
                    <Headphones className="h-4 w-4 text-amber-500" />
                  </div>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-black animate-pulse" />
                </div>
                <div>
                  <h4 className="text-2xs font-display font-black text-white uppercase tracking-wider">TELEGRAM SUPPORT</h4>
                  <div className="flex items-center gap-1 text-[9px] text-zinc-400 uppercase">
                    <span className="inline-block h-1 w-1 rounded-full bg-emerald-500" />
                    <span>LIVE BOT CONNECTED</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button 
                  onClick={resetChat}
                  className="p-1.5 hover:bg-zinc-900 text-zinc-400 hover:text-white transition rounded-none border border-white/15 cursor-pointer"
                  title="Reset conversation log"
                  id="reset-support-chat-btn"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-zinc-900 text-zinc-400 hover:text-white transition rounded-none border border-white/15 cursor-pointer"
                  id="close-support-chat-btn"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Main view wrapper */}
            <div className="flex-grow flex flex-col overflow-hidden relative">
              <div className="flex-grow flex flex-col overflow-hidden">
                    {/* Top Call to Action link */}
                    <div className="bg-zinc-950 px-4 py-2 border-b border-white/15 flex items-center justify-between shrink-0 text-[10px]">
                      <span className="text-zinc-400">Prefer direct Telegram?</span>
                      <a 
                        href="https://t.me/telegram" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-amber-500 hover:text-white hover:underline uppercase font-bold"
                        id="external-telegram-link"
                      >
                        Launch Channel
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>

                    {/* Chat Messages Scrolling Space */}
                    <div 
                      ref={scrollRef}
                      className="flex-grow p-4 overflow-y-auto space-y-4 bg-zinc-950/40 font-mono scrollbar-thin scrollbar-thumb-zinc-850"
                    >
                      {messages.map((msg) => {
                        const isAgent = msg.sender === 'agent';
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex gap-2.5 items-start max-w-[85%] ${isAgent ? 'mr-auto text-left' : 'ml-auto text-right flex-row-reverse'}`}
                          >
                            <div className={`h-6 w-6 shrink-0 rounded-none flex items-center justify-center text-[10px] border ${
                              isAgent ? 'bg-zinc-900 border-white/10 text-amber-500' : 'bg-white border-white text-black'
                            }`}>
                              {isAgent ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                            </div>

                            <div className="space-y-1">
                              <div className={`p-2.5 rounded-none border text-[11px] leading-relaxed ${
                                isAgent 
                                  ? 'bg-zinc-950 border-white/10 text-zinc-300' 
                                  : 'bg-zinc-900 border-amber-500/30 text-white'
                              }`}>
                                {msg.text}
                              </div>
                              <div className="flex items-center gap-1 justify-end text-[8px] text-zinc-500">
                                <span>{msg.timestamp}</span>
                                {!isAgent && <CheckCheck className="h-3 w-3 text-amber-500" />}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                    </div>

                    {/* Chat Text Input Form */}
                    <form onSubmit={handleSendMessage} className="border-t border-white/15 bg-black p-3 shrink-0 flex gap-2">
                      <input
                        type="text"
                        placeholder="Ask support a ledger question..."
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        className="flex-1 bg-zinc-950 border border-white/15 rounded-none py-2 px-3 text-2xs text-white placeholder-zinc-700 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                        id="support-chat-text-input"
                      />
                      <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="bg-white hover:bg-amber-500 disabled:bg-zinc-900 disabled:border-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed py-2 px-3 rounded-none text-black font-mono font-black uppercase tracking-wider transition cursor-pointer border border-white shrink-0 flex items-center justify-center"
                        id="send-support-msg-btn"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button> 
                    </form> 
                  </div> 
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button (Fixed on the bottom left) */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleOpenToggle}
        className={`h-12 px-4 rounded-none border-2 border-white bg-black hover:bg-zinc-900 hover:shadow-[4px_4px_0px_rgba(255,255,255,1)] text-white font-mono uppercase tracking-widest text-3xs font-black flex items-center gap-2.5 cursor-pointer shadow-[3px_3px_0px_rgba(255,255,255,1)] transition-all ${
          isOpen ? 'bg-zinc-900 border-amber-500' : ''
        }`}
        id="toggle-support-chat-button"
      >
        <div className="relative">
          <MessageSquare className={`h-4.5 w-4.5 ${isOpen ? 'text-amber-500' : 'text-white'}`} />
          {!isOpen && unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8px] font-black text-black">
              {unreadCount}
            </span>
          )}
        </div>
        <span>Support Chat</span>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
      </motion.button>
    </div>
  );
}

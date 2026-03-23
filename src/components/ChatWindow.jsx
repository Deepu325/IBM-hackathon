import React, { useState, useRef, useEffect } from 'react';
import { Send, LayoutDashboard, Zap, Sparkles, Wand2, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MessageBubble from './MessageBubble';
import TicketCard from './TicketCard';
import { useTicketStore } from '../store/useTicketStore';
import { Button, cn } from './ui/Primitives';

export default function ChatWindow() {
  const navigate = useNavigate();
  const { analysisKeywords, addTicket } = useTicketStore();
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Good afternoon! I am EchoDesk AI. How can I assist you with your Enterprise service today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTicketPreview, setActiveTicketPreview] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, activeTicketPreview]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setActiveTicketPreview(null);

    // AI Intent Analysis
    setTimeout(() => {
      analyzeIntentWithSaaSPolish(userMsg.text);
    }, 1800);
  };

  const analyzeIntentWithSaaSPolish = (text) => {
    setIsTyping(false);
    const lowerText = text.toLowerCase();
    const isComplex = analysisKeywords.some(kw => lowerText.includes(kw));

    if (!isComplex) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: 'I\'ve analyzed your request and provided links to our specialized documentation below for an instant fix. Our records show this helps 94% of Enterprise customers instantly.',
        isTicketPrevented: true
      }]);
    } else {
      const newTicketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
      const isHighSeverity = lowerText.includes('urgent') || lowerText.includes('broken') || lowerText.includes('error') || lowerText.includes('refund');
      
      const newTicket = {
        id: newTicketId,
        user: {
          name: "Guest Prospect",
          company: "Startup",
          plan: "Free Tier",
          lifetimeValue: "$0",
          avatar: "GP"
        },
        category: lowerText.includes('refund') || lowerText.includes('cancel') ? 'Billing' : 'Technical',
        severity: isHighSeverity ? 'High' : 'Medium',
        emotion: lowerText.includes('angry') || lowerText.includes('refund') || lowerText.includes('critical') ? { emoji: '😡', label: 'Urgent/Critical' } : { emoji: '😟', label: 'Concerned' },
        summary: `SaaS Inquiry escalation: "${text.slice(0, 50)}..."`,
        status: 'Open',
        createdAt: new Date().toISOString(),
        messages: [{ id: 1, sender: 'user', text }]
      };

      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'ai',
        text: `I've analyzed the complexity of your request and escalated this to our 24/7 Priority Support concierge. An agent will be assigned within 60 seconds.`,
        isTicketPrevented: false
      }]);

      setActiveTicketPreview(newTicket);
      addTicket(newTicket);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white max-w-[1200px] mx-auto border-x border-slate-200 shadow-2xl overflow-hidden font-sans">
      <header className="px-8 py-5 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center justify-between z-10 sticky top-0 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-brand-500 shadow-lg shadow-indigo-500/30 flex items-center justify-center text-white font-black text-xl italic tracking-tighter">
             E
          </div>
          <div>
            <div className="flex items-center gap-2">
               <h1 className="font-bold text-slate-900 tracking-tight text-lg">EchoDesk AI</h1>
               <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-md border border-indigo-100 shadow-xs">Enterprise</span>
            </div>
            <p className="text-xs font-bold text-emerald-500 flex items-center gap-1.5 mt-0.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Neural Network Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')} className="rounded-xl border-slate-200">
             <LayoutDashboard size={16} className="mr-2" />
             Agent Login
           </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide bg-slate-50/20">
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <MessageBubble message={msg} />
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex justify-start items-center gap-2 text-slate-400 font-bold text-xs bg-white border border-slate-100 px-4 py-3 rounded-2xl shadow-sm"
          >
            <Sparkles size={14} className="text-brand-500 animate-pulse" />
            <span>AI is synthesizing intent engine...</span>
          </motion.div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>

      <div className="px-10 pb-8 bg-white border-t border-slate-100 shrink-0">
        <div className="max-w-4xl mx-auto -translate-y-1/2 relative z-30 pointer-events-none">
           <AnimatePresence>
             {activeTicketPreview && (
                <motion.div 
                  initial={{ opacity: 0, y: 40, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="pointer-events-auto"
                >
                   <TicketCard ticket={activeTicketPreview} />
                </motion.div>
             )}
           </AnimatePresence>
        </div>

        <form onSubmit={handleSend} className="relative flex items-center group max-w-4xl mx-auto -mt-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isTyping}
            placeholder="Describe your issue in detail for our AI engine..."
            className="w-full px-7 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] focus:outline-none focus:ring-8 focus:ring-brand-500/5 focus:border-brand-500/50 focus:bg-white transition-all text-base font-medium shadow-xl shadow-slate-200/40 group-hover:border-slate-200 pr-20"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="absolute right-3 p-3 text-white bg-slate-900 rounded-full hover:bg-brand-600 disabled:opacity-30 disabled:hover:bg-slate-900 transition-all shadow-lg active:scale-95"
          >
            <Zap size={22} fill="currentColor" />
          </button>
        </form>
        
        <div className="mt-4 flex items-center justify-center gap-6 text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
           <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> SOC2 Compliant</span>
           <span className="flex items-center gap-1.5"><Sparkles size={14} /> GPT-4o Powered</span>
           <span className="flex items-center gap-1.5"><Zap size={14} /> 99.9% Uptime</span>
        </div>
      </div>
    </div>
  );
}

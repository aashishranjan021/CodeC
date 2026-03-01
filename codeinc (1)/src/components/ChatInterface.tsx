import React, { useState, useRef, useEffect } from 'react';
import { Send, Plus, MessageSquare, Menu, X, Bot } from 'lucide-react';
import { Message } from './Message';
import { generateCCode } from '../services/ai';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'ai',
      content: "Hello! I'm **codeInC**. I can help you write, debug, and understand C programs. What would you like to code today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // Convert messages to history format for the API
      const history = messages.map(m => ({
        role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
        parts: [{ text: m.content }]
      }));

      const response = await generateCCode(userMessage, history);
      
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: "I'm sorry, I encountered an error connecting to the server. Please try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'ai',
      content: "Chat cleared. What C program can I help you with now?"
    }]);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-full w-full bg-[#343541] text-gray-100 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div 
        className={`fixed md:static inset-y-0 left-0 z-50 w-[260px] bg-[#202123] flex flex-col transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="p-2 flex-1 overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <button 
              onClick={clearChat}
              className="flex-1 flex items-center gap-3 px-3 py-3 text-sm text-white border border-white/20 rounded-md hover:bg-[#2A2B32] transition-colors"
            >
              <Plus size={16} />
              New chat
            </button>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-3 text-gray-400 hover:text-white border border-white/20 rounded-md hover:bg-[#2A2B32] transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase">Today</div>
            <button className="flex items-center gap-3 px-3 py-3 text-sm text-gray-100 bg-[#343541]/50 rounded-md overflow-hidden">
              <MessageSquare size={16} className="flex-shrink-0" />
              <span className="truncate">C Programming Help</span>
            </button>
          </div>
        </div>

        <div className="p-2 border-t border-white/20">
          <button className="flex items-center gap-3 px-3 py-3 w-full text-sm hover:bg-[#2A2B32] rounded-md transition-colors">
            <div className="w-5 h-5 bg-emerald-600 rounded-sm flex items-center justify-center text-[10px] font-bold">C</div>
            <span className="font-medium">codeInC Pro</span>
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative">
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-2 border-b border-white/10 md:hidden bg-[#343541] text-gray-200 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-gray-700 rounded-md">
            <Menu size={24} />
          </button>
          <span className="font-medium">codeInC</span>
          <button onClick={clearChat} className="p-2 hover:bg-gray-700 rounded-md">
            <Plus size={24} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
          <div className="flex flex-col pb-32">
            {messages.map((msg, idx) => (
              <Message key={idx} role={msg.role} content={msg.content} />
            ))}
            {isLoading && (
              <div className="w-full border-b border-black/10 dark:border-gray-900/50 bg-[#444654]">
                <div className="max-w-3xl mx-auto flex gap-4 p-4 md:py-6">
                  <div className="w-8 h-8 bg-emerald-500 rounded-sm flex items-center justify-center">
                    <Bot size={20} className="text-white animate-pulse" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#343541] via-[#343541] to-transparent pt-10 pb-6 px-4">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative flex items-end w-full p-3 bg-[#40414F] border border-black/10 dark:border-gray-900/50 rounded-xl shadow-xs overflow-hidden ring-offset-2 focus-within:ring-2 ring-emerald-500/50">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask for a C program..."
                className="w-full max-h-[200px] py-1 pl-1 pr-10 bg-transparent border-0 focus:ring-0 resize-none text-white placeholder-gray-400 outline-none"
                rows={1}
                style={{ minHeight: '24px' }}
              />
              <button
                onClick={() => handleSubmit()}
                disabled={!input.trim() || isLoading}
                className={`absolute right-3 bottom-3 p-1 rounded-md transition-colors ${
                  input.trim() && !isLoading 
                    ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
                    : 'bg-transparent text-gray-500 cursor-not-allowed'
                }`}
              >
                <Send size={16} />
              </button>
            </div>
            <div className="text-center mt-2 text-xs text-gray-400">
              codeInC can make mistakes. Consider checking important information.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

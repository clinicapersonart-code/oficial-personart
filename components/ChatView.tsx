import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message } from '../types';
import { streamChatResponse } from '../services/geminiService';

export const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'model', text: "Hello! I'm your Gemini-powered assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Create a temporary model message for streaming
    const tempId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: tempId, role: 'model', text: '' }]);

    try {
      // Prepare history for API
      // Filter out error messages or empty temporary states if needed
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      let currentText = '';
      
      await streamChatResponse(
        history, 
        userMsg.text, 
        (chunk) => {
          currentText += chunk;
          setMessages(prev => 
            prev.map(msg => 
              msg.id === tempId ? { ...msg, text: currentText } : msg
            )
          );
        }
      );

    } catch (err) {
      setMessages(prev => prev.map(msg => 
        msg.id === tempId 
          ? { ...msg, text: "I encountered an error processing your request.", isError: true } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages]);

  return (
    <div className="flex flex-col h-full bg-slate-950">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-200">Chat Session</h2>
            <p className="text-sm text-slate-500">Gemini 2.5 Flash</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.map((msg) => (
            <div 
                key={msg.id} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                <div className={`
                    max-w-[85%] md:max-w-[70%] p-4 rounded-2xl
                    ${msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-sm' 
                        : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700'}
                    ${msg.isError ? 'border-red-500 bg-red-900/20' : ''}
                `}>
                    <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                        {msg.text}
                    </p>
                    {msg.role === 'model' && msg.text === '' && !msg.isError && (
                        <div className="flex space-x-1 mt-2">
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                    )}
                </div>
            </div>
            ))}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-800 bg-slate-900">
            <form onSubmit={handleSubmit} className="flex gap-2 relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message..."
                    disabled={isLoading}
                    className="flex-1 bg-slate-800 text-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-slate-700 placeholder-slate-500 disabled:opacity-50"
                />
                <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   {isLoading ? '...' : 'Send'}
                </button>
            </form>
        </div>
    </div>
  );
};

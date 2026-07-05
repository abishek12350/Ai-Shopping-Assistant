/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../../store/chatStore';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { Send, Sparkles, RefreshCw, X, Mic, MicOff, MessageSquareCode, CircleDot } from 'lucide-react';

interface ChatPanelProps {
  onClose?: () => void;
}

export default function ChatPanel({ onClose }: ChatPanelProps) {
  const { messages, isAgentTyping, agentStatusText, sendMessage, clearChat } = useChatStore();
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to the bottom when messages or typing status updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAgentTyping, agentStatusText]);

  // Set up Web Speech API for voice dictation
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev + (prev ? ' ' : '') + transcript);
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Voice recognition is not supported in this browser. Try Chrome or Safari!');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isAgentTyping) return;

    const textToSend = input;
    setInput('');
    await sendMessage(textToSend);
  };

  const handleSelectQuickReply = async (reply: string) => {
    if (isAgentTyping) return;
    await sendMessage(reply);
  };

  return (
    <div className="flex flex-col h-full bg-white shadow-xl border-l border-gray-100 w-full text-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-indigo-50/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Sparkles size={16} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-sm text-gray-900 leading-none">AI Shopping Copilot</h3>
              <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
                <CircleDot size={8} className="fill-current animate-ping" />
                <span>ONLINE</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-0.5 font-mono">gemini-3.5-flash agent</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              if (confirm('Start a fresh shopping consultation? This clears your session.')) {
                clearChat();
              }
            }}
            title="Clear active session"
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-100 transition-all cursor-pointer"
          >
            <RefreshCw size={15} />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              title="Close chat panel"
              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-white rounded-lg border border-transparent hover:border-gray-100 transition-all cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-gray-400">
            <MessageSquareCode size={36} className="text-gray-300 mb-2.5 animate-bounce" />
            <h4 className="font-semibold text-sm text-gray-700 mb-1">Your Conversation Logs Are Clear</h4>
            <p className="text-xs max-w-xs">Ask me to suggest running shoes, compare gadgets, or check stocks in our store catalog!</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onSelectReply={handleSelectQuickReply}
              isLast={i === messages.length - 1}
            />
          ))
        )}

        {/* Dynamic Thinking/Typing Indicators */}
        {isAgentTyping && (
          <TypingIndicator statusText={agentStatusText} />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Footer */}
      <div className="p-3 border-t border-gray-100 bg-gray-50/50 flex flex-col gap-2">
        {/* Voice listening status banner */}
        {isListening && (
          <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100 rounded-lg py-1.5 px-3 animate-pulse">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
              </span>
              <span className="text-[10px] text-indigo-700 font-medium">Listening to speech input... speak clearly</span>
            </div>
            <button 
              onClick={() => recognitionRef.current?.stop()}
              className="text-[10px] font-bold text-indigo-600 hover:underline"
            >
              Cancel
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleVoiceInput}
            title={isListening ? "Stop listening" : "Speak to assistant"}
            className={`p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center border ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 text-white border-red-500 animate-pulse'
                : 'bg-white hover:bg-indigo-50 text-gray-500 hover:text-indigo-600 border-gray-200 hover:border-indigo-200'
            }`}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>

          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isAgentTyping}
              placeholder={isAgentTyping ? "Agent is formulating answer..." : "Ask me anything... (e.g. Find shoes)"}
              className="w-full text-xs sm:text-sm pl-3 pr-9 py-2.5 bg-white border border-gray-200 hover:border-gray-300 focus:border-indigo-500 rounded-xl outline-none transition-all disabled:opacity-60"
            />
            {input.trim() && (
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
              >
                <Send size={13} />
              </button>
            )}
          </div>
        </form>

        <p className="text-[9px] text-gray-400 text-center select-none font-mono">
          Powered by Gemini 3.5. Direct in-chat cart dispatch enabled.
        </p>
      </div>
    </div>
  );
}

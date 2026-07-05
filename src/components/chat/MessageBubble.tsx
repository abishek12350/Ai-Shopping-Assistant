/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Message } from '../../types';
import ProductCardInline from './ProductCardInline';
import QuickReplies from './QuickReplies';
import { Sparkles, Terminal, ChevronDown, ChevronUp, Clock, User } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  onSelectReply: (reply: string) => void;
  isLast: boolean;
  key?: string;
}

export default function MessageBubble({ message, onSelectReply, isLast }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [showThinking, setShowThinking] = useState(false);

  // Simple formatter to split text by paragraphs and list bullets
  const renderFormattedContent = (content: string) => {
    if (!content) return null;
    return content.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2"></div>;

      // Unordered list bullets
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        return (
          <li key={idx} className="ml-4 list-disc text-xs sm:text-sm text-gray-700 leading-relaxed mb-1">
            {trimmed.substring(1).trim()}
          </li>
        );
      }

      // Ordered list bullets
      if (/^\d+\./.test(trimmed)) {
        return (
          <li key={idx} className="ml-4 list-decimal text-xs sm:text-sm text-gray-700 leading-relaxed mb-1">
            {trimmed.replace(/^\d+\./, '').trim()}
          </li>
        );
      }

      return (
        <p key={idx} className="text-xs sm:text-sm text-gray-700 leading-relaxed mb-2">
          {line}
        </p>
      );
    });
  };

  return (
    <div className={`flex flex-col gap-1 w-full my-2 ${isUser ? 'items-end' : 'items-start'} text-gray-800`}>
      <div className={`flex items-start gap-2.5 max-w-[85%] sm:max-w-[75%] ${isUser ? 'flex-row-reverse' : ''}`}>
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
          isUser 
            ? 'bg-gray-100 border-gray-200 text-gray-600' 
            : 'bg-indigo-50 border-indigo-100 text-indigo-600'
        }`}>
          {isUser ? <User size={14} /> : <Sparkles size={14} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col rounded-2xl p-3.5 shadow-2xs ${
          isUser 
            ? 'bg-indigo-600 border border-indigo-500 text-white rounded-tr-xs' 
            : 'bg-white border border-gray-100 rounded-tl-xs'
        }`}>
          {/* Collapsible thought process/agent operations logs */}
          {!isUser && message.thinking && (
            <div className="mb-2.5 bg-gray-50 border border-gray-100 rounded-lg p-2 text-[10px] text-gray-500 font-mono w-full">
              <button
                onClick={() => setShowThinking(!showThinking)}
                className="flex items-center justify-between w-full hover:text-indigo-600 transition-colors text-left"
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Terminal size={11} className="text-gray-400" />
                  <span>AGENT OPERATIONS ({showThinking ? 'COLLAPSE' : 'EXPAND'})</span>
                </div>
                {showThinking ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>
              {showThinking && (
                <div className="mt-1.5 pt-1.5 border-t border-gray-100 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed text-gray-600 font-mono">
                  {message.thinking}
                </div>
              )}
            </div>
          )}

          {/* Text Content */}
          <div className="break-words">
            {isUser ? (
              <p className="text-xs sm:text-sm leading-relaxed">{message.content}</p>
            ) : (
              <div>{renderFormattedContent(message.content)}</div>
            )}
          </div>

          {/* Time & Role */}
          <div className={`flex items-center gap-1 text-[9px] mt-2 ${
            isUser ? 'text-indigo-200 justify-end' : 'text-gray-400'
          }`}>
            <Clock size={9} />
            <span>{message.timestamp}</span>
          </div>
        </div>
      </div>

      {/* Recommended Products (rendered inline inside chat bubble) */}
      {!isUser && message.products && message.products.length > 0 && (
        <div className="flex flex-col gap-2 w-full mt-1.5 pl-10">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Agent Recommendations:
          </span>
          <div className="grid grid-cols-1 gap-2 w-full max-w-lg">
            {message.products.map((p) => (
              <ProductCardInline key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Quick Replies / Chips (only show for the last assistant bubble) */}
      {!isUser && isLast && message.quickReplies && message.quickReplies.length > 0 && (
        <div className="w-full mt-2 pl-10 max-w-lg">
          <QuickReplies replies={message.quickReplies} onSelectReply={onSelectReply} />
        </div>
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { Message, Product } from '../types';

interface ChatState {
  messages: Message[];
  sessionId: string;
  isAgentTyping: boolean;
  agentStatusText: string;
  setSessionId: (id: string) => void;
  clearChat: () => void;
  sendMessage: (text: string) => Promise<void>;
  addSystemMessage: (text: string, products?: Product[]) => void;
}

// Helper to generate UUID-like session ID
const generateSessionId = () => {
  return 'sess_' + Math.random().toString(36).substring(2, 15);
};

export const useChatStore = create<ChatState>((set, get) => {
  // Try to load existing session and chat history
  const savedSession = localStorage.getItem('shop_session_id') || generateSessionId();
  localStorage.setItem('shop_session_id', savedSession);

  const savedHistory = localStorage.getItem(`shop_chat_history_${savedSession}`);
  const initialMessages: Message[] = savedHistory ? JSON.parse(savedHistory) : [
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I am your AI Shopping Assistant. I can help you find products, compare options, search by price or brand, check inventory, and even add items directly to your cart. What are you looking for today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickReplies: ['Show trending gadgets', 'Find summer shoes under $80', 'Gifts for developers'],
    },
  ];

  const saveHistory = (messages: Message[]) => {
    localStorage.setItem(`shop_chat_history_${get().sessionId}`, JSON.stringify(messages));
  };

  return {
    messages: initialMessages,
    sessionId: savedSession,
    isAgentTyping: false,
    agentStatusText: '',

    setSessionId: (sessionId) => {
      set({ sessionId });
      localStorage.setItem('shop_session_id', sessionId);
      const savedHistory = localStorage.getItem(`shop_chat_history_${sessionId}`);
      if (savedHistory) {
        set({ messages: JSON.parse(savedHistory) });
      } else {
        set({ messages: [] });
      }
    },

    clearChat: () => {
      const emptyMsg: Message = {
        id: 'welcome_' + Date.now(),
        role: 'assistant',
        content: "I've started a fresh shopping session. Let me know what you need!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickReplies: ['Show trending gadgets', 'Find summer shoes under $80', 'Gifts for developers'],
      };
      set({ messages: [emptyMsg] });
      saveHistory([emptyMsg]);
    },

    addSystemMessage: (text, products) => {
      const messages = [...get().messages];
      messages.push({
        id: 'sys_' + Date.now(),
        role: 'assistant',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        products,
      });
      set({ messages });
      saveHistory(messages);
    },

    sendMessage: async (text) => {
      if (!text.trim()) return;

      const userMsg: Message = {
        id: 'user_' + Date.now(),
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const updatedMessages = [...get().messages, userMsg];
      set({ messages: updatedMessages, isAgentTyping: true, agentStatusText: 'Connecting to agent...' });
      saveHistory(updatedMessages);

      const assistantMsgId = 'assistant_' + Date.now();
      const assistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        thinking: '',
      };

      // Temporarily append the empty assistant bubble
      set({ messages: [...updatedMessages, assistantMsg] });

      const userStr = localStorage.getItem('shop_user');
      const userId = userStr ? JSON.parse(userStr).id : 'guest_user';

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            session_id: get().sessionId,
            user_id: userId,
            message: text,
          }),
        });

        if (!response.body) {
          throw new Error('No readable stream returned from chat endpoint');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        set({ agentStatusText: 'Thinking...' });

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep remainder in buffer

          for (const line of lines) {
            if (!line.trim()) continue;

            try {
              const data = JSON.parse(line);

              // Update the assistant message progressively based on the chunk type
              set((state) => {
                const messagesCopy = [...state.messages];
                const msgIndex = messagesCopy.findIndex((m) => m.id === assistantMsgId);
                if (msgIndex === -1) return {};

                const targetMsg = { ...messagesCopy[msgIndex] };

                if (data.type === 'thinking' && data.text) {
                  targetMsg.thinking = (targetMsg.thinking || '') + data.text;
                  return {
                    messages: messagesCopy,
                    agentStatusText: data.status || 'Searching products...',
                  };
                } else if (data.type === 'chunk' && data.text) {
                  targetMsg.content = (targetMsg.content || '') + data.text;
                  messagesCopy[msgIndex] = targetMsg;
                  return { messages: messagesCopy, agentStatusText: '' };
                } else if (data.type === 'products' && data.data) {
                  targetMsg.products = [...(targetMsg.products || []), ...data.data];
                  messagesCopy[msgIndex] = targetMsg;
                  return { messages: messagesCopy };
                } else if (data.type === 'quickReplies' && data.data) {
                  targetMsg.quickReplies = data.data;
                  messagesCopy[msgIndex] = targetMsg;
                  return { messages: messagesCopy };
                }

                return {};
              });
            } catch (e) {
              console.warn('Could not parse SSE JSON line:', line, e);
            }
          }
        }

        // Finalize
        set({ isAgentTyping: false, agentStatusText: '' });
        saveHistory(get().messages);

      } catch (error) {
        console.error('Error in chat streaming:', error);
        set((state) => {
          const messagesCopy = [...state.messages];
          const msgIndex = messagesCopy.findIndex((m) => m.id === assistantMsgId);
          if (msgIndex !== -1) {
            messagesCopy[msgIndex].content = "Sorry, I ran into an error connecting to my shopping brain. Please try again in a moment!";
          }
          return { messages: messagesCopy, isAgentTyping: false, agentStatusText: '' };
        });
        saveHistory(get().messages);
      }
    },
  };
});

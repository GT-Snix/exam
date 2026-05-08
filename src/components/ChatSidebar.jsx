/* ========================================
   Chat Sidebar Component
   AI Assistant powered by Mistral
   ======================================== */

import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/store';
import { buildContext, buildPrompt } from '../ai/contextBuilder';
import { askAI } from '../ai/mistralService';

const SUGGESTIONS = [
  'Where is the ISS right now?',
  'How fast is the ISS going?',
  'What\'s the latest space news?',
  'What is the average ISS speed?',
];

function formatTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function ChatSidebar() {
  const { state, actions } = useStore();
  const { messages, isTyping, error } = state.chat;
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '42px';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  async function handleSend(question) {
    const q = (question || input).trim();
    if (!q) return;

    setInput('');

    // Add user message
    actions.addChatMessage({
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    });

    // Set typing indicator
    actions.setChatTyping(true);

    try {
      // Build context from current state
      const context = buildContext(state.iss, state.news);
      const prompt = buildPrompt(q, context);

      // Call AI
      const response = await askAI(prompt);

      // Add AI response
      actions.addChatMessage({
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      let errorMsg = 'AI service unavailable. Please try again.';

      if (err.message === 'AI_TOKEN_MISSING') {
        errorMsg = 'Please set your Hugging Face API token in the .env file (VITE_AI_TOKEN).';
      } else if (err.message === 'MODEL_LOADING') {
        errorMsg = 'The AI model is loading. Please wait a moment and try again.';
      }

      actions.addChatMessage({
        role: 'assistant',
        content: errorMsg,
        timestamp: new Date().toISOString(),
      });
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="sidebar" id="chat-sidebar">
      <div className="panel-header">
        <span className="panel-title">
          <span className="icon">🤖</span> Mission AI
        </span>
        <span className="panel-badge live">MISTRAL</span>
      </div>

      {/* Suggestion chips */}
      {messages.length === 0 && (
        <div className="suggestions">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="suggestion-chip"
              onClick={() => handleSend(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="chat-messages" id="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state" style={{ marginTop: 'auto', marginBottom: 'auto' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🛰️</div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Mission AI Assistant</div>
            <div style={{ fontSize: '0.75rem' }}>
              Ask questions about the ISS position, speed, or latest space news
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role}`}>
            <div className="chat-avatar">
              {msg.role === 'assistant' ? '🤖' : '👤'}
            </div>
            <div>
              <div className="chat-bubble">{msg.content}</div>
              <div className="chat-time">{formatTime(new Date(msg.timestamp))}</div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="chat-message assistant">
            <div className="chat-avatar">🤖</div>
            <div className="chat-bubble">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <textarea
            ref={textareaRef}
            id="chat-input"
            placeholder="Ask about the ISS..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="chat-send-btn"
            id="chat-send-btn"
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

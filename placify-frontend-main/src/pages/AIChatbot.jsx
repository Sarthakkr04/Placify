import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_BASE_URL as API } from '../api/config';
import './AIChatbot.css';

const WELCOME = {
  id: 0,
  role: 'bot',
  text: "👋 Hi! I'm **Placify AI** — your placement assistant.\n\nI can help you with salary breakdowns, company insights, interview questions, resume tips, and more.\n\nWhat would you like to know?",
  quickReplies: ['Decode salary 1500000', 'Tell me about Google', 'Interview questions for SDE', 'Resume tips', 'Placement tips'],
};

const DIFF_COLOR = { EASY: '#059669', MEDIUM: '#d97706', HARD: '#dc2626' };
const ROUND_ICON = { HR: '🤝', TECHNICAL: '💻', SYSTEM_DESIGN: '🏗️', MACHINE_CODING: '⌨️', BEHAVIORAL: '🧠', MANAGERIAL: '📊' };

export default function AIChatbot() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const { token } = useAuth();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { id: Date.now(), role: 'user', text: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await axios.post(`${API}/api/chatbot/message`,
        { message: msg },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res.data;
      const botMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: data.text,
        quickReplies: data.quickReplies || [],
        type: data.type,
        questions: data.questions,
        company: data.company,
        salaryData: data.data,
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'bot',
        text: '⚠️ Something went wrong. Please try again.',
        quickReplies: ['Resume tips', 'Interview questions', 'Decode salary 1500000'],
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => setMessages([WELCOME]);

  return (
    <div className="cb-root">
      {/* Header */}
      <div className="cb-header">
        <div className="cb-header-left">
          <div className="cb-avatar-wrap">
            <div className="cb-bot-avatar">🤖</div>
            <span className="cb-online-dot" />
          </div>
          <div>
            <h2 className="cb-title">Placify AI</h2>
            <p className="cb-status">Always online · Placement assistant</p>
          </div>
        </div>
        <button className="cb-clear-btn" onClick={clearChat} title="Clear chat">🗑️</button>
      </div>

      {/* Messages */}
      <div className="cb-messages">
        {messages.map((msg) => (
          <Message key={msg.id} msg={msg} onQuickReply={send} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="cb-input-area">
        <textarea
          ref={inputRef}
          className="cb-input"
          placeholder="Ask me anything... (e.g. decode salary 2500000)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
        />
        <button
          className="cb-send-btn"
          onClick={() => send()}
          disabled={!input.trim() || loading}
        >
          {loading ? <span className="cb-spin">⟳</span> : '➤'}
        </button>
      </div>
    </div>
  );
}

/* ─── Message ──────────────────────────────────────────────── */
function Message({ msg, onQuickReply }) {
  const isBot = msg.role === 'bot';

  return (
    <div className={`cb-msg-row ${isBot ? 'cb-msg-row--bot' : 'cb-msg-row--user'}`}>
      {isBot && <div className="cb-bot-icon">🤖</div>}

      <div className={`cb-bubble ${isBot ? 'cb-bubble--bot' : 'cb-bubble--user'}`}>
        {/* Text with markdown-like formatting */}
        <MessageText text={msg.text} />

        {/* Interview questions card */}
        {msg.type === 'questions' && msg.questions?.length > 0 && (
          <div className="cb-questions">
            {msg.questions.map((q, i) => (
              <div key={i} className="cb-q-card">
                <div className="cb-q-header">
                  <span className="cb-q-num">{i + 1}</span>
                  <span className="cb-q-round">{ROUND_ICON[q.roundType] || '❓'} {q.roundType?.replace('_', ' ')}</span>
                  <span className="cb-q-diff" style={{ color: DIFF_COLOR[q.difficulty] || '#374151' }}>{q.difficulty}</span>
                </div>
                <p className="cb-q-text">{q.question}</p>
                {q.answer && (
                  <details className="cb-q-answer">
                    <summary>View Answer</summary>
                    <p>{q.answer}</p>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Quick replies */}
        {isBot && msg.quickReplies?.length > 0 && (
          <div className="cb-quick-replies">
            {msg.quickReplies.map((qr, i) => (
              <button key={i} className="cb-qr-btn" onClick={() => onQuickReply(qr)}>
                {qr}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Markdown-like text renderer ─────────────────────────── */
function MessageText({ text }) {
  if (!text) return null;

  const lines = text.split('\n');
  return (
    <div className="cb-text">
      {lines.map((line, i) => {
        if (!line.trim()) return <br key={i} />;

        // Bold: **text**
        const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j}>{part.slice(2, -2)}</strong>;
          }
          // Italic: _text_
          const italicParts = part.split(/(_[^_]+_)/g).map((p, k) => {
            if (p.startsWith('_') && p.endsWith('_')) {
              return <em key={k}>{p.slice(1, -1)}</em>;
            }
            return p;
          });
          return <span key={j}>{italicParts}</span>;
        });

        return <p key={i} className="cb-line">{parts}</p>;
      })}
    </div>
  );
}

/* ─── Typing indicator ─────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="cb-msg-row cb-msg-row--bot">
      <div className="cb-bot-icon">🤖</div>
      <div className="cb-bubble cb-bubble--bot cb-typing">
        <span /><span /><span />
      </div>
    </div>
  );
}

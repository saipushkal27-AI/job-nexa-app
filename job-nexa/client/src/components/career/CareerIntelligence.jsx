import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, User, DollarSign, Award } from 'lucide-react';
import { sendCareerChatMessage, getSalaryBenchmarks } from '../../utils/api.js';
import InterviewPrep from '../interview/InterviewPrep.jsx';

function renderInlineBold(text) {
  const parts = String(text || '').split(/\*\*(.+?)\*\*/g);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? <strong key={idx} className="font-bold premium-text-primary">{part}</strong> : part
  );
}

export default function CareerIntelligence() {
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! Ask me anything about **IT jobs, fresher career paths, internships, technical project improvements, or interview prep**.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestedFollowUps, setSuggestedFollowUps] = useState([
    'Which fresher IT roles suit Python, C, and SQL?',
    'What missing skills should I learn next?',
    'How should I explain my academic projects in an interview?',
    'What are realistic fresher IT salary ranges?'
  ]);
  const [salaries, setSalaries] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    getSalaryBenchmarks().then(res => {
      if (res.benchmarks) setSalaries(res.benchmarks);
    }).catch(() => {});
  }, []);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const newHistory = [
      ...messages,
      { role: 'user', content: text, timestamp: new Date().toISOString() }
    ];
    setMessages(newHistory);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await sendCareerChatMessage(newHistory);
      if (res.message) {
        setMessages([...newHistory, res.message]);
        if (res.suggestedFollowUps?.length > 0) setSuggestedFollowUps(res.suggestedFollowUps);
      }
    } catch {
      setMessages([
        ...newHistory,
        { role: 'assistant', content: 'Unable to reach AI Assistant right now. Please try again.', timestamp: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="premium-banner rounded-2xl p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F7F9FC]">AI IT Career &amp; Interview Assistant</h1>
          <p className="text-xs sm:text-sm text-[#DCE3ED] mt-1">
            Guidance for software engineering, AI/data, cybersecurity, cloud, internships, and fresher interviews.
          </p>
        </div>

        <div className="flex gap-1 bg-[#0B1220]/70 border border-white/15 p-1 rounded-xl text-xs font-bold shrink-0">
          {[
            { id: 'chat', label: 'AI Chat Advisor', icon: Bot },
            { id: 'interview', label: 'Mock Interview', icon: Award },
            { id: 'salaries', label: 'IT Salaries', icon: DollarSign }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition ${
                  activeTab === tab.id ? 'bg-[#315EF4] text-white' : 'text-[#DCE3ED] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'chat' && (
        <div className="premium-card rounded-2xl overflow-hidden flex flex-col h-[580px]">
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-[#315EF4] text-white' : 'bg-[#0B1220] text-white border border-white/15'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-[#315EF4] text-white rounded-tr-none'
                    : 'premium-subtle premium-text-secondary rounded-tl-none'
                }`}>
                  {msg.role === 'user' ? msg.content : renderInlineBold(msg.content)}
                </div>
              </div>
            ))}
            {loading && <p className="text-xs premium-text-muted italic">Thinking...</p>}
            <div ref={messagesEndRef} />
          </div>

          <div
            className="px-6 py-2.5 premium-subtle flex flex-wrap gap-1.5"
            style={{ borderLeft: 'none', borderRight: 'none' }}
          >
            {suggestedFollowUps.map((f, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendMessage(f)}
                className="text-[11px] px-2.5 py-1 rounded-lg btn-secondary cursor-pointer"
              >
                {f}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="p-4 flex gap-2"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about fresher IT roles, missing skills, projects, or interviews..."
              className="flex-1 premium-input rounded-xl px-3.5 py-2.5 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="px-5 py-2.5 btn-royal rounded-xl font-bold text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      )}

      {activeTab === 'interview' && <InterviewPrep />}

      {activeTab === 'salaries' && (
        <div className="premium-card rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold premium-text-primary">Private-Sector IT Compensation Reference</h2>
            <p className="text-xs premium-text-muted">Indicative compensation ranges for software, cloud, cybersecurity, and AI/data roles.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="premium-subtle uppercase text-[10px]">
                  <th className="p-3">IT Role</th>
                  <th className="p-3">US Market</th>
                  <th className="p-3">India Range</th>
                  <th className="p-3">Demand</th>
                  <th className="p-3">Key Skills</th>
                </tr>
              </thead>
              <tbody>
                {salaries.map((s, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td className="p-3 font-bold premium-text-primary">{s.role}</td>
                    <td className="p-3 text-[#16A36A] font-semibold">
                      {s.usMin ? `$${s.usMin.toLocaleString()} – $${s.usMax.toLocaleString()}` : '—'}
                    </td>
                    <td className="p-3 premium-text-link font-semibold">₹{s.inMinLakhs} – ₹{s.inMaxLakhs} LPA</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold badge-brand">
                        {s.demand}
                      </span>
                    </td>
                    <td className="p-3 premium-text-muted">{(s.topSkills || []).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

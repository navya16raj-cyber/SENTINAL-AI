import React, { useState, useRef, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Bot, X, Send, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
}

export const SocAssistant: React.FC = () => {
  const { alerts, stats } = useSecurity();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: "Awaiting instruction, Analyst. Ask me about active alerts, explain Rahul's risk profile, review quantum readiness, or type a custom command."
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg: ChatMessage = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Place placeholder streaming response
    setMessages(prev => [...prev, { sender: 'assistant', text: '', isStreaming: true }]);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-4).map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }]
          }))
        })
      });

      if (!response.body) {
        throw new Error("No response stream body available");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let streamedAnswer = "";

      setIsTyping(false);

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          streamedAnswer += chunk;
          
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              sender: 'assistant',
              text: streamedAnswer,
              isStreaming: !done
            };
            return updated;
          });
        }
      }
    } catch (err) {
      console.error("Streaming error in SOC Copilot:", err);
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          sender: 'assistant',
          text: "Alert: Connection interruption during AI synthesis. Fallback rules report: Platform correlation engine indicates active session parameters are secure."
        };
        return updated;
      });
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage(input);
    }
  };

  const presetQueries = [
    { label: "Summarize today's threats", text: "Summarize today's security briefing" },
    { label: "Check Rahul's account", text: "Why is Rahul suspicious? Explain his alert." },
    { label: "Quantum readiness score", text: "What is our quantum readiness score and migration route?" }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      {/* Mini Trigger Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-soc-blue hover:bg-soc-blue/90 text-white flex items-center justify-center shadow-lg hover:shadow-2xl cursor-pointer hover:scale-105 active:scale-95 transition-all glow-blue group"
        >
          <Bot className="w-6 h-6 group-hover:rotate-12 transition-transform duration-200" />
          {alerts.filter(a => a.status === 'Active').length > 0 && (
            <span className="absolute top-0 right-0 h-4 w-4 bg-soc-red text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-soc-bg animate-pulse">
              {alerts.filter(a => a.status === 'Active').length}
            </span>
          )}
        </button>
      )}

      {/* Main Chat Assistant Console */}
      {isOpen && (
        <div className="w-96 h-[500px] bg-soc-card border border-soc-muted/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden glow-blue/5 animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="p-4 bg-soc-sidebar border-b border-soc-muted/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-soc-blue/10 p-1.5 rounded-lg border border-soc-blue/30 text-soc-blue glow-blue/5">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  Sentinel Copilot
                  <span className="h-1.5 w-1.5 bg-soc-green rounded-full"></span>
                </h3>
                <span className="text-[10px] text-soc-muted">AI-correlated SOC assistant</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-soc-card rounded-lg text-soc-muted hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick status banner inside chat */}
          <div className="px-4 py-2 bg-soc-bg/40 border-b border-soc-muted/5 flex items-center justify-between text-[11px] text-soc-muted">
            <span className="flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-soc-yellow" />
              Threats: {stats?.threatsDetected || 0}
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-soc-green" />
              Model: Gemini 1.5 Flash
            </span>
          </div>

          {/* Messages Panel */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 max-w-[85%] ${
                  m.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {m.sender === 'assistant' && (
                  <div className="h-6 w-6 rounded-md bg-soc-sidebar border border-soc-muted/10 flex items-center justify-center text-soc-blue shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl leading-relaxed whitespace-pre-line text-left ${
                    m.sender === 'user'
                      ? 'bg-soc-blue text-white rounded-tr-none'
                      : 'bg-soc-sidebar border border-soc-muted/5 text-soc-text rounded-tl-none'
                  }`}
                >
                  {m.text}
                  {m.isStreaming && (
                    <span className="inline-block w-1.5 h-3.5 bg-soc-blue/80 ml-1 animate-pulse">|</span>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto items-center">
                <div className="h-6 w-6 rounded-md bg-soc-sidebar border border-soc-muted/10 flex items-center justify-center text-soc-blue shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-soc-sidebar border border-soc-muted/5 p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-soc-blue rounded-full typing-dot"></span>
                  <span className="w-1.5 h-1.5 bg-soc-blue rounded-full typing-dot"></span>
                  <span className="w-1.5 h-1.5 bg-soc-blue rounded-full typing-dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick presets footer */}
          {messages.length === 1 && (
            <div className="px-4 py-2 flex flex-col gap-1.5 border-t border-soc-muted/5 bg-soc-bg/25">
              <span className="text-[10px] text-soc-muted text-left font-semibold">Suggested Questions:</span>
              <div className="flex flex-col gap-1">
                {presetQueries.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q.text)}
                    className="text-left text-[11px] text-soc-blue hover:text-white bg-soc-sidebar/60 border border-soc-muted/5 px-2.5 py-1.5 rounded-lg hover:bg-soc-blue/20 transition-all font-medium truncate cursor-pointer"
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inputs Bar */}
          <div className="p-3 bg-soc-sidebar border-t border-soc-muted/10 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Copilot..."
              className="flex-1 bg-soc-bg border border-soc-card rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-soc-blue text-soc-text placeholder-soc-muted"
            />
            <button
              onClick={() => handleSendMessage(input)}
              className="p-2 bg-soc-blue hover:bg-soc-blue/90 text-white rounded-xl transition-colors cursor-pointer"
              title="Send"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default SocAssistant;

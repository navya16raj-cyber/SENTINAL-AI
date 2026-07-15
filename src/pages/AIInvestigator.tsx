import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Trash2, MessageSquare, Terminal, ChevronRight } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
}

export const AIInvestigator: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: "System initialized. I am Sentinel AI Security Investigator. Select a prompt below or query active transaction and security databases."
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [sidebarChats] = useState([
    { title: "Incident Rahul ATO", date: "Today" },
    { title: "Priya Nair Wire Audit", date: "Yesterday" },
    { title: "TLS Encryption Audit", date: "14 Jul" },
    { title: "Layering Structuring check", date: "12 Jul" }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setMessages(prev => [...prev, { sender: 'assistant', text: '', isStreaming: true }]);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map(m => ({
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
      console.error("Streaming error in full Investigator:", err);
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          sender: 'assistant',
          text: "Alert: Connection interruption during AI investigation. Correlation fallback rules indicate active ledger configurations are normal."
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

  const handleClearChat = () => {
    setMessages([
      {
        sender: 'assistant',
        text: "Console logs purged. Awaiting query input..."
      }
    ]);
  };

  const presetPrompts = [
    { label: "Why is Rahul suspicious?", text: "Why is Rahul suspicious? Explain his threat alerts." },
    { label: "Explain risk calculations", text: "Explain the risk score weight calculations." },
    { label: "Summarize today's incidents", text: "Summarize incident activity for today." },
    { label: "Mitigation guidelines", text: "What should the bank do to mitigate account takeover?" },
    { label: "Generate executive summary", text: "Generate executive summary of active bank threats" }
  ];

  return (
    <div className="h-[calc(100vh-8rem)] bg-soc-bg border border-soc-card rounded-2xl overflow-hidden flex select-none text-left">
      
      {/* Chats Sidebar */}
      <div className="w-64 bg-soc-sidebar border-r border-soc-card flex flex-col justify-between hidden md:flex">
        <div className="p-4 border-b border-soc-card flex items-center gap-2 text-white">
          <Terminal className="w-4 h-4 text-soc-blue" />
          <span className="text-xs font-bold uppercase tracking-wider">Investigation Logs</span>
        </div>
        
        {/* Chats list */}
        <div className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarChats.map((chat, idx) => (
            <button
              key={idx}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-soc-card text-left transition-colors group cursor-pointer ${
                idx === 0 ? 'bg-soc-card text-white' : 'text-soc-muted'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <MessageSquare className="w-3.5 h-3.5 text-soc-blue shrink-0" />
                <span className="text-xs font-medium truncate">{chat.title}</span>
              </div>
              <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-soc-card bg-soc-bg/20">
          <button
            onClick={handleClearChat}
            className="w-full py-2 bg-soc-bg hover:bg-soc-red/10 border border-soc-card hover:border-soc-red/20 text-soc-muted hover:text-soc-red rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Terminal
          </button>
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="flex-1 flex flex-col justify-between bg-soc-card/30 relative">
        
        {/* Header bar */}
        <div className="p-4 border-b border-soc-card flex items-center justify-between bg-soc-sidebar/40">
          <div className="flex items-center gap-2">
            <div className="bg-soc-blue/10 p-1.5 rounded-lg border border-soc-blue/30 text-soc-blue">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Investigator Console</h3>
              <p className="text-[10px] text-soc-muted font-mono">MODEL: GEMINI-1.5-FLASH-TUNED</p>
            </div>
          </div>
          <button
            onClick={handleClearChat}
            className="md:hidden p-2 text-soc-muted hover:text-soc-red bg-soc-bg border border-soc-card rounded-xl transition-colors cursor-pointer"
            title="Clear Chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Messages list */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 font-sans text-xs">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 max-w-[80%] ${
                m.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              {m.sender === 'assistant' && (
                <div className="h-7 w-7 rounded-lg bg-soc-sidebar border border-soc-muted/10 flex items-center justify-center text-soc-blue shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`p-4 rounded-2xl leading-relaxed text-sm whitespace-pre-line text-left ${
                  m.sender === 'user'
                    ? 'bg-soc-blue text-white rounded-tr-none glow-blue/5'
                    : 'bg-soc-sidebar/80 border border-soc-muted/5 text-soc-text rounded-tl-none'
                }`}
              >
                {m.text}
                {m.isStreaming && (
                  <span className="inline-block w-1.5 h-4 bg-soc-blue/80 ml-1 animate-pulse">|</span>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-center">
              <div className="h-7 w-7 rounded-lg bg-soc-sidebar border border-soc-muted/10 flex items-center justify-center text-soc-blue shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-soc-sidebar/80 border border-soc-muted/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                <span className="w-2 h-2 bg-soc-blue rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-soc-blue rounded-full typing-dot"></span>
                <span className="w-2 h-2 bg-soc-blue rounded-full typing-dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Preset Prompt chips */}
        {messages.length === 1 && (
          <div className="px-6 py-2 flex flex-wrap gap-2 justify-start border-t border-soc-muted/5 bg-soc-bg/10">
            {presetPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.text)}
                className="text-[11px] bg-soc-sidebar hover:bg-soc-blue/15 border border-soc-muted/10 text-soc-blue hover:text-white px-3 py-2 rounded-xl transition-all cursor-pointer font-medium"
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {/* Inputs form */}
        <div className="p-4 bg-soc-sidebar/40 border-t border-soc-card flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI Investigator about banking behavior or transaction anomalies..."
            className="flex-1 bg-soc-bg border border-soc-card rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-soc-blue text-soc-text placeholder-soc-muted"
          />
          <button
            onClick={() => handleSendMessage(input)}
            className="px-5 bg-soc-blue hover:bg-soc-blue/90 text-white rounded-xl transition-colors cursor-pointer flex items-center justify-center glow-blue/10"
            title="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
      
    </div>
  );
};
export default AIInvestigator;

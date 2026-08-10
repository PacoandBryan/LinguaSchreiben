import React, { useState } from 'react';
import { X, Copy, Check, Server, Terminal, Layers, HelpCircle, Shield } from 'lucide-react';

export default function McpSettingsModal({ isOpen, onClose }) {
  const [copiedSection, setCopiedSection] = useState(null);

  if (!isOpen) return null;

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const claudeConfig = `{
  "mcpServers": {
    "schreibfluss": {
      "command": "/Applications/SchreibFluss.app/Contents/MacOS/schreibfluss",
      "args": ["--mcp"],
      "env": {
        "SCHREI_VAULT_DIR": "~/Documents/SchreibFlussVault"
      }
    }
  }
}`;

  const cursorConfig = `{
  "type": "sse",
  "url": "http://127.0.0.1:8080/sse"
}`;

  const customClientConfig = `// Standard Server-Sent Events Connection Setup
const eventSource = new EventSource("http://127.0.0.1:8080/sse");

eventSource.addEventListener("endpoint", (event) => {
  console.log("Client-to-Server Message POST URL:", event.data);
});

eventSource.addEventListener("message", (event) => {
  const response = JSON.parse(event.data);
  console.log("Received MCP Response:", response);
});`;

  return (
    <div className="fixed inset-0 bg-[#04060a]/80 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      {/* Central Glassmorphic frame */}
      <div className="w-full max-w-2xl bg-slate-900/40 border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh] backdrop-blur-2xl">

        {/* Subtle top glow bar */}
        <div className="h-1 bg-gradient-to-r from-amber-500 via-violet-500 to-sapphire-500 w-full shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
          <div className="flex items-center space-x-2.5">
            <Server className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider">Local MCP Server Settings</h2>
              <p className="text-[10px] text-slate-400">Expose SchreibFluss capabilities safely without external API keys</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 rounded-full text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Status Panel */}
          <div className="grid grid-cols-2 gap-4">

            {/* SSE Server Card */}
            <div className="bg-white/2 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black tracking-wider text-slate-200">SSE ENDPOINT</span>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold tracking-widest uppercase animate-pulse">
                  ONLINE
                </span>
              </div>
              <div>
                <p className="text-xs font-mono text-slate-300 select-all bg-slate-950/40 p-2 rounded border border-white/2">
                  http://127.0.0.1:8080/sse
                </p>
                <span className="text-[9px] text-slate-400 mt-1 block">Best suited for Cursor & web-based tools</span>
              </div>
            </div>

            {/* Stdio Server Card */}
            <div className="bg-white/2 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-violet-400" />
                  <span className="text-xs font-black tracking-wider text-slate-200">STDIO STREAM</span>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 font-bold tracking-widest uppercase">
                  ACTIVE
                </span>
              </div>
              <div>
                <p className="text-xs font-mono text-slate-300 select-all bg-slate-950/40 p-2 rounded border border-white/2 truncate">
                  standard input / output (stdin/stdout)
                </p>
                <span className="text-[9px] text-slate-400 mt-1 block">Best suited for Claude Desktop & IDEs</span>
              </div>
            </div>

          </div>

          {/* Sandboxing Safety Shield Banner */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-start space-x-3">
            <Shield className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider">Strict Sandbox Sandboxing</h4>
              <p className="text-[10px] text-slate-300 leading-relaxed mt-1">
                The embedded MCP server is locked under enterprise-grade sandbox controls. It strictly restricts file read, write, and directory actions to your active draft folder at <code className="font-mono bg-slate-950/40 text-amber-300 px-1 py-0.5 rounded">~/Documents/SchreibFlussVault/</code>. Any external directory traversal or process calls will be hard-rejected instantly.
              </p>
            </div>
          </div>

          {/* Configuration Code Blocks */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center space-x-1.5">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>One-Click IDE Configuration Snippets</span>
            </h3>

            {/* Claude Desktop Config */}
            <div className="bg-white/2 border border-white/5 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/20 border-b border-white/5">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Claude Desktop Configuration (claude_desktop_config.json)</span>
                <button
                  onClick={() => handleCopy(claudeConfig, 'claude')}
                  className="flex items-center space-x-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {copiedSection === 'claude' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CONFIG</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono text-slate-300 bg-slate-950/60 overflow-x-auto leading-relaxed">
                {claudeConfig}
              </pre>
            </div>

            {/* Cursor Config */}
            <div className="bg-white/2 border border-white/5 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/20 border-b border-white/5">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Cursor IDE Integration (SSE Mode)</span>
                <button
                  onClick={() => handleCopy(cursorConfig, 'cursor')}
                  className="flex items-center space-x-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {copiedSection === 'cursor' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CONFIG</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono text-slate-300 bg-slate-950/60 overflow-x-auto leading-relaxed">
                {cursorConfig}
              </pre>
            </div>

            {/* SSE Client JS Code */}
            <div className="bg-white/2 border border-white/5 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/20 border-b border-white/5">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">Custom Web/Node JS Integration code</span>
                <button
                  onClick={() => handleCopy(customClientConfig, 'client')}
                  className="flex items-center space-x-1 text-[10px] font-bold text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {copiedSection === 'client' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY CONFIG</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono text-slate-300 bg-slate-950/60 overflow-x-auto leading-relaxed">
                {customClientConfig}
              </pre>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950/30 border-t border-white/5 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-slate-200 rounded-full text-xs font-black tracking-wide border border-white/5 transition-all active:scale-95"
          >
            FERTIG (CLOSE)
          </button>
        </div>

      </div>
    </div>
  );
}

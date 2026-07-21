import { useState, useRef, useEffect } from 'react';
import { Send, X, Minimize2, Maximize2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { AppId, ChatMessage } from '../types';
import { useWorkspace } from '../workspace/WorkspaceStore';
import { respond } from '../workspace/responder';

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleMinimize: () => void;
  isMinimized: boolean;
  currentApp: string | null;
}

// How long the typing indicator shows before the scripted reply lands. Purely
// cosmetic — nothing is actually running — tuned to feel like Devin working.
const RESPONSE_DELAY_MS = 10_000;

export function ChatPanel({
  isOpen,
  onClose,
  onToggleMinimize,
  isMinimized,
  currentApp,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { proposePatch, applyPatch, revertPatch, effectiveSource } = useWorkspace();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isMinimized]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || !currentApp) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date().toISOString() },
    ]);
    setInput('');
    setIsTyping(true);

    // Scripted responder — see src/workspace/responder.ts.
    window.setTimeout(() => {
      const result = respond(currentApp as AppId, text, effectiveSource);

      // One id shared by the store patch and the chat card, so the card's Apply
      // button can drive the real patch (and the preview) rather than just
      // flipping its own label.
      const patchId = `chat-${Date.now()}`;

      if (result.patch) {
        proposePatch({
          id: patchId,
          path: result.patch.path,
          appId: result.patch.appId,
          summary: result.patch.summary,
          draft: result.patch.draft,
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: result.reply,
          timestamp: new Date().toISOString(),
          codeChanges: result.patch
            ? [
                {
                  id: patchId,
                  file: result.patch.path,
                  description: result.patch.summary,
                  before: '',
                  after: '',
                  status: 'pending' as const,
                },
              ]
            : undefined,
        },
      ]);
      setIsTyping(false);
    }, RESPONSE_DELAY_MS);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const setChangeStatus = (changeId: string, status: 'applied' | 'rejected') => {
    // Drive the real patch so the preview updates — the card and the store
    // patch share an id (see handleSend). Then reflect it on the card.
    if (status === 'applied') applyPatch(changeId);
    else revertPatch(changeId);

    setMessages((prev) =>
      prev.map((msg) => ({
        ...msg,
        codeChanges: msg.codeChanges?.map((change) =>
          change.id === changeId ? { ...change, status } : change
        ),
      }))
    );
  };

  if (!isOpen) return null;

  return (
    /* Docked panel on large screens, full-height overlay below that — it
       previously had no width class at all and collapsed to its content. */
    <aside
      className={`fixed inset-y-0 right-0 z-30 flex w-full max-w-[380px] flex-col border-l border-border bg-background lg:static lg:z-auto lg:shrink-0 ${
        isMinimized ? 'h-12 lg:h-auto lg:self-start' : 'h-full'
      }`}
    >
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border pl-4">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-1 w-6 bg-accent" />
          <span className="label-mono text-foreground">Devin Assistant</span>
        </div>
        <div className="flex items-center">
          <button
            onClick={onToggleMinimize}
            className="btn-icon h-12 w-12"
            title={isMinimized ? 'Expand' : 'Minimize'}
            aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
          >
            {isMinimized ? (
              <Maximize2 size={16} strokeWidth={1.5} />
            ) : (
              <Minimize2 size={16} strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={onClose}
            className="btn-icon h-12 w-12"
            title="Close"
            aria-label="Close chat"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex-1 space-y-6 overflow-y-auto p-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 border border-critical/50 p-3"
              >
                <AlertCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-critical" />
                <p className="flex-1 text-sm leading-normal text-critical">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="shrink-0 text-critical transition-opacity duration-150 ease-crisp hover:opacity-70"
                  aria-label="Dismiss error"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
            )}

            {messages.length === 0 && !error && (
              <div className="py-10">
                <span className="accent-bar mb-6" />
                <p className="text-xl font-semibold tracking-tight text-foreground">
                  Describe a change
                </p>
                <p className="mt-3 text-sm leading-normal text-muted-foreground">
                  Ask Devin to modify this application, explain a file, or add a feature.
                </p>
              </div>
            )}

            {messages.map((message) => (
              <article key={message.id}>
                <header className="mb-2 flex items-baseline gap-3">
                  <span
                    className={`font-mono text-xs uppercase tracking-wider ${
                      message.role === 'user' ? 'text-muted-foreground' : 'text-accent'
                    }`}
                  >
                    {message.role === 'user' ? 'You' : 'Devin'}
                  </span>
                  <time className="font-mono text-[0.6875rem] text-muted-foreground">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </time>
                </header>

                {/* Assistant turns get an accent rule so the thread is scannable
                    without avatars or chat bubbles. */}
                <div
                  className={
                    message.role === 'assistant' ? 'border-l border-accent pl-4' : 'pl-4'
                  }
                >
                  <p className="text-sm leading-relaxed text-foreground">{message.content}</p>

                  {message.codeChanges && message.codeChanges.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {message.codeChanges.map((change) => (
                        <div key={change.id} className="border border-border p-3">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-foreground">
                                {change.description}
                              </div>
                              <div className="mt-1 truncate font-mono text-[0.6875rem] text-muted-foreground">
                                {change.file}
                              </div>
                            </div>

                            {change.status === 'pending' && (
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  onClick={() => setChangeStatus(change.id, 'applied')}
                                  className="p-1.5 text-success transition-opacity duration-150 ease-crisp hover:opacity-70"
                                  title="Apply change"
                                  aria-label="Apply change"
                                >
                                  <CheckCircle size={16} strokeWidth={1.5} />
                                </button>
                                <button
                                  onClick={() => setChangeStatus(change.id, 'rejected')}
                                  className="p-1.5 text-critical transition-opacity duration-150 ease-crisp hover:opacity-70"
                                  title="Reject change"
                                  aria-label="Reject change"
                                >
                                  <XCircle size={16} strokeWidth={1.5} />
                                </button>
                              </div>
                            )}
                            {change.status === 'applied' && (
                              <span className="badge badge-success shrink-0">Applied</span>
                            )}
                            {change.status === 'rejected' && (
                              <span className="badge badge-error shrink-0">Rejected</span>
                            )}
                          </div>

                          {/* No diff here — the full diff lives in the Changes
                              tab. The card just states where the change is. */}
                          {change.status === 'pending' && (
                            <p className="label-mono">Apply to run it in the preview</p>
                          )}
                          {change.status === 'applied' && (
                            <p className="label-mono text-success">Live in the Preview tab</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}

            {isTyping && (
              <div className="flex items-center gap-3 pl-4" role="status" aria-label="Devin is typing">
                <span className="font-mono text-xs uppercase tracking-wider text-accent">Devin</span>
                <span className="flex gap-1">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="h-1 w-1 animate-bounce bg-accent"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="shrink-0 border-t border-border p-4">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Devin to modify the application…"
                aria-label="Message Devin"
                rows={3}
                className="w-full resize-none border border-border bg-input px-3 py-3 pr-12 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 ease-crisp focus:border-accent focus:outline-none"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center bg-accent text-accent-foreground transition-opacity duration-150 ease-crisp hover:opacity-90 disabled:pointer-events-none disabled:opacity-30"
                aria-label="Send message"
              >
                <Send size={14} strokeWidth={1.5} />
              </button>
            </div>
            <p className="label-mono mt-3">Enter to send &middot; Shift+Enter for newline</p>
          </div>
        </>
      )}
    </aside>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** Debounce before propagating, so every keystroke doesn't recompile. */
  debounceMs?: number;
}

const INDENT = '  ';

/**
 * A minimal code editor: a transparent textarea over a synced line-number
 * gutter.
 *
 * Deliberately not CodeMirror. The view this replaces was a plain `<pre>` with
 * no syntax highlighting, so a textarea is feature parity at zero bundle cost —
 * and the initial bundle is already carrying a preview runtime. Swapping in a
 * real editor later only touches this file.
 */
export function CodeEditor({ value, onChange, debounceMs = 300 }: CodeEditorProps) {
  // Local buffer so typing stays responsive; the debounced value is what the
  // rest of the app (and the compiler) sees.
  const [local, setLocal] = useState(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const isTypingRef = useRef(false);

  // Adopt external changes (switching files, applying a patch, discarding a
  // draft) without clobbering what's being typed right now.
  useEffect(() => {
    if (!isTypingRef.current) setLocal(value);
  }, [value]);

  useEffect(() => {
    if (local === value) return;
    isTypingRef.current = true;
    const id = setTimeout(() => {
      isTypingRef.current = false;
      onChange(local);
    }, debounceMs);
    return () => clearTimeout(id);
  }, [local, value, onChange, debounceMs]);

  // The gutter can't scroll itself, so it mirrors the textarea's offset.
  const syncScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  useLayoutEffect(syncScroll, [local]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;

    // Tab must indent, not move focus — this is a code surface.
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart, selectionEnd } = el;

      if (selectionStart === selectionEnd && !e.shiftKey) {
        const next = local.slice(0, selectionStart) + INDENT + local.slice(selectionEnd);
        setLocal(next);
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = selectionStart + INDENT.length;
        });
        return;
      }

      // Multi-line selection: shift the whole block in or out.
      const lineStart = local.lastIndexOf('\n', selectionStart - 1) + 1;
      const block = local.slice(lineStart, selectionEnd);
      const shifted = e.shiftKey
        ? block.replace(new RegExp(`^${INDENT}`, 'gm'), '')
        : block.replace(/^/gm, INDENT);

      setLocal(local.slice(0, lineStart) + shifted + local.slice(selectionEnd));
      requestAnimationFrame(() => {
        el.selectionStart = lineStart;
        el.selectionEnd = lineStart + shifted.length;
      });
      return;
    }

    // Keep the current indentation on Enter.
    if (e.key === 'Enter') {
      const { selectionStart } = el;
      const lineStart = local.lastIndexOf('\n', selectionStart - 1) + 1;
      const indent = local.slice(lineStart, selectionStart).match(/^[ \t]*/)?.[0] ?? '';
      if (!indent) return;

      e.preventDefault();
      const insert = '\n' + indent;
      const next = local.slice(0, selectionStart) + insert + local.slice(el.selectionEnd);
      setLocal(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = selectionStart + insert.length;
      });
    }
  };

  const lineCount = local.split('\n').length;

  return (
    <div className="relative flex h-full overflow-hidden bg-background">
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="shrink-0 select-none overflow-hidden border-r border-border py-4 pl-4 pr-3 text-right font-mono text-xs leading-6 text-muted-foreground"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>

      <textarea
        ref={textareaRef}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={syncScroll}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        wrap="off"
        aria-label="Source code editor"
        className="flex-1 resize-none border-0 bg-transparent py-4 pl-4 pr-6 font-mono text-xs leading-6 text-foreground outline-none focus:ring-0"
      />
    </div>
  );
}

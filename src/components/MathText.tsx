import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { Check, Copy, Terminal } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { detectLanguageFromFence, type CompilerLanguage } from '../utils/compilerTypes';
import { formatMathTokens, normalizeChatMath, splitMarkdownSegments } from '../utils/socraticEngine';
import {
  LIGHT_CODEBLOCK_TOKEN_CLASSES,
  tokenizeCode,
} from '../utils/syntaxHighlight';

interface MathTextProps {
  text: string;
  className?: string;
  onOpenCodeInCompiler?: (code: string, language: CompilerLanguage) => void;
  /** Chat replies: also render headings, bullets and numbered lists, and accept \( \) math. */
  rich?: boolean;
}

function renderLatexToHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return latex;
  }
}

export const FormulaBlock: React.FC<{
  latex: string;
  displayMode?: boolean;
  className?: string;
}> = ({ latex, displayMode = true, className = '' }) => {
  const html = useMemo(() => renderLatexToHtml(latex, displayMode), [latex, displayMode]);
  if (!latex.trim()) return null;
  return (
    <span
      className={displayMode ? `block overflow-x-auto ${className}` : `inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

const CodeBlockCard: React.FC<{
  language: string;
  content: string;
  onOpenCodeInCompiler?: (code: string, language: CompilerLanguage) => void;
}> = ({ language, content, onOpenCodeInCompiler }) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const detectedLang = detectLanguageFromFence(language);
  const runnableLang: CompilerLanguage = detectedLang ?? 'python';
  const tokens = useMemo(
    () => tokenizeCode(content, detectedLang),
    [content, detectedLang]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3 py-1.5 text-xs">
        <span className="font-mono text-[11px] font-medium text-slate-500">
          {language.trim() || 'code'}
        </span>

        <div className="flex items-center gap-3">
          {onOpenCodeInCompiler && (
            <button
              type="button"
              onClick={() => onOpenCodeInCompiler(content, runnableLang)}
              className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap"
            >
              <Terminal className="h-3 w-3" aria-hidden="true" />
              <span>{t('mathText.openInCompiler')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={t('mathText.copyCode')}
            className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                <span>{t('common.copied')}</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>{t('common.copy')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto px-3.5 py-2.5 font-mono text-xs leading-relaxed">
        <code>
          {tokens.map((tok, idx) => (
            <span key={idx} className={LIGHT_CODEBLOCK_TOKEN_CLASSES[tok.type]}>
              {tok.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};

const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

/** Renders Markdown links [text](https://…) inside plain text; other text stays as is. */
function withLinks(text: string): React.ReactNode {
  if (!text.includes('](http')) return text;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    out.push(
      <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline decoration-blue-300 underline-offset-2 hover:decoration-blue-700">
        {m[1]}
      </a>
    );
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  onOpenCodeInCompiler,
  rich = false,
}) => {
  const segments = useMemo(() => splitMarkdownSegments(rich ? normalizeChatMath(text) : text), [text, rich]);

  return (
    <div className={`space-y-3 leading-relaxed ${className}`}>
      {segments.map((seg, segIndex) => {
        if (seg.type === 'code-block') {
          return (
            <CodeBlockCard
              key={`code-${segIndex}`}
              language={seg.language}
              content={seg.content}
              onOpenCodeInCompiler={onOpenCodeInCompiler}
            />
          );
        }

        const paragraphs = seg.content.split(/\n{2,}/);
        return (
          <React.Fragment key={`prose-${segIndex}`}>
            {paragraphs.map((paragraph, pIndex) => {
              const lines = paragraph.split('\n');
              return (
                <div key={pIndex} className="space-y-1.5">
                  {lines.map((line, lIndex) => {
                    const heading = rich ? /^\s*#{1,6}\s+(.*)$/.exec(line) : null;
                    const item = rich && !heading ? /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(line) : null;
                    const tokens = formatMathTokens(heading ? heading[1] : item ? item[3] : line);
                    return (
                      <p
                        key={lIndex}
                        className={`break-words ${heading ? 'pt-1 text-base font-semibold text-slate-950' : ''} ${item ? 'relative pl-6' : ''}`}
                        style={item && item[1].length > 1 ? { marginLeft: 20 } : undefined}
                      >
                        {item && (
                          <span className="absolute left-0 w-5 text-right text-slate-500" style={{ paddingRight: 2 }}>
                            {/^\d/.test(item[2]) ? item[2] : '•'}
                          </span>
                        )}
                        {tokens.map((token, tIndex) => {
                          if (token.type === 'block-math') {
                            return (
                              <FormulaBlock
                                key={tIndex}
                                latex={token.content}
                                displayMode={true}
                                className="my-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-200/80"
                              />
                            );
                          }
                          if (token.type === 'inline-math') {
                            return (
                              <FormulaBlock
                                key={tIndex}
                                latex={token.content}
                                displayMode={false}
                                className="mx-0.5 text-slate-950"
                              />
                            );
                          }
                          if (token.type === 'bold') {
                            return (
                              <strong key={tIndex} className="font-semibold text-slate-950">
                                {token.content}
                              </strong>
                            );
                          }
                          if (token.type === 'inline-code') {
                            return (
                              <code
                                key={tIndex}
                                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-900"
                              >
                                {token.content}
                              </code>
                            );
                          }
                          return <React.Fragment key={tIndex}>{withLinks(token.content)}</React.Fragment>;
                        })}
                      </p>
                    );
                  })}
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

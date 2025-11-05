// app/page.tsx
'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
const CameraClient = dynamic(() => import('./camera/CameraClient'), { ssr: false });

// Simple markdown parser for headings, lists, and paragraphs
function renderAdviceMarkdown(adviceText: string) {
  // Remove leading/trailing code block markers (```markdown ... ```)
  let cleaned = adviceText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(markdown)?\s*/i, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/```$/i, '');
  }
  const lines = cleaned.split(/\r?\n/);
  const elements: any[] = [];
  let listBuffer: string[] | null = null;
  let listType: 'ul' | 'ol' | null = null;

  function flushList() {
    if (listBuffer) {
      elements.push({ type: listType, items: listBuffer });
      listBuffer = null;
      listType = null;
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushList();
      elements.push({ type: `h${headingMatch[1].length}`, text: headingMatch[2] });
      continue;
    }
    const olMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      if (!listBuffer || listType !== 'ol') flushList(), listBuffer = [], listType = 'ol';
      listBuffer.push(olMatch[2]);
      continue;
    }
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (!listBuffer || listType !== 'ul') flushList(), listBuffer = [], listType = 'ul';
      listBuffer.push(ulMatch[1]);
      continue;
    }
    flushList();
    elements.push({ type: 'p', text: line });
  }
  flushList();

  function renderInline(text: string) {
    const parts = [];
    let lastIdx = 0;
    const boldRegex = /\*\*(.+?)\*\*|__(.+?)__/g;
    let match, key = 0;
    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIdx) parts.push(text.slice(lastIdx, match.index));
      parts.push(<strong key={key++}>{match[1] || match[2]}</strong>);
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < text.length) parts.push(text.slice(lastIdx));
    return parts.length > 0 ? parts : text;
  }

  return (
    <div className="advice-inner">
      <div className="markdown-block">
        {elements.map((el, idx) => {
          if (el.type === 'p') return <p key={idx}>{renderInline(el.text)}</p>;
          if (el.type === 'h1') return <h1 key={idx}>{renderInline(el.text)}</h1>;
          if (el.type === 'h2') return <h2 key={idx}>{renderInline(el.text)}</h2>;
          if (el.type === 'h3') return <h3 key={idx}>{renderInline(el.text)}</h3>;
          if (el.type === 'h4') return <h4 key={idx}>{renderInline(el.text)}</h4>;
          if (el.type === 'h5') return <h5 key={idx}>{renderInline(el.text)}</h5>;
          if (el.type === 'h6') return <h6 key={idx}>{renderInline(el.text)}</h6>;
          if (el.type === 'ol') return (
            <ol key={idx}>{el.items.map((item: string, i: number) => <li key={i}>{renderInline(item)}</li>)}</ol>
          );
          if (el.type === 'ul') return (
            <ul key={idx}>{el.items.map((item: string, i: number) => <li key={i}>{renderInline(item)}</li>)}</ul>
          );
          return null;
        })}
      </div>
    </div>
  );
}

export default function Page() {
  const [advice, setAdvice] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'capturing'>('idle');
  const [images, setImages] = useState<string[]>([]);
  const [showImages, setShowImages] = useState(false);

  async function handleFrames(base64Frames: string[]) {
  setImages(base64Frames); // store images for later display
  setShowImages(false);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: base64Frames }),
      });
      const json = await res.json();
  setAdvice(json.advice ?? json.error ?? 'No advice returned.');
  setShowImages(true);
      // after advice generated, allow scrolling inside card (CSS already handles)
    } catch (e) {
      setAdvice('Network or server error. See console.');
      console.error(e);
    } finally {
      setPhase('idle');
    }
  }

  function handleCaptureStart() {
    setPhase('capturing');
    setAdvice(null);
    // Do not clear images here; let them persist until next capture
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      <CameraClient
        onCapture={handleFrames}
        onCaptureDone={handleCaptureStart}
      />
      {phase === 'capturing' && <p className="small">Analyzing outfit...</p>}
      {advice && (
        <div className="advice" aria-live="polite">
          <h3 style={{ marginBottom: 8, textAlign: 'center' }}>Advice</h3>
          {renderAdviceMarkdown(advice)}
        </div>
      )}
      {showImages && images.length > 0 && (
        <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          {images.map((img, idx) => (
            <img
              key={idx}
              src={`data:image/png;base64,${img}`}
              alt={`Outfit frame ${idx + 1}`}
              style={{
                maxWidth: '180px',
                height: 'auto',
                borderRadius: '8px',
                boxShadow: '0 2px 12px rgba(30,60,90,0.12)',
                border: '1px solid rgba(200,235,255,0.10)',
                background: '#222',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';

interface Props {
  title: string;
  content: string;
  color?: string;
}

export default function OutputCard({ title, content, color = '#4f46e5' }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{
      backgroundColor: '#1a1a2e',
      border: `1px solid ${color}33`,
      borderRadius: '10px',
      padding: '20px',
      marginBottom: '16px',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
      }}>
        <h3 style={{ color, fontSize: '13px', fontWeight: 700, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {title}
        </h3>
        <button
          onClick={handleCopy}
          style={{
            backgroundColor: copied ? '#22c55e' : '#2a2a3e',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontSize: '12px',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <p style={{
        color: '#ccc',
        fontSize: '13px',
        lineHeight: '1.7',
        margin: 0,
        whiteSpace: 'pre-wrap',
      }}>
        {content}
      </p>
    </div>
  );
}
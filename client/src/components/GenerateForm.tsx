import { useState } from 'react';
import { generate } from '../api';
import OutputCard from './OutputCard';

interface Props {
  user: any;
  onLogout: () => void;
}

interface Output {
  coldEmail: string;
  linkedInMessage: string;
  followUpEmail: string;
  generationsRemaining: number;
}

export default function GenerateForm({ user, onLogout }: Props) {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeSummary, setResumeSummary] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [roleName, setRoleName] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [output, setOutput] = useState<Output | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    if (!jobDescription || !resumeSummary || !companyName || !roleName) {
      setError('please fill in all required fields');
      return;
    }
    setLoading(true);
    setError('');
    setOutput(null);

    try {
      const data = await generate({ jobDescription, resumeSummary, companyName, roleName, recruiterName });
      setOutput(data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'generation failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ backgroundColor: '#0f0f1a', minHeight: '100vh', padding: '24px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

        {/* header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ color: '#fff', fontSize: '22px', fontWeight: 700, margin: 0 }}>ReachOut ✉️</h1>
            <p style={{ color: '#888', fontSize: '13px', margin: '4px 0 0 0' }}>
              Hey {user.name} · {user.plan === 'pro' ? '⭐ Pro' : `${5 - user.generations_today} generations left today`}
            </p>
          </div>
          <button onClick={onLogout} style={{ background: 'none', border: '1px solid #333', color: '#888', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '13px' }}>
            Sign out
          </button>
        </div>

        {/* form */}
        <div style={{ backgroundColor: '#1a1a2e', border: '1px solid #333', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={labelStyle}>Company Name *</label>
              <input placeholder="e.g. Cloudflare" value={companyName} onChange={e => setCompanyName(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Role Name *</label>
              <input placeholder="e.g. Software Engineer New Grad" value={roleName} onChange={e => setRoleName(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={labelStyle}>Recruiter Name (optional)</label>
            <input placeholder="e.g. Sarah" value={recruiterName} onChange={e => setRecruiterName(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={labelStyle}>Job Description *</label>
            <textarea
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              style={{ ...inputStyle, height: '120px', resize: 'vertical' }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Your Background *</label>
            <textarea
              placeholder="Briefly describe your background, skills, and relevant projects..."
              value={resumeSummary}
              onChange={e => setResumeSummary(e.target.value)}
              style={{ ...inputStyle, height: '100px', resize: 'vertical' }}
            />
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#4f46e5',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '✨ Generating...' : '✨ Generate Outreach'}
          </button>
        </div>

        {/* output */}
        {output && (
          <div>
            <OutputCard title="Cold Email" content={output.coldEmail} color="#4f46e5" />
            <OutputCard title="LinkedIn Message" content={output.linkedInMessage} color="#0077b5" />
            <OutputCard title="Follow-up Email" content={output.followUpEmail} color="#059669" />
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  backgroundColor: '#0f0f1a',
  border: '1px solid #333',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '13px',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  color: '#888',
  fontSize: '12px',
  fontWeight: 600,
  marginBottom: '6px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};
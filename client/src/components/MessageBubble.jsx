import { useState, useCallback } from 'react';
import { VolumeIcon, VolumeOffIcon, AlertIcon, PillIcon, LeafIcon, BanIcon, StethIcon, PhoneIcon } from './Icons';

/* ── TTS helper ─────────────────────────────────────── */
function buildSpeakText(data) {
  const parts = [
    `${data.possibleCondition.name}. ${data.possibleCondition.description}`,
    data.remedies?.length ? 'Remedies: ' + data.remedies.join('. ') : '',
    data.emergencyWarning?.required ? 'Warning: ' + data.emergencyWarning.message : '',
    data.doctorConsultation?.recommended ? data.doctorConsultation.reason : '',
  ];
  return parts.filter(Boolean).join(' ');
}

function TTSButton({ data, language }) {
  const [playing, setPlaying] = useState(false);

  const toggle = useCallback(() => {
    if (!window.speechSynthesis) return;
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    const text = buildSpeakText(data);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'hindi' ? 'hi-IN' : language === 'marathi' ? 'mr-IN' : 'en-IN';
    u.rate = 0.9;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(u);
  }, [playing, data, language]);

  return (
    <button onClick={toggle} title={playing ? 'Stop' : 'Listen'} style={{
      display:'flex', alignItems:'center', gap:5, padding:'4px 10px',
      background:'transparent', border:`1px solid ${playing ? '#10a37f' : '#3a3a3a'}`,
      borderRadius:6, cursor:'pointer', color: playing ? '#10a37f' : '#606060',
      fontSize:12, fontWeight:500, fontFamily:'inherit', transition:'all .15s',
    }}>
      {playing ? <VolumeOffIcon s={13}/> : <VolumeIcon s={13}/>}
      {playing ? 'Stop' : 'Listen'}
    </button>
  );
}

/* ── divider ─────────────────────────────────────────── */
const HR = () => <div style={{ height:1, background:'#2f2f2f', margin:'14px 0' }}/>;

/* ── section header ──────────────────────────────────── */
function SH({ icon, label }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:10 }}>
      <span style={{ color:'#606060' }}>{icon}</span>
      <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.07em',
        textTransform:'uppercase', color:'#707070' }}>{label}</span>
    </div>
  );
}

/* ── tag ─────────────────────────────────────────────── */
function Tag({ text, color }) {
  const colors = {
    green: { bg:'rgba(16,163,127,0.1)', border:'rgba(16,163,127,0.25)', c:'#10a37f' },
    red:   { bg:'rgba(239,68,68,0.1)',  border:'rgba(239,68,68,0.25)',  c:'#f87171' },
  };
  const s = colors[color] || colors.green;
  return (
    <span style={{
      display:'inline-block', background:s.bg, border:`1px solid ${s.border}`,
      color:s.c, borderRadius:4, padding:'2px 8px', fontSize:12, fontWeight:500,
    }}>{text}</span>
  );
}

/* ── main bot response ───────────────────────────────── */
function BotResponse({ data, language, onEmergency }) {
  const d = data;
  const hasMeds  = d.recommendedMedicines?.length > 0;
  const hasEat   = d.dietSuggestions?.length > 0;
  const hasAvoid = d.thingsToAvoid?.length > 0;

  return (
    <div style={{ fontSize:14, lineHeight:1.7, color:'#d1d5db' }}>

      {/* ── Condition heading ── */}
      <div style={{ marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:6 }}>
          <span style={{ fontSize:17, fontWeight:700, color:'#ececec' }}>
            {d.possibleCondition.name}
          </span>
          {d.possibleCondition.severity && (
            <span style={{
              fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:4,
              background:'rgba(16,163,127,0.15)', color:'#10a37f',
              border:'1px solid rgba(16,163,127,0.3)',
            }}>
              {d.possibleCondition.severity}
            </span>
          )}
        </div>
        <p style={{ color:'#a0a0a0', fontSize:13, lineHeight:1.65 }}>
          {d.possibleCondition.description}
        </p>
      </div>

      {/* ── Emergency ── */}
      {d.emergencyWarning?.required && (
        <div style={{
          background:'rgba(239,68,68,0.06)', borderRadius:'0 6px 6px 0',
          padding:'10px 12px', marginBottom:14,
          borderLeft:'3px solid #ef4444',
        }}>
          <div style={{ display:'flex', alignItems:'flex-start', gap:8 }}>
            <span style={{ color:'#ef4444', marginTop:1, flexShrink:0 }}><AlertIcon s={14}/></span>
            <div style={{ flex:1 }}>
              <span style={{ color:'#fca5a5', fontSize:13, fontWeight:500, lineHeight:1.6 }}>
                {d.emergencyWarning.message}
              </span>
              <div style={{ marginTop:10 }}>
                <button
                  onClick={() => onEmergency?.(d.emergencyWarning.message)}
                  style={{
                    display:'inline-flex', alignItems:'center', gap:6,
                    background:'#ef4444', border:'none', borderRadius:6,
                    color:'#fff', fontSize:12, fontWeight:600,
                    padding:'6px 13px', cursor:'pointer', fontFamily:'inherit',
                  }}
                >
                  <PhoneIcon s={12}/> Emergency Help
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Remedies ── */}
      {d.remedies?.length > 0 && (
        <>
          <HR/>
          <SH icon={<PillIcon s={13}/>} label="Remedies"/>
          <ol style={{ paddingLeft:0, listStyle:'none', display:'flex', flexDirection:'column', gap:8 }}>
            {d.remedies.map((r, i) => (
              <li key={i} style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                <span style={{
                  minWidth:20, height:20, borderRadius:4,
                  background:'#2a2a2a', border:'1px solid #3a3a3a',
                  color:'#10a37f', fontSize:11, fontWeight:700,
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                }}>{i+1}</span>
                <span style={{ color:'#c9d1d9', fontSize:13, lineHeight:1.65, paddingTop:2 }}>{r}</span>
              </li>
            ))}
          </ol>
        </>
      )}

      {/* ── Diet / Avoid ── */}
      {(hasEat || hasAvoid) && (
        <>
          <HR/>
          <div style={{ display:'grid', gridTemplateColumns: hasEat && hasAvoid ? '1fr 1fr' : '1fr', gap:16 }}>
            {hasEat && (
              <div>
                <SH icon={<LeafIcon s={13}/>} label="Eat"/>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {d.dietSuggestions.map((t,i) => <Tag key={i} text={t} color="green"/>)}
                </div>
              </div>
            )}
            {hasAvoid && (
              <div>
                <SH icon={<BanIcon s={13}/>} label="Avoid"/>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {d.thingsToAvoid.map((t,i) => <Tag key={i} text={t} color="red"/>)}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Medicines ── */}
      {hasMeds && (
        <>
          <HR/>
          <SH icon={<PillIcon s={13}/>} label="Medicines"/>
          <div style={{
            borderLeft:'3px solid #f59e0b', paddingLeft:10, marginBottom:10,
            padding:'8px 10px', background:'rgba(245,158,11,0.07)',
            borderRadius:'0 6px 6px 0', fontSize:12, color:'#fbbf24', fontWeight:500,
          }}>
            Always consult a doctor before taking any medicine.
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {d.recommendedMedicines.map((m, i) => (
              <div key={i} style={{
                background:'#252525', border:'1px solid #333', borderRadius:8, padding:'10px 14px',
              }}>
                <div style={{ fontWeight:600, color:'#ececec', fontSize:13 }}>{m.name}</div>
                <div style={{ color:'#888', fontSize:12, marginTop:3 }}>{m.usage}</div>
                {m.warning && (
                  <div style={{ color:'#d97706', fontSize:12, marginTop:4 }}>Note: {m.warning}</div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Doctor ── */}
      {d.doctorConsultation?.recommended && (
        <>
          <HR/>
          <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
            <span style={{ color:'#3b82f6', marginTop:2, flexShrink:0 }}><StethIcon s={13}/></span>
            <span style={{ color:'#93c5fd', fontSize:13, fontWeight:500 }}>
              {d.doctorConsultation.reason}
            </span>
          </div>
        </>
      )}

      {/* ── Footer ── */}
      <HR/>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8, flexWrap:'wrap' }}>
        <p style={{ fontSize:11, color:'#505050', fontStyle:'italic', flex:1 }}>
          {d.disclaimer}
        </p>
        <TTSButton data={d} language={language}/>
      </div>
    </div>
  );
}

/* ── exports ─────────────────────────────────────────── */
export default function MessageBubble({ message, language, onEmergency }) {
  if (message.role === 'user') {
    return (
      <div className="msg-in" style={{ display:'flex', justifyContent:'flex-end', marginBottom:16 }}>
        <div style={{
          maxWidth:'68%', background:'#2a2a2a', border:'1px solid #3a3a3a',
          color:'#ececec', borderRadius:'16px 16px 4px 16px',
          padding:'10px 16px', fontSize:14, lineHeight:1.6,
        }}>
          {message.text}
        </div>
      </div>
    );
  }

  if (message.type === 'error') {
    return (
      <div className="msg-in" style={{ marginBottom:16 }}>
        <div style={{
          borderLeft:'3px solid #ef4444', padding:'10px 14px',
          background:'rgba(239,68,68,0.08)', borderRadius:'0 8px 8px 0',
          color:'#fca5a5', fontSize:13,
        }}>{message.text}</div>
      </div>
    );
  }

  return (
    <div className="msg-in" style={{ marginBottom:20, width:'100%' }}>
      {message.data
        ? <BotResponse data={message.data} language={language} onEmergency={onEmergency}/>
        : <p style={{ color:'#d1d5db', fontSize:14, lineHeight:1.7 }}>{message.text}</p>
      }
    </div>
  );
}

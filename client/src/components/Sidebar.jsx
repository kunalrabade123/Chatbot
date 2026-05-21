import { useState } from 'react';
import { PlusIcon, TrashIcon, ClockIcon, PhoneIcon, AlertIcon, HeartIcon, ActivityIcon, WindIcon, ZapIcon, ThermometerIcon, ChatIcon } from './Icons';

const EMERGENCIES = [
  { Icon: HeartIcon,      label:'Chest Pain',           note:'Could be heart attack — call 112' },
  { Icon: WindIcon,       label:'Breathing Difficulty',  note:'Call 112 immediately' },
  { Icon: ZapIcon,        label:'Stroke Signs',          note:'FAST test — call 112 now' },
  { Icon: AlertIcon,      label:'Severe Bleeding',       note:'Apply pressure, call 112' },
  { Icon: ActivityIcon,   label:'Unconsciousness',       note:'Do not move — call 112' },
  { Icon: ThermometerIcon,label:'Fever > 104°F',         note:'Go to emergency room' },
];

function groupByDate(sessions) {
  const g = { Today:[], Yesterday:[], 'This week':[], Earlier:[] };
  const now = new Date();
  for (const s of sessions) {
    const diff = Math.floor((now - new Date(s.createdAt)) / 86400000);
    if (diff === 0)      g['Today'].push(s);
    else if (diff === 1) g['Yesterday'].push(s);
    else if (diff <= 7)  g['This week'].push(s);
    else                 g['Earlier'].push(s);
  }
  return g;
}

export default function Sidebar({ sessions, currentId, onSelect, onNew, onDelete, mobile, onClose }) {
  const [hovered, setHovered] = useState(null);
  const groups = groupByDate(sessions);

  return (
    <aside style={{
      width:260, height:'100%', display:'flex', flexDirection:'column',
      background:'var(--bg2)', borderRight:'1px solid var(--bd)',
      flexShrink:0,
      ...(mobile ? { position:'fixed', top:0, left:0, zIndex:50, height:'100vh' } : {}),
    }} className={mobile ? 'drawer' : ''}>

      {/* Logo + close */}
      <div style={{ padding:'14px 14px 10px', borderBottom:'1px solid var(--bd)' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:9 }}>
            <div style={{
              width:30, height:30, borderRadius:8,
              background:'linear-gradient(135deg,#10a37f,#0369a1)',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <HeartIcon s={14}/>
            </div>
            <div>
              <div style={{ color:'var(--t1)', fontWeight:700, fontSize:14 }}>SwasthAI</div>
              <div style={{ color:'var(--t3)', fontSize:10 }}>Health Assistant</div>
            </div>
          </div>
          {mobile && (
            <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--t3)', cursor:'pointer', fontSize:16, padding:4 }}>✕</button>
          )}
        </div>

        <button onClick={onNew} style={{
          width:'100%', marginTop:10, padding:'8px', borderRadius:8, cursor:'pointer',
          background:'transparent', border:'1px solid var(--bd2)',
          color:'var(--t2)', fontFamily:'inherit', fontSize:13, fontWeight:500,
          display:'flex', alignItems:'center', justifyContent:'center', gap:7,
          transition:'all .15s',
        }}
          onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--acc)'; e.currentTarget.style.color='var(--acc)'; }}
          onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--bd2)'; e.currentTarget.style.color='var(--t2)'; }}
        >
          <PlusIcon s={13}/> New Chat
        </button>
      </div>

      {/* History */}
      <div style={{ flex:1, overflowY:'auto', padding:'8px 8px 0' }}>
        {sessions.length === 0 ? (
          <div style={{ textAlign:'center', color:'var(--t3)', fontSize:12, padding:'28px 12px' }}>
            <div style={{ marginBottom:8, opacity:.4 }}><ChatIcon s={24}/></div>
            No conversations yet
          </div>
        ) : (
          Object.entries(groups).map(([label, items]) => items.length === 0 ? null : (
            <div key={label} style={{ marginBottom:6 }}>
              <div style={{ fontSize:10, fontWeight:700, color:'var(--t3)',
                letterSpacing:'0.08em', textTransform:'uppercase', padding:'6px 8px 3px' }}>
                {label}
              </div>
              {items.map(sess => (
                <div key={sess.id}
                  onClick={() => { onSelect(sess.id); if (mobile) onClose(); }}
                  onMouseEnter={() => setHovered(sess.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display:'flex', alignItems:'center', gap:8, padding:'7px 8px',
                    borderRadius:7, cursor:'pointer', marginBottom:1,
                    background: currentId === sess.id ? 'rgba(16,163,127,0.12)'
                      : hovered === sess.id ? 'var(--bg4)' : 'transparent',
                    border: currentId === sess.id ? '1px solid rgba(16,163,127,0.2)' : '1px solid transparent',
                    transition:'all .1s',
                  }}
                >
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{
                      color: currentId === sess.id ? '#10a37f' : 'var(--t2)',
                      fontSize:12, fontWeight:500,
                      whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                    }}>{sess.title}</div>
                    <div style={{ color:'var(--t3)', fontSize:10, display:'flex', alignItems:'center', gap:3, marginTop:1 }}>
                      <ClockIcon s={10}/>
                      {new Date(sess.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                    </div>
                  </div>
                  {hovered === sess.id && (
                    <button onClick={e=>{ e.stopPropagation(); onDelete(sess.id); }}
                      style={{ background:'none', border:'none', color:'var(--t3)', cursor:'pointer',
                        padding:3, borderRadius:4, display:'flex', flexShrink:0,
                      }}
                      onMouseEnter={e=>e.currentTarget.style.color='var(--red)'}
                      onMouseLeave={e=>e.currentTarget.style.color='var(--t3)'}
                    >
                      <TrashIcon s={12}/>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Emergency panel */}
      <div style={{ borderTop:'1px solid var(--bd)', padding:'10px 10px 12px', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
          <span style={{ color:'var(--red)' }}><AlertIcon s={12}/></span>
          <span style={{ fontSize:10, fontWeight:700, color:'var(--red)',
            letterSpacing:'0.08em', textTransform:'uppercase' }}>Emergency Signs</span>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
          {EMERGENCIES.map(({ Icon, label, note }, i) => (
            <div key={i} style={{
              display:'flex', alignItems:'flex-start', gap:7,
              padding:'5px 6px', borderRadius:6,
              background:'rgba(239,68,68,0.05)', border:'1px solid rgba(239,68,68,0.1)',
            }}>
              <span style={{ color:'#ef4444', marginTop:1, flexShrink:0 }}><Icon s={11}/></span>
              <div>
                <div style={{ color:'#fca5a5', fontSize:11, fontWeight:600, lineHeight:1.2 }}>{label}</div>
                <div style={{ color:'#6b7280', fontSize:10, lineHeight:1.3 }}>{note}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{
          marginTop:8, background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.3)',
          borderRadius:7, padding:'7px 10px', display:'flex', alignItems:'center', gap:6,
        }}>
          <span style={{ color:'var(--red)' }}><PhoneIcon s={13}/></span>
          <div>
            <div style={{ color:'#f87171', fontSize:13, fontWeight:700 }}>Call 112</div>
            <div style={{ color:'#6b7280', fontSize:10 }}>National Emergency Number</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

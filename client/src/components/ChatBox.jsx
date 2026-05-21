import { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import {
  SendIcon, MicIcon, GridIcon,
  ThermometerIcon, WindIcon, ZapIcon, CircleIcon,
  DropletIcon, ActivityIcon, PillIcon,
} from './Icons';

/* ── condition data ──────────────────────────────────────── */
const CONDITIONS = [
  { Icon: ThermometerIcon,
    label: { en:'Fever',           hi:'बुखार',        mr:'ताप',          hg:'Bukhar'       },
    msg:   { en:'I have fever and high body temperature',
             hi:'मुझे बुखार है',   mr:'मला ताप आहे',  hg:'Mujhe bukhar hai' } },
  { Icon: WindIcon,
    label: { en:'Cold & Cough',    hi:'सर्दी-खांसी',  mr:'सर्दी-खोकला',  hg:'Sardi-Khansi' },
    msg:   { en:'I have cold and cough',
             hi:'मुझे सर्दी और खांसी है', mr:'मला सर्दी आणि खोकला आहे', hg:'Mujhe sardi aur khansi hai' } },
  { Icon: ZapIcon,
    label: { en:'Headache',        hi:'सिरदर्द',       mr:'डोकेदुखी',     hg:'Sir Dard'     },
    msg:   { en:'I have a severe headache',
             hi:'मुझे सिरदर्द है', mr:'मला डोकेदुखी आहे', hg:'Mujhe bahut sir dard ho raha hai' } },
  { Icon: CircleIcon,
    label: { en:'Stomach Pain',    hi:'पेट दर्द',      mr:'पोटदुखी',      hg:'Pet Dard'     },
    msg:   { en:'I have stomach pain and acidity',
             hi:'मुझे पेट दर्द है', mr:'मला पोटदुखी आहे', hg:'Mera pet dard ho raha hai' } },
  { Icon: DropletIcon,
    label: { en:'Nausea',          hi:'उल्टी',          mr:'उलटी',          hg:'Ulti'         },
    msg:   { en:'I feel nauseous and want to vomit',
             hi:'मुझे उल्टी हो रही है', mr:'मला उलटी होत आहे', hg:'Mujhe ulti ho rahi hai' } },
  { Icon: ActivityIcon,
    label: { en:'Body Pain',       hi:'बदन दर्द',      mr:'अंगदुखी',      hg:'Body Pain'    },
    msg:   { en:'I have body ache and weakness',
             hi:'मुझे शरीर दर्द है', mr:'मला अंगदुखी आहे', hg:'Mera pura badan dard kar raha hai' } },
  { Icon: DropletIcon,
    label: { en:'Dehydration',     hi:'पानी की कमी',   mr:'पाण्याची कमी', hg:'Dehydration'  },
    msg:   { en:'I feel dehydrated and very thirsty',
             hi:'मुझे पानी की कमी लग रही है', mr:'मला पाण्याची कमी वाटत आहे', hg:'Mujhe dehydration lag raha hai' } },
];

function langKey(language) {
  if (language === 'hindi')    return 'hi';
  if (language === 'marathi')  return 'mr';
  if (language === 'hinglish') return 'hg';
  return 'en';
}

function srLang(language) {
  if (language === 'hindi')   return 'hi-IN';
  if (language === 'marathi') return 'mr-IN';
  return 'en-IN';
}

/* ── typing indicator ───────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="msg-in" style={{ marginBottom:16 }}>
      <div style={{
        background:'#2a2a2a', border:'1px solid #3a3a3a',
        borderRadius:'16px 16px 16px 4px',
        padding:'12px 16px', display:'inline-flex', gap:5, alignItems:'center',
      }}>
        <div className="dot" style={{ animationDelay:'0ms' }}/>
        <div className="dot" style={{ animationDelay:'180ms' }}/>
        <div className="dot" style={{ animationDelay:'360ms' }}/>
      </div>
    </div>
  );
}

/* ── condition picker popup ─────────────────────────────── */
function CondPicker({ language, onSelect, onClose }) {
  const lk = langKey(language);
  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:10 }}/>
      <div className="fade-in" style={{
        position:'absolute', bottom:'calc(100% + 8px)', left:0, right:0,
        background:'var(--bg2)', border:'1px solid var(--bd)',
        borderRadius:14, padding:14, zIndex:20,
        boxShadow:'0 8px 32px rgba(0,0,0,0.5)',
      }}>
        <div style={{
          fontSize:10, fontWeight:700, color:'var(--t3)',
          letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:10,
        }}>Common Conditions</div>
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))',
          gap:7,
        }}>
          {CONDITIONS.map((c, i) => (
            <button key={i}
              onClick={() => { onSelect(c.msg[lk]); onClose(); }}
              style={{
                background:'var(--bg3)', border:'1px solid var(--bd)',
                borderRadius:8, padding:'9px 10px', cursor:'pointer',
                display:'flex', alignItems:'center', gap:8,
                color:'var(--t2)', fontFamily:'inherit',
                fontSize:12, fontWeight:500, textAlign:'left',
                transition:'all .12s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--acc)';
                e.currentTarget.style.color = 'var(--t1)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--bd)';
                e.currentTarget.style.color = 'var(--t2)';
              }}
            >
              <span style={{ color:'var(--acc)', flexShrink:0 }}><c.Icon s={14}/></span>
              {c.label[lk]}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ── welcome screen ─────────────────────────────────────── */
function Welcome({ language, onSend }) {
  const lk = langKey(language);
  return (
    <div style={{
      flex:1, display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center',
      padding:'32px 20px', overflowY:'auto',
    }}>
      <div style={{ maxWidth:560, width:'100%', textAlign:'center' }}>
        <div style={{
          width:56, height:56, borderRadius:16, margin:'0 auto 18px',
          background:'linear-gradient(135deg,#10a37f,#0369a1)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <PillIcon s={24}/>
        </div>
        <h2 style={{ color:'var(--t1)', fontWeight:700, fontSize:22, marginBottom:8 }}>
          How can I help you today?
        </h2>
        <p style={{ color:'var(--t3)', fontSize:14, marginBottom:28, lineHeight:1.65 }}>
          Describe your symptoms or pick a common condition below.
        </p>

        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill,minmax(136px,1fr))',
          gap:10, marginBottom:28,
        }}>
          {CONDITIONS.map((c, i) => (
            <button key={i}
              onClick={() => onSend(c.msg[lk])}
              style={{
                background:'var(--bg2)', border:'1px solid var(--bd)',
                borderRadius:10, padding:'13px 10px', cursor:'pointer',
                display:'flex', flexDirection:'column', alignItems:'center', gap:8,
                color:'var(--t2)', fontFamily:'inherit',
                fontSize:12, fontWeight:500, lineHeight:1.4, textAlign:'center',
                transition:'all .15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--acc)';
                e.currentTarget.style.color = 'var(--acc)';
                e.currentTarget.style.background = 'rgba(16,163,127,0.07)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--bd)';
                e.currentTarget.style.color = 'var(--t2)';
                e.currentTarget.style.background = 'var(--bg2)';
              }}
            >
              <span style={{ color:'inherit' }}><c.Icon s={20}/></span>
              {c.label[lk]}
            </button>
          ))}
        </div>

        <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap' }}>
          {['Voice input supported','4 languages','TTS playback','Chat history'].map(chip => (
            <span key={chip} style={{
              fontSize:11, color:'var(--t3)',
              background:'var(--bg3)', border:'1px solid var(--bd)',
              borderRadius:20, padding:'3px 11px',
            }}>{chip}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── main ────────────────────────────────────────────────── */
export default function ChatBox({ language, messages, loading, onSend, onEmergency }) {
  const [text,         setText]         = useState('');
  const [recording,    setRecording]    = useState(false);
  const [interimText,  setInterimText]  = useState('');
  const [pickerOpen,   setPickerOpen]   = useState(false);

  const textareaRef = useRef(null);
  const bottomRef   = useRef(null);
  const srRef       = useRef(null);

  /* scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages, loading]);

  /* auto-resize textarea */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [text]);

  /* send */
  function send() {
    const t = text.trim();
    if (!t || loading) return;
    setText('');
    onSend(t);
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  /* voice */
  const toggleRecording = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Speech recognition is not supported in this browser. Try Chrome or Edge.'); return; }

    if (recording) {
      srRef.current?.stop();
      setRecording(false);
      setInterimText('');
      return;
    }

    const sr = new SR();
    sr.lang = srLang(language);
    sr.continuous = true;
    sr.interimResults = true;
    srRef.current = sr;

    sr.onresult = e => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalChunk += e.results[i][0].transcript;
        else interimChunk += e.results[i][0].transcript;
      }
      if (finalChunk) setText(prev => (prev ? prev + ' ' : '') + finalChunk.trim());
      setInterimText(interimChunk);
    };
    sr.onerror = () => { setRecording(false); setInterimText(''); };
    sr.onend   = () => { setRecording(false); setInterimText(''); };

    sr.start();
    setRecording(true);
  }, [recording, language]);

  const isEmpty = messages.length === 0;

  return (
    <div style={{ flex:1, display:'flex', flexDirection:'column', minHeight:0 }}>

      {/* messages or welcome */}
      {isEmpty ? (
        <Welcome language={language} onSend={t => { setText(''); onSend(t); }}/>
      ) : (
        <div style={{
          flex:1, overflowY:'auto',
          padding:'24px 16px 8px',
          display:'flex', flexDirection:'column',
        }}>
          <div style={{ maxWidth:760, width:'100%', margin:'0 auto', flex:1 }}>
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} language={language} onEmergency={onEmergency}/>
            ))}
            {loading && <TypingIndicator/>}
            <div ref={bottomRef}/>
          </div>
        </div>
      )}

      {/* input area */}
      <div style={{ flexShrink:0, padding:'10px 16px 14px', background:'var(--bg1)' }}>
        <div style={{ maxWidth:760, margin:'0 auto', position:'relative' }}>

          {pickerOpen && (
            <CondPicker
              language={language}
              onSelect={t => { setText(t); textareaRef.current?.focus(); }}
              onClose={() => setPickerOpen(false)}
            />
          )}

          <div style={{
            display:'flex', alignItems:'flex-end',
            background:'var(--bg2)', border:'1px solid var(--bd)',
            borderRadius:14,
          }}>
            {/* condition grid button */}
            <button
              onClick={() => setPickerOpen(p => !p)}
              title="Pick a condition"
              style={{
                alignSelf:'flex-end', padding:'10px 10px 10px 12px',
                background:'none', border:'none', cursor:'pointer',
                color: pickerOpen ? 'var(--acc)' : 'var(--t3)',
                display:'flex', transition:'color .15s', flexShrink:0,
              }}
            >
              <GridIcon s={18}/>
            </button>

            {/* textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Describe your symptoms…"
              rows={1}
              style={{
                flex:1, resize:'none', border:'none', outline:'none',
                background:'transparent', color:'var(--t1)',
                fontFamily:'inherit', fontSize:14, lineHeight:1.6,
                padding:'10px 6px', minHeight:42, overflowY:'auto',
              }}
            />

            {/* mic */}
            <button
              onClick={toggleRecording}
              title={recording ? 'Stop recording' : 'Voice input'}
              className={recording ? 'mic-active' : ''}
              style={{
                alignSelf:'flex-end', padding:'10px 8px',
                background:'none', border:'none', cursor:'pointer',
                color: recording ? '#ef4444' : 'var(--t3)',
                display:'flex', alignItems:'center', position:'relative',
                transition:'color .15s', flexShrink:0, borderRadius:8,
              }}
            >
              <MicIcon s={18}/>
              {recording && <span className="rec-dot"/>}
            </button>

            {/* send */}
            <button
              onClick={send}
              disabled={!text.trim() || loading}
              title="Send"
              style={{
                alignSelf:'flex-end', margin:'6px 8px 6px 4px',
                width:34, height:34, borderRadius:9, border:'none',
                background: text.trim() && !loading
                  ? 'linear-gradient(135deg,#10a37f,#0d8a6c)'
                  : 'var(--bg4)',
                color: text.trim() && !loading ? '#fff' : 'var(--t3)',
                cursor: text.trim() && !loading ? 'pointer' : 'default',
                display:'flex', alignItems:'center', justifyContent:'center',
                transition:'all .15s', flexShrink:0,
              }}
            >
              <SendIcon s={15}/>
            </button>
          </div>

          {recording && (
            <div style={{ marginTop:5, fontSize:12, display:'flex', alignItems:'center', gap:6 }}>
              <span style={{
                width:7, height:7, borderRadius:'50%', background:'#ef4444',
                display:'inline-block', flexShrink:0,
                animation:'recPulse 1.1s ease-in-out infinite',
              }}/>
              <span style={{
                color: interimText ? '#fca5a5' : '#ef4444',
                fontStyle: interimText ? 'italic' : 'normal',
                overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1,
              }}>
                {interimText || 'Listening…'}
              </span>
            </div>
          )}

          <p style={{ textAlign:'center', fontSize:11, color:'var(--t3)', marginTop:8 }}>
            <button
              onClick={() => onEmergency?.(null)}
              style={{
                background:'none', border:'none', cursor:'pointer',
                color:'#ef4444', fontWeight:600, fontSize:11,
                fontFamily:'inherit', padding:0,
                textDecoration:'underline', textDecorationStyle:'dotted',
              }}
            >
              Emergency? Call 112
            </button>
            &nbsp;&middot;&nbsp; Not a substitute for professional medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}

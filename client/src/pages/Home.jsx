import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBox';
import LanguageSelector from '../components/LanguageSelector';
import EmergencyModal from '../components/EmergencyModal';
import { MenuIcon } from '../components/Icons';
import {
  getSessions, createSession, deleteSession,
  loadSession, saveSession, setCurrentSessionId,
  getCurrentSessionId, updateSessionTitle,
} from '../utils/localStorage';
import { sendMessage } from '../services/api';

export default function Home() {
  const [language,   setLanguage]   = useState('english');
  const [sessions,   setSessions]   = useState(() => getSessions());
  const [currentId,  setCurrentId]  = useState(() => getCurrentSessionId());
  const [messages,   setMessages]   = useState(() => {
    const id = getCurrentSessionId();
    return id ? loadSession(id) : [];
  });
  const [loading,       setLoading]       = useState(false);
  const [drawerOpen,    setDrawerOpen]    = useState(false);
  const [isMobile,      setIsMobile]      = useState(window.innerWidth < 768);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [emergencyCtx,  setEmergencyCtx]  = useState(null);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  function refresh() { setSessions(getSessions()); }

  function openEmergency(ctx) {
    setEmergencyCtx(ctx);
    setEmergencyOpen(true);
  }

  function handleNewChat() {
    setCurrentId(null); setCurrentSessionId(null); setMessages([]); setDrawerOpen(false);
  }

  function handleSelectSession(id) {
    setCurrentId(id); setCurrentSessionId(id); setMessages(loadSession(id)); setDrawerOpen(false);
  }

  function handleDeleteSession(id) {
    deleteSession(id); refresh();
    if (id === currentId) { setCurrentId(null); setCurrentSessionId(null); setMessages([]); }
  }

  /* ── central send handler (owns all session logic) ── */
  async function handleSend(text) {
    if (!text.trim() || loading) return;

    let sid = currentId;
    if (!sid) {
      sid = createSession(text.trim());
      setCurrentId(sid);
      setCurrentSessionId(sid);
      refresh();
    }

    const userMsg = { id: Date.now(), role:'user', text: text.trim() };
    const withUser = [...messages, userMsg];
    setMessages(withUser);
    saveSession(sid, withUser);
    setLoading(true);

    try {
      const [data] = await Promise.all([
        sendMessage(text.trim(), language),
        new Promise(r => setTimeout(r, 1200 + Math.random() * 800)),
      ]);
      const botMsg = { id: Date.now()+1, role:'bot', data, text:'' };
      const final  = [...withUser, botMsg];
      setMessages(final);
      saveSession(sid, final);
      if (data?.possibleCondition?.name) {
        updateSessionTitle(sid, data.possibleCondition.name);
        refresh();
      }
    } catch (err) {
      const errText = err.response?.data?.error || 'Something went wrong. Please try again.';
      const errMsg  = { id: Date.now()+1, role:'bot', type:'error', text:errText };
      const final   = [...withUser, errMsg];
      setMessages(final);
      saveSession(sid, final);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display:'flex', width:'100vw', height:'100vh', overflow:'hidden' }}>

      {!isMobile && (
        <Sidebar sessions={sessions} currentId={currentId}
          onSelect={handleSelectSession} onNew={handleNewChat}
          onDelete={handleDeleteSession} mobile={false}/>
      )}

      {isMobile && drawerOpen && (
        <>
          <div className="overlay fade-in" onClick={() => setDrawerOpen(false)}/>
          <Sidebar sessions={sessions} currentId={currentId}
            onSelect={handleSelectSession} onNew={handleNewChat}
            onDelete={handleDeleteSession} mobile={true}
            onClose={() => setDrawerOpen(false)}/>
        </>
      )}

      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, height:'100vh', background:'var(--bg1)' }}>

        {/* Header */}
        <header style={{
          height:54, flexShrink:0, display:'flex', alignItems:'center',
          justifyContent:'space-between', padding:'0 16px',
          borderBottom:'1px solid var(--bd)', background:'var(--bg2)',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            {isMobile && (
              <button onClick={() => setDrawerOpen(true)}
                style={{ background:'none', border:'none', color:'var(--t2)', cursor:'pointer', padding:'4px 6px 4px 0', display:'flex' }}>
                <MenuIcon s={20}/>
              </button>
            )}
            <span style={{ fontWeight:700, fontSize:16, color:'var(--t1)' }}>SwasthAI</span>
            <span style={{
              fontSize:10, fontWeight:600, color:'var(--acc)',
              background:'rgba(16,163,127,0.12)', border:'1px solid rgba(16,163,127,0.25)',
              borderRadius:4, padding:'2px 7px',
            }}>Health AI</span>
          </div>
          <LanguageSelector language={language} onChange={setLanguage}/>
        </header>

        <ChatBox
          language={language}
          messages={messages}
          loading={loading}
          onSend={handleSend}
          onEmergency={openEmergency}
        />
      </div>

      {emergencyOpen && (
        <EmergencyModal
          context={emergencyCtx}
          onClose={() => setEmergencyOpen(false)}
        />
      )}
    </div>
  );
}

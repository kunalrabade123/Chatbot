const LANGS = [
  { value:'english',  label:'EN' },
  { value:'hindi',    label:'हि' },
  { value:'marathi',  label:'म'  },
  { value:'hinglish', label:'HG' },
];
export default function LanguageSelector({ language, onChange }) {
  return (
    <div style={{ display:'flex', border:'1px solid var(--bd2)', borderRadius:7, overflow:'hidden' }}>
      {LANGS.map(l => (
        <button key={l.value} onClick={() => onChange(l.value)} title={l.value}
          style={{
            padding:'5px 11px', border:'none', cursor:'pointer', fontFamily:'inherit',
            fontSize:12, fontWeight:600, transition:'all .15s',
            background: language === l.value ? '#fff' : 'transparent',
            color: language === l.value ? '#0f766e' : 'var(--t3)',
            borderRight:'1px solid var(--bd)',
          }}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

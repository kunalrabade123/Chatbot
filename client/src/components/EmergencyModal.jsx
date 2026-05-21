import { useState } from 'react';
import { PhoneIcon, CloseIcon, AlertIcon } from './Icons';

const STEPS_GENERIC = [
  'Stay calm — panic makes the situation worse for everyone.',
  'Keep the patient still and in a comfortable position.',
  'Do not give food or water unless instructed by a professional.',
  'Note the exact time symptoms started and any recent events.',
  'Keep the patient warm with a blanket if they feel cold.',
  'Clear the surrounding area of any hazards or sharp objects.',
  'Do not leave the patient alone until help arrives.',
];

const STEPS_BY_KEYWORD = {
  heart: [
    'Have the person sit or lie down in a comfortable position.',
    'Loosen tight clothing around the chest and neck.',
    'If unconscious and not breathing, begin CPR if you are trained.',
    'Do not give food, water, or any medication.',
    'Reassure them and stay with them until help arrives.',
  ],
  breath: [
    'Help the person sit upright — it eases breathing immediately.',
    'Loosen any tight clothing around the neck and chest.',
    'Move them to fresh air if indoors and air quality is poor.',
    'Do not leave them alone at any point.',
  ],
  stroke: [
    'F.A.S.T — Face drooping? Arm weak? Speech slurred? Time to call 112.',
    'Keep the person still. Do not give food, water, or medicine.',
    'If nauseous, gently roll them onto their side (recovery position).',
    'Note the exact time symptoms began — doctors need this.',
    'Stay calm, keep them calm, and do not leave them.',
  ],
  poison: [
    'Do NOT induce vomiting unless Poison Control instructs you to.',
    'If unconscious, place the person on their side (recovery position).',
    'Keep the substance container or label nearby for responders.',
    'Call Poison Control immediately: 1800-11-6117.',
  ],
  seizure: [
    'Clear the area of hard or sharp objects to prevent injury.',
    'Place something soft under their head.',
    'Do NOT restrain the person or put anything in their mouth.',
    'Time the seizure — if it exceeds 5 minutes, call 112 immediately.',
    'After it stops, gently roll them onto their side.',
    'Stay with them until they are fully conscious and aware.',
  ],
  burn: [
    'Cool the burn under cool (not cold) running water for 10–20 minutes.',
    'Do not use ice, butter, or toothpaste on burns.',
    'Cover loosely with a clean, non-fluffy dressing or cloth.',
    'Do not remove clothing or material stuck to the burn.',
  ],
  bleed: [
    'Apply firm pressure to the wound with a clean cloth or bandage.',
    'If the cloth soaks through, add more on top — do not remove it.',
    'Raise the injured limb above heart level if possible.',
    'Maintain steady pressure until professional help arrives.',
  ],
  fall: [
    'Do not move the person if a spine or neck injury is suspected.',
    'Keep the person still and calm until help arrives.',
    'Check that the person is breathing and responsive.',
    'Cover with a blanket to help maintain body warmth.',
  ],
};

function getSteps(context) {
  if (!context) return STEPS_GENERIC;
  const lower = context.toLowerCase();
  for (const [key, steps] of Object.entries(STEPS_BY_KEYWORD)) {
    if (lower.includes(key)) return steps;
  }
  return STEPS_GENERIC;
}

const CONTACTS = [
  { label: 'All Emergencies', num: '112' },
  { label: 'Ambulance',       num: '102' },
  { label: 'Police',          num: '100' },
  { label: 'Fire Brigade',    num: '101' },
  { label: 'Poison Control',  num: '1800-11-6117' },
];

export default function EmergencyModal({ context, onClose }) {
  const [confirming, setConfirming] = useState(false);
  const steps = getSteps(context);

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="fade-in"
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.78)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <div className="scale-in" style={{
        background: '#1a1a1a',
        border: '1px solid #ef4444',
        borderRadius: 16,
        width: '100%', maxWidth: 520,
        maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 0 48px rgba(239,68,68,0.28)',
      }}>

        {/* Header */}
        <div style={{
          background: 'rgba(239,68,68,0.1)',
          borderBottom: '1px solid rgba(239,68,68,0.25)',
          padding: '13px 18px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ color: '#ef4444' }}><AlertIcon s={17}/></span>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#fca5a5', letterSpacing: '0.06em' }}>
              MEDICAL EMERGENCY
            </span>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#606060', display: 'flex', padding: 4, borderRadius: 6,
          }}>
            <CloseIcon s={15}/>
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', padding: '16px 18px 0', flex: 1 }}>

          {context && (
            <div style={{
              background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 14,
              color: '#fca5a5', fontSize: 13, lineHeight: 1.65,
            }}>
              {context}
            </div>
          )}

          {/* Steps */}
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#606060', marginBottom: 11,
            }}>
              What to do right now
            </div>
            <ol style={{ paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
              {steps.map((step, i) => (
                <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{
                    minWidth: 22, height: 22, borderRadius: 5,
                    background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)',
                    color: '#f87171', fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>{i + 1}</span>
                  <span style={{ color: '#c9d1d9', fontSize: 13, lineHeight: 1.65, paddingTop: 3 }}>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Contacts */}
          <div style={{
            background: '#252525', border: '1px solid #333',
            borderRadius: 8, padding: '12px 14px', marginBottom: 16,
          }}>
            <div style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: '#606060', marginBottom: 10,
            }}>
              Emergency Contacts — India
            </div>
            {CONTACTS.map(({ label, num }, i) => (
              <div key={num} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '7px 0',
                borderBottom: i < CONTACTS.length - 1 ? '1px solid #2f2f2f' : 'none',
              }}>
                <span style={{ fontSize: 12, color: '#a0a0a0' }}>{label}</span>
                <a href={`tel:${num}`} style={{
                  fontSize: 13, fontWeight: 600, color: '#f87171',
                  textDecoration: 'none', letterSpacing: '0.04em',
                }}>{num}</a>
              </div>
            ))}
          </div>
        </div>

        {/* Footer — primary call button */}
        <div style={{ padding: '12px 18px 18px', flexShrink: 0, borderTop: '1px solid #252525' }}>
          {confirming ? (
            <div className="scale-in" style={{
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 10, padding: '14px 16px',
            }}>
              <p style={{
                color: '#fca5a5', fontSize: 13, fontWeight: 500,
                marginBottom: 12, textAlign: 'center', lineHeight: 1.5,
              }}>
                This will dial <strong style={{ color: '#f87171' }}>112</strong> on your device.<br/>
                Only call if this is a real emergency.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setConfirming(false)} style={{
                  flex: 1, padding: 11, border: '1px solid #3a3a3a',
                  borderRadius: 8, background: 'transparent',
                  color: '#a0a0a0', fontSize: 13, fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  Cancel
                </button>
                <a
                  href="tel:112"
                  onClick={() => setConfirming(false)}
                  style={{
                    flex: 2, padding: 11, border: 'none',
                    borderRadius: 8, background: '#ef4444',
                    color: '#fff', fontSize: 14, fontWeight: 700,
                    cursor: 'pointer', fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    textDecoration: 'none',
                  }}
                >
                  <PhoneIcon s={15}/> Yes, Call 112 Now
                </a>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{
                width: '100%', padding: '13px 0',
                background: 'linear-gradient(135deg,#ef4444,#dc2626)',
                border: 'none', borderRadius: 10,
                color: '#fff', fontSize: 15, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                boxShadow: '0 4px 20px rgba(239,68,68,0.35)',
                transition: 'opacity .15s',
              }}
            >
              <PhoneIcon s={18}/>
              Call Emergency — 112
            </button>
          )}
          <p style={{ textAlign: 'center', fontSize: 11, color: '#4a4a4a', marginTop: 9 }}>
            Not a substitute for professional emergency services.
          </p>
        </div>

      </div>
    </div>
  );
}

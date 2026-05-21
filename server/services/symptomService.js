const remediesDB = require('../data/remedies.json');

// Hinglish romanized keywords for each condition
const HINGLISH_KEYWORDS = {
  viral_fever: [
    'bukhar','bukhaar','tez bukhar','body garam','temperature high','temp high',
    'fever aa gaya','fever hai','fever ho gaya','body hot hai','garam lag raha',
    'sar garam','body mein tez garmi','temperature badh gayi'
  ],
  cold_cough: [
    'khansi','khaansi','sardi','zukam','jukam','naak band','naak beh rahi',
    'gala kharab','gale mein dard','sardi jukam','cold lag gaya','throat kharab',
    'sardi ho gayi','cough aa raha','khansi ho rahi','gala dard','naak bahna',
    'runny naak','throat pain hai','sardi aa gayi'
  ],
  headache: [
    'sar dard','sir dard','sir mein dard','sar mein dard','head dard',
    'dimaag dard','mathha dard','head mein dard','sar phata ja raha',
    'sir bhaari hai','migraine hai','sar chakra raha'
  ],
  stomach_pain: [
    'pet dard','pait dard','pet mein dard','pait mein dard','stomach dard',
    'tummy mein dard','acidity ho rahi','gas ban rahi','pet kharab',
    'khana nahi pachta','digestion kharab','pet mein jalan','pet mein ainthan',
    'pait mein maro','acidity hai','gas hai','stomach mein dard'
  ],
  vomiting: [
    'ulti','ulti aa rahi','vomiting ho rahi','jee machlana','jee machla raha',
    'nausea aa raha','ubal aa raha','pet mein ulta','ulti jaisi feeling',
    'vomit aa rahi','jee machal raha','ulti ho rahi'
  ],
  body_pain: [
    'badan dard','body dard','haath pair dard','muscle dard','joint dard',
    'kamzori','thakaan','weakness','pair dard','haath dard','body ache',
    'tang dard','body mein dard','pura badan dard','muscles mein dard',
    'thaka hua','kamzor lag raha','body toot rahi'
  ],
  dehydration: [
    'pani ki kami','pyaas lag rahi','muh sookha','chakkar aa raha',
    'dizzy feel','sir chakkar','pani zyada pi raha','dehydrated feel',
    'muh dry hai','chakkar aa rahe','halka lag raha','bahut pyaas'
  ]
};

const VALID_LANGUAGES = ['english','hindi','marathi','hinglish'];

function detectLanguage(message) {
  if (/[ऀ-ॿ]/.test(message)) {
    const marathiWords = ['आहे','आला','आले','घ्या','करा','नाही','माझा','मला','आणि','पण'];
    if (marathiWords.some(w => message.includes(w))) return 'marathi';
    return 'hindi';
  }
  // Detect Hinglish: Latin script with Hindi connective words
  const hinglishMarkers = ['mujhe','mera','meri','mein','hai','ho','gaya','raha','rahi',
    'bahut','zyada','thoda','aur','kuch','lag raha','ho raha'];
  const lower = message.toLowerCase();
  if (hinglishMarkers.some(m => lower.includes(m))) return 'hinglish';
  return 'english';
}

function normalizeText(text) {
  return text.toLowerCase().trim();
}

function matchCondition(message, language) {
  const normalized = normalizeText(message);
  const conditions = remediesDB.conditions;
  const matches = [];

  for (const [key, condition] of Object.entries(conditions)) {
    // Check standard language keywords
    const langsToCheck = ['english','hindi','marathi'];
    let found = false;
    for (const lang of langsToCheck) {
      const keywords = condition.keywords[lang] || [];
      const matched = keywords.filter(kw => normalized.includes(kw.toLowerCase()));
      if (matched.length > 0) {
        matches.push({ key, condition, score: matched.length, matchedKeywords: matched });
        found = true;
        break;
      }
    }
    // Check Hinglish keywords if not already matched
    if (!found && HINGLISH_KEYWORDS[key]) {
      const hinglishMatched = HINGLISH_KEYWORDS[key].filter(kw => normalized.includes(kw.toLowerCase()));
      if (hinglishMatched.length > 0) {
        matches.push({ key, condition, score: hinglishMatched.length, matchedKeywords: hinglishMatched });
      }
    }
  }

  if (matches.length === 0) return null;
  matches.sort((a, b) => b.score - a.score);
  return matches[0];
}

function buildResponse(conditionData, language, detectedSymptoms, timestamp) {
  // Hinglish uses English responses
  const responseLang = language === 'hinglish' ? 'english' : (language || 'english');
  const data = conditionData[responseLang] || conditionData['english'];

  const safetyNotes = {
    english:  { title: 'Important Medical Advice', message: 'Please consult a qualified doctor before taking any medicine. Do not self-medicate.' },
    hindi:    { title: 'महत्वपूर्ण चिकित्सीय सलाह', message: 'कोई भी दवा लेने से पहले डॉक्टर से सलाह लें।' },
    marathi:  { title: 'महत्वाची वैद्यकीय सूचना', message: 'कोणतीही औषधे घेण्यापूर्वी डॉक्टरांचा सल्ला घ्या.' },
    hinglish: { title: 'Important Medical Advice', message: 'Koi bhi dawai lene se pehle doctor se zaroor milein. Self-medication mat karein.' }
  };

  const disclaimers = {
    english:  'This chatbot provides general health guidance only. Always consult a licensed doctor before taking medicines or starting treatment.',
    hindi:    'यह चैटबॉट केवल सामान्य स्वास्थ्य मार्गदर्शन प्रदान करता है। दवाइयाँ लेने से पहले डॉक्टर से परामर्श लें।',
    marathi:  'हा चॅटबॉट केवळ सामान्य आरोग्य मार्गदर्शन प्रदान करतो. औषधे घेण्यापूर्वी डॉक्टरांचा सल्ला घ्या.',
    hinglish: 'Yeh chatbot sirf general health guidance deta hai. Dawai lene se pehle doctor se zaroor milein.'
  };

  return {
    success: true,
    detectedSymptoms,
    possibleCondition: { name: data.name, severity: data.severity, description: data.description },
    remedies: data.remedies,
    recommendedMedicines: data.recommendedMedicines,
    dietSuggestions: data.dietSuggestions,
    thingsToAvoid: data.thingsToAvoid,
    emergencyWarning: data.emergencyWarning,
    doctorConsultation: data.doctorConsultation,
    medicineSafetyNote: safetyNotes[language] || safetyNotes.english,
    language: responseLang,
    disclaimer: disclaimers[language] || disclaimers.english,
    timestamp
  };
}

function processSymptoms(message, language) {
  const timestamp = new Date().toISOString();
  const detectedLang = detectLanguage(message);
  const lang = language && VALID_LANGUAGES.includes(language) ? language : detectedLang;

  const match = matchCondition(message, lang);

  if (!match) {
    const responseLang = lang === 'hinglish' ? 'english' : lang;
    const fallback = remediesDB.fallback;
    const fallbackData = fallback[responseLang] || fallback.english;
    const safetyNotes = {
      english:  'Please consult a doctor before taking any medicine.',
      hindi:    'कोई भी दवा लेने से पहले डॉक्टर से सलाह लें।',
      marathi:  'कोणतीही औषधे घेण्यापूर्वी डॉक्टरांचा सल्ला घ्या.',
      hinglish: 'Dawai lene se pehle doctor se milein.'
    };
    const disclaimers = {
      english:  'This chatbot provides general health guidance only and is not a substitute for professional medical advice.',
      hindi:    'यह चैटबॉट केवल सामान्य स्वास्थ्य मार्गदर्शन प्रदान करता है।',
      marathi:  'हा चॅटबॉट केवळ सामान्य आरोग्य मार्गदर्शन प्रदान करतो.',
      hinglish: 'Yeh chatbot sirf general health guidance deta hai.'
    };
    return {
      success: true,
      detectedSymptoms: [],
      possibleCondition: { name: fallbackData.name, severity: fallbackData.severity, description: fallbackData.description },
      remedies: fallbackData.remedies,
      recommendedMedicines: fallbackData.recommendedMedicines,
      dietSuggestions: fallbackData.dietSuggestions,
      thingsToAvoid: fallbackData.thingsToAvoid,
      emergencyWarning: fallbackData.emergencyWarning,
      doctorConsultation: fallbackData.doctorConsultation,
      medicineSafetyNote: { title: 'Medical Advice', message: safetyNotes[lang] || safetyNotes.english },
      language: responseLang,
      disclaimer: disclaimers[lang] || disclaimers.english,
      timestamp
    };
  }

  return buildResponse(match.condition, lang, match.matchedKeywords, timestamp);
}

module.exports = { processSymptoms };

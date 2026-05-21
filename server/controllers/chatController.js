const { processSymptoms } = require('../services/symptomService');

function handleChat(req, res) {
  const { message, language } = req.body;

  if (!message || typeof message !== 'string' || message.trim() === '') {
    return res.status(400).json({ success: false, error: 'Message is required.' });
  }

  if (message.trim().length > 1000) {
    return res.status(400).json({ success: false, error: 'Message is too long.' });
  }

  try {
    const result = processSymptoms(message.trim(), language);
    res.json(result);
  } catch (err) {
    console.error('Chat processing error:', err);
    res.status(500).json({ success: false, error: 'Internal server error. Please try again.' });
  }
}

module.exports = { handleChat };

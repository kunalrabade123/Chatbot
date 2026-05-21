import axios from 'axios';

export async function sendMessage(message, language) {
  const response = await axios.post('/api/chat', { message, language });
  return response.data;
}

require('dotenv').config();

module.exports = {
  host: process.env.OLLAMA_HOST || '100.120.70.80',
  port: process.env.OLLAMA_PORT || '11434',
  modelImage: process.env.OLLAMA_MODEL_IMAGE || 'llava',
  modelAudio: process.env.OLLAMA_MODEL_AUDIO || 'whisper',

  get baseUrl() {
    return `http://${this.host}:${this.port}`;
  },

  get generateUrl() {
    return `${this.baseUrl}/api/generate`;
  },

  get tagsUrl() {
    return `${this.baseUrl}/api/tags`;
  },

  get pullUrl() {
    return `${this.baseUrl}/api/pull`;
  }
};

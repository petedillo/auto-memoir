const axios = require('axios');
const fs = require('fs').promises;
const ollamaConfig = require('../config/ollama');

class OllamaService {
  async checkConnection() {
    try {
      const response = await axios.get(ollamaConfig.tagsUrl, {
        timeout: 5000
      });
      return response.status === 200;
    } catch (error) {
      console.error('Ollama connection check failed:', error.message);
      return false;
    }
  }

  async getAvailableModels() {
    try {
      const response = await axios.get(ollamaConfig.tagsUrl, {
        timeout: 10000
      });
      return response.data.models || [];
    } catch (error) {
      throw new Error(`Failed to get models: ${error.message}`);
    }
  }

  async checkModelExists(modelName) {
    try {
      const models = await this.getAvailableModels();
      return models.some(model => model.name.includes(modelName));
    } catch (error) {
      console.error('Error checking model existence:', error.message);
      return false;
    }
  }

  async pullModel(modelName) {
    try {
      console.log(`Pulling model: ${modelName}...`);
      const response = await axios.post(
        ollamaConfig.pullUrl,
        { name: modelName },
        {
          timeout: 300000,
          responseType: 'stream'
        }
      );

      return new Promise((resolve, reject) => {
        let lastStatus = '';

        response.data.on('data', (chunk) => {
          try {
            const lines = chunk.toString().split('\n').filter(line => line.trim());
            lines.forEach(line => {
              const data = JSON.parse(line);
              if (data.status && data.status !== lastStatus) {
                console.log(`Model pull: ${data.status}`);
                lastStatus = data.status;
              }
            });
          } catch (e) {
            // Ignore parse errors for incomplete chunks
          }
        });

        response.data.on('end', () => {
          console.log(`Model ${modelName} pulled successfully`);
          resolve(true);
        });

        response.data.on('error', (error) => {
          reject(new Error(`Failed to pull model: ${error.message}`));
        });
      });
    } catch (error) {
      throw new Error(`Failed to pull model: ${error.message}`);
    }
  }

  async fileToBase64(filePath) {
    try {
      const buffer = await fs.readFile(filePath);
      return buffer.toString('base64');
    } catch (error) {
      throw new Error(`Failed to convert file to base64: ${error.message}`);
    }
  }

  async generateWithImage(imagePath, prompt = 'Describe this image in detail') {
    try {
      const modelName = ollamaConfig.modelImage;

      const modelExists = await this.checkModelExists(modelName);
      if (!modelExists) {
        console.log(`Model ${modelName} not found, pulling...`);
        await this.pullModel(modelName);
      }

      const imageBase64 = await this.fileToBase64(imagePath);

      const response = await axios.post(
        ollamaConfig.generateUrl,
        {
          model: modelName,
          prompt: prompt,
          images: [imageBase64],
          stream: false
        },
        {
          timeout: 120000,
          headers: { 'Content-Type': 'application/json' }
        }
      );

      return response.data.response || response.data;
    } catch (error) {
      throw new Error(`Ollama image generation failed: ${error.message}`);
    }
  }

  async generateWithAudio(audioPath, prompt = 'Transcribe this audio') {
    try {
      const modelName = ollamaConfig.modelAudio;

      const modelExists = await this.checkModelExists(modelName);
      if (!modelExists) {
        console.log(`Model ${modelName} not found, pulling...`);
        await this.pullModel(modelName);
      }

      const audioBase64 = await this.fileToBase64(audioPath);

      const response = await axios.post(
        ollamaConfig.generateUrl,
        {
          model: modelName,
          prompt: prompt,
          audio: audioBase64,
          stream: false
        },
        {
          timeout: 120000,
          headers: { 'Content-Type': 'application/json' }
        }
      );

      return response.data.response || response.data;
    } catch (error) {
      throw new Error(`Ollama audio generation failed: ${error.message}`);
    }
  }

  async generate(filePath, type, customPrompt = null) {
    if (type === 'picture') {
      const prompt = customPrompt || 'Describe this image in detail';
      return await this.generateWithImage(filePath, prompt);
    } else if (type === 'audio') {
      const prompt = customPrompt || 'Transcribe this audio';
      return await this.generateWithAudio(filePath, prompt);
    } else {
      throw new Error(`Unsupported type: ${type}`);
    }
  }
}

module.exports = new OllamaService();

# Auto-Memoir - AI-Powered Living Memoir Generator

Create beautiful, AI-generated memoirs from your photos and audio recordings. Auto-Memoir uses advanced AI to analyze your memories and craft a living, evolving memoir that grows with your life story.

## 🎯 Vision

Auto-Memoir transforms your personal photos and audio recordings into a rich, narrative memoir. Share your life stories through images and voice, and let AI weave them into a cohesive, meaningful autobiography that captures the essence of your experiences.

## ✨ Features

- 📸 **Photo Analysis** - Upload pictures and get AI-generated descriptions and context
- 🎤 **Audio Transcription** - Record your stories and memories, automatically transcribed
- 🤖 **AI-Powered Narrative** - Ollama integration for intelligent memoir generation
- 🔄 **Real-time Processing** - WebSocket updates for live job status
- 📊 **Job Tracking** - PostgreSQL database for managing all your memoir entries
- 🐳 **Docker Ready** - Containerized deployment with hot reload for development

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Access to Ollama server (default: 100.120.70.80:11434)
- Node.js 18+ (for local development)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/petedillo/auto-memoir.git
cd auto-memoir
```

2. Start the application:
```bash
docker-compose up -d
```

3. Access the web interface:
```
http://localhost:3001
```

## 📖 How to Use

1. **Open the Web Interface** - Navigate to http://localhost:3001
2. **Upload a Photo** - Share a picture from your life
3. **Upload Audio** - Record or upload an audio file telling the story
4. **Watch AI Process** - Real-time updates as AI analyzes your memories
5. **View Your Memoir** - Get AI-generated descriptions and narratives

## 🏗️ Architecture

### Tech Stack

- **Backend**: Express.js with Node.js
- **Database**: PostgreSQL for job tracking
- **AI Engine**: Ollama (llama3.2 model)
- **Real-time**: Socket.io WebSocket
- **Deployment**: Docker & Docker Compose
- **File Processing**: Multer for uploads

### Project Structure

```
auto-memoir/
├── src/
│   ├── config/          # Database and Ollama configuration
│   ├── routes/          # API endpoints (audio, picture, job, health)
│   ├── services/        # Business logic (jobs, Ollama, processor)
│   ├── websocket/       # WebSocket handler for real-time updates
│   ├── middleware/      # File upload & error handling
│   └── index.js         # Main server entry point
├── public/
│   └── test.html        # Web interface
├── db/
│   └── init.sql         # Database schema
├── uploads/             # Temporary file storage
├── docker-compose.yml   # Docker services
└── Dockerfile           # Container image
```

## 📡 API Endpoints

### REST API

- `GET /api/health` - Health check (database + Ollama)
- `POST /api/audio` - Upload audio file, returns jobId
- `POST /api/picture` - Upload picture, returns jobId
- `GET /api/job/:jobId` - Get job status and AI-generated result

### WebSocket Events

**Client → Server:**
- `subscribe: { jobId }` - Subscribe to job updates
- `unsubscribe: { jobId }` - Unsubscribe from job

**Server → Client:**
- `connected` - Connection confirmation
- `job:status` - Status changed
- `job:progress` - Progress update
- `job:completed` - AI processing complete with results
- `job:failed` - Processing failed

## 🔧 Configuration

Edit `.env` to configure:

```env
# Server
PORT=3000

# Ollama AI Server
OLLAMA_HOST=100.120.70.80
OLLAMA_PORT=11434
OLLAMA_MODEL_IMAGE=llava      # Vision model for photos
OLLAMA_MODEL_AUDIO=whisper    # Audio model for transcription

# File Upload
MAX_FILE_SIZE=52428800         # 50MB
```

## 🎨 Usage Examples

### Upload a Photo via API

```bash
curl -X POST http://localhost:3001/api/picture \
  -F "picture=@/path/to/photo.jpg"
```

Response:
```json
{
  "jobId": "abc-123-def",
  "status": "pending",
  "type": "picture"
}
```

### Upload Audio via API

```bash
curl -X POST http://localhost:3001/api/audio \
  -F "audio=@/path/to/story.mp3"
```

### Check Processing Status

```bash
curl http://localhost:3001/api/job/abc-123-def
```

## 🔄 How It Works

1. **Upload** - User uploads photo or audio file
2. **Job Created** - System creates a job record (status: pending)
3. **Background Processing** - Job processor picks up pending jobs every 5s
4. **AI Analysis** - File sent to Ollama server for processing
   - Photos: Analyzed by llava vision model
   - Audio: Transcribed by whisper model
5. **Real-time Updates** - WebSocket emits progress to subscribed clients
6. **Result Stored** - AI-generated memoir text saved to database
7. **Cleanup** - Original files cleaned up after processing

## 🛠️ Development

### Local Development

```bash
# Install dependencies
npm install

# Start with hot reload
npm run dev
```

### Docker Development

```bash
# Rebuild and restart
docker-compose up --build

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## 🔍 Health Monitoring

Check system health:
```bash
curl http://localhost:3001/api/health
```

Response:
```json
{
  "status": "healthy",
  "database": "connected",
  "ollama": "connected"
}
```

## 📝 Roadmap

- [ ] Multi-user support with authentication
- [ ] Timeline view of memoir entries
- [ ] Export memoir as PDF or website
- [ ] Photo tagging and categorization
- [ ] Family tree integration
- [ ] Collaborative memoirs
- [ ] Voice cloning for audio playback
- [ ] Video support

## 🤝 Contributing

Contributions welcome! This is an open-source project to help people preserve their life stories.

## 📄 License

ISC

## 🙏 Acknowledgments

- Powered by [Ollama](https://ollama.ai/) for local AI processing
- Built with Express.js, Socket.io, and PostgreSQL
- Inspired by the desire to preserve family memories

---

**Made with ❤️ to help preserve life stories for future generations**

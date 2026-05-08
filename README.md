# 🛰️ ISS Command Center

A real-time, interactive dashboard that tracks the International Space Station (ISS) and integrates an AI assistant to answer questions about the station's current status and space news.

## ✨ Features

- **Real-Time Orbit Tracking**: Live mapping of the ISS position using Leaflet and the Open-Notify API.
- **Dynamic Velocity Charts**: Smooth, gradient-filled speed history charts powered by Chart.js.
- **Space News Feed**: Latest space exploration news fetched from the Spaceflight News API with built-in client-side search and sorting.
- **Mission AI Assistant**: A context-aware chatbot powered by Mistral 7B (via Hugging Face) that answers user queries strictly based on the real-time data visible on the dashboard.
- **Premium Glassmorphism UI**: Beautiful dark-mode aesthetic with custom animations and responsive layout.

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Pure CSS with Custom Properties (Dark Theme, Glassmorphism)
- **Map Integration**: `react-leaflet` & `leaflet` with Carto Dark tiles
- **Data Visualization**: `chart.js` & `react-chartjs-2`
- **State Management**: React Context + `useReducer`
- **AI Integration**: Hugging Face Inference API (`Mistral-7B-Instruct-v0.2`)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/iss-command-center.git
cd iss-command-center
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Open the `.env` file and add your Hugging Face API token:

```env
VITE_AI_TOKEN=your_huggingface_token_here
```
*(You can get a free token from [Hugging Face Settings](https://huggingface.co/settings/tokens))*

### 4. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## 🧠 AI Assistant Architecture

The **Mission AI** chatbot operates strictly using Prompt Engineering and Context Injection. It is not an autonomous agent. 

1. **Context Building**: The app compiles the current ISS state (latitude, longitude, speed) and the latest news articles into a structured JSON format.
2. **Prompt Construction**: This context is injected into a strict system prompt instructing the LLM to only answer based on the provided dashboard data.
3. **Execution**: The prompt is sent to the Mistral 7B model via the Hugging Face API, ensuring fast, constrained, and accurate responses.

## 📡 APIs Used

- **ISS Position**: [Open-Notify ISS Now](http://open-notify.org/Open-Notify-API/ISS-Location-Now/)
- **Space News**: [Spaceflight News API](https://api.spaceflightnewsapi.net/v4/docs/)
- **AI Inference**: [Hugging Face Inference API](https://huggingface.co/docs/api-inference/index)

## 📄 License

This project is open-source and available under the MIT License.

# Aura | Offline AI Educational Assistant

Aura is a high-performance, offline-first AI educational assistant designed for learners in low-connectivity regions. It leverages local machine learning to provide intelligent tutoring without requiring an internet connection.

## 🚀 Features

- **Offline AI Assistant**: Powered by `Xenova/LaMini-Flan-T5-77M` running locally in your browser via Web Workers and Transformers.js.
- **PWA Ready**: Installable on mobile and desktop devices with full caching support for offline usage.
- **LMS Portal**: Integrated learning management dashboard to track your offline course progress.
- **Glassmorphic UI**: A premium, modern interface with smooth animations and responsive design.
- **Local History**: Chat history and course progress are persisted locally using IndexedDB.

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript 6
- **Build Tool**: Vite 7
- **AI Engine**: @huggingface/transformers (Transformers.js)
- **Database**: localforage (IndexedDB)
- **Icons**: Lucide React
- **PWA**: vite-plugin-pwa

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔋 Offline Mode

The first time you use Aura, it will download the lightweight AI model (approx 150MB). Once downloaded, the model is cached in the browser's IndexedDB and will never need to be downloaded again, allowing for 100% offline intelligence.

---
Built with ❤️ for Educational Accessibility.

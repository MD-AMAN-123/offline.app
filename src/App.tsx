import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Zap, BookOpen, MessageSquare, Home, PlayCircle, Award } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import localforage from 'localforage';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
};

type WorkerResponse = {
  type: 'progress' | 'complete' | 'error';
  data: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  id?: string;
  error?: string;
};

// Use Web Worker for AI model to avoid blocking UI
const worker = new Worker(new URL('./worker.ts', import.meta.url), {
  type: 'module'
});

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [modelStatus, setModelStatus] = useState<string>('Not Loaded');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [activeTab, setActiveTab] = useState<'lms' | 'chat'>('lms');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const onWorkerMessage = useCallback((e: MessageEvent<WorkerResponse>) => {
    switch (e.data.type) {
      case 'progress':
        setModelStatus(e.data.data.status);
        if (e.data.data.status === 'progress' || e.data.data.status === 'download') {
           setLoadingProgress(Math.round(e.data.data.progress) || 0);
        } else if (e.data.data.status === 'ready') {
           setIsReady(true);
           setModelStatus('Ready Offline');
           setLoadingProgress(100);
        }
        break;
      case 'complete':
        setMessages(prev => [...prev, {
          id: e.data.id || uuidv4(),
          text: e.data.data,
          sender: 'ai',
          timestamp: new Date()
        }]);
        setIsTyping(false);
        break;
      case 'error':
        setMessages(prev => [...prev, {
          id: uuidv4(),
          text: `Error: ${e.data.error}`,
          sender: 'ai',
          timestamp: new Date()
        }]);
        setIsTyping(false);
        break;
      default:
        break;
    }
  }, []);

  useEffect(() => {
    // Load cached messages if any
    const loadMessages = async () => {
      const cachedMessages: Message[] | null = await localforage.getItem('chatHistory');
      if (cachedMessages && cachedMessages.length > 0) {
        setMessages(cachedMessages);
      } else {
        // Initial greeting
        setMessages([{
          id: uuidv4(),
          text: "Hello! I'm your offline AI assistant. I run entirely on your device and don't need an internet connection to work. Ask me about your courses or anything else!",
          sender: 'ai',
          timestamp: new Date()
        }]);
      }
    };
    loadMessages();

    // Online status listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Handle messages from the Web Worker
    worker.addEventListener('message', onWorkerMessage);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      worker.removeEventListener('message', onWorkerMessage);
    };
  }, [onWorkerMessage]);

  useEffect(() => {
    if (activeTab === 'chat' && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  useEffect(() => {
    localforage.setItem('chatHistory', messages);
  }, [messages]);


  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: uuidv4(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    if (!isReady && modelStatus === 'Not Loaded') {
      setModelStatus('Initializing Model...');
    }

    worker.postMessage({
      id: uuidv4(),
      text: userMessage.text,
      type: 'generate'
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  // Simulated LMS Data
  const lmsCourses = [
    { id: 1, title: 'Digital Literacy Fundamentals', desc: 'Learn how to navigate the internet, stay safe online, and use digital tools.', progress: 75, color: '#f97316', bgClass: 'orange', icon: <BookOpen size={24} /> },
    { id: 2, title: 'Modern Agriculture Practices', desc: 'Boost your yield with modern, sustainable offline farming strategies.', progress: 12, color: '#3b82f6', bgClass: 'blue', icon: <PlayCircle size={24} /> },
    { id: 3, title: 'Mobile Business Basics', desc: 'Manage your finances and micro-business directly from your phone.', progress: 100, color: '#a855f7', bgClass: 'purple', icon: <Award size={24} /> },
  ];

  return (
    <>
      {(!isReady && modelStatus !== 'Not Loaded' && modelStatus !== 'ready') && (
        <div className="init-screen glass-panel">
          <div className="spinner"></div>
          <div className="welcome-box">
             <h2>Initializing AI Assistant</h2>
             <p>Setting up local models for offline usage...</p>
             <p style={{fontSize: '0.8rem', marginTop: '0.5rem', color: '#6366f1'}}>{modelStatus}</p>
          </div>
          <div className="progress-container">
             <div className="progress-bar" style={{ width: `${loadingProgress}%` }}></div>
          </div>
        </div>
      )}

      <header className="app-header glass-panel">
        <div className="header-title">
          <Zap size={24} color="#a5b4fc" />
          <span>Aura Educational</span>
        </div>
        <div className={`online-status ${isOnline ? 'online' : 'offline'}`}>
          <div className="status-dot"></div>
          {isOnline ? 'Online Cache Active' : 'Offline Mode'}
        </div>
      </header>

      <div className="main-content">
        {/* LMS Portal View */}
        <div className={`view-panel lms-view ${activeTab === 'lms' ? 'active' : ''}`}>
          <div className="lms-container">
            <div className="lms-header">
              <h1>Welcome Back, Learner!</h1>
              <p>Continue your offline learning journey without interruption.</p>
            </div>
            
            <div className="section-title">
              My Courses <span className="badge">3 Enrolled</span>
            </div>
            
            <div className="course-grid">
              {lmsCourses.map((course) => (
                <div className="course-card" key={course.id}>
                  <div className={`course-icon-bg ${course.bgClass}`}>
                    {course.icon}
                  </div>
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-desc">{course.desc}</p>
                  
                  <div className="course-meta">
                    <span>{course.progress === 100 ? 'Completed' : 'In Progress'}</span>
                    <span>{course.progress}%</span>
                  </div>
                  <div className="course-progress">
                    <div className="bar">
                      <div className="fill" style={{ width: `${course.progress}%`, background: course.color }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Chat View */}
        <div className={`view-panel chat-view ${activeTab === 'chat' ? 'active' : ''}`}>
          <div className="chat-container">
            {messages.map((msg) => (
              <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
                <div className={`message ${msg.sender}`}>
                  {msg.text}
                </div>
                <div className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {isTyping && (
               <div className="message-wrapper ai">
                 <div className="typing-indicator">
                   <div className="typing-dot"></div>
                   <div className="typing-dot"></div>
                   <div className="typing-dot"></div>
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="input-container glass-panel">
            <div className="input-box">
              <input
                type="text"
                placeholder="Ask Aura anything about your courses..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isTyping}
              />
              <button 
                className="send-btn" 
                onClick={handleSend}
                disabled={isTyping || !inputText.trim()}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <nav className="bottom-nav glass">
        <button 
          className={`nav-item ${activeTab === 'lms' ? 'active' : ''}`}
          onClick={() => setActiveTab('lms')}
        >
          <Home size={22} />
          <span>Home</span>
          <div className="nav-indicator"></div>
        </button>
        <button 
          className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <MessageSquare size={22} />
          <span>Aura Tutor</span>
          <div className="nav-indicator"></div>
        </button>
      </nav>
    </>
  );
}

export default App;

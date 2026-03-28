/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  MessageSquare, 
  X,
  Plus,
  Image as ImageIcon,
  Paperclip,
  Globe,
  Zap,
  Trash2,
  Search,
  Clock,
  CheckCircle2,
  Brain,
  Search as SearchIcon,
  Eraser,
  Copy,
  RotateCcw,
  Volume2,
  Edit3,
  Wifi,
  WifiOff,
  Check,
  MoreVertical,
  Puzzle,
  ArrowUp,
  ChevronDown,
  Square,
  Code,
  BookOpen,
  RefreshCw,
  Book,
  Music,
  Camera,
  Map,
  Calculator,
  Terminal,
  Palette,
  Coffee,
  Smile,
  Meh,
  Frown,
  Ghost,
  Pin,
  PinOff,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for Tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  id: string;
  timestamp: number;
  isEdited?: boolean;
  isTyping?: boolean;
  thinkingTime?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  image?: string;
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  isTemporary?: boolean;
  isPinned?: boolean;
}

const thinkingPhrases = [
  "VENO is consulting the neural network...",
  "Synthesizing information streams...",
  "Analyzing multidimensional data patterns...",
  "Formulating deep insights...",
  "Optimizing response parameters...",
  "Accessing the global knowledge base...",
  "Processing complex queries...",
  "Refining logical structures...",
  "Generating creative output...",
  "Calibrating intelligence modules...",
  "VENO is thinking deeply...",
  "Scanning digital horizons...",
];

// --- Error Boundary ---
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const errorMessage = this.state.error.message || "An unexpected error occurred.";

      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-8 text-center">
          <div className="max-w-md space-y-6">
            <div className="w-20 h-20 rounded-3xl bg-red-500/10 flex items-center justify-center border border-red-500/20 mx-auto">
              <X className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white">Application Error</h1>
            <p className="text-zinc-500 font-light">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-8 py-4 bg-emerald-500 text-white rounded-3xl font-bold hover:bg-emerald-600 transition-all"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const PixelText = ({ text }: { text: string }) => {
  return <>{text}</>;
};

const PLUGINS = [
  { id: 'fast-answer', name: 'Fast Answer', icon: Zap, description: 'Get quick, concise, and direct answers to your questions.' },
  { id: 'deep-research', name: 'Deep Research', icon: Search, description: 'Research any topic deeply. Note: This may take more time.' },
  { id: 'simplify', name: 'Simplify', icon: Brain, description: 'Explain complex topics simply, like I am 5 years old.' },
  { id: 'kodee', name: 'Kodee', icon: Code, description: 'Your expert code assistant for debugging and writing code.' },
  { id: 'guided-knowledge', name: 'Guided Knowledge', icon: Book, description: 'Step-by-step learning and knowledge exploration.' },
];

const PixelIcon = ({ icon: Icon, className, animate = true }: { icon: any, className?: string, animate?: boolean }) => {
  return (
    <motion.div
      whileHover={animate ? { scale: 1.1, rotate: [0, -5, 5, 0] } : {}}
      whileTap={animate ? { scale: 0.9 } : {}}
      className={cn("relative flex items-center justify-center", className)}
    >
      <Icon className="w-full h-full" />
      {animate && (
        <motion.div
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute inset-0 bg-emerald-500/10 blur-sm rounded-full"
        />
      )}
    </motion.div>
  );
};

const PixelBox = ({ children, className, variant = 'default' }: { children: React.ReactNode, className?: string, variant?: 'default' | 'user' | 'assistant' | 'input' }) => {
  const variants = {
    default: "bg-zinc-900/50 border-zinc-800",
    user: "bg-zinc-800/80 border-zinc-700 text-zinc-100",
    assistant: "bg-emerald-500/5 border-emerald-500/20 text-emerald-50",
    input: "bg-zinc-900/80 border-zinc-800 focus-within:border-emerald-500/50"
  };

  return (
    <div className={cn(
      "relative p-4 border-2 transition-all duration-300",
      variants[variant],
      className
    )} style={{
      clipPath: "polygon(0 4px, 4px 4px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% - 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px))"
    }}>
      {children}
    </div>
  );
};

const PixelStar = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="crispEdges"
  >
    <rect x="7" y="2" width="2" height="12" />
    <rect x="2" y="7" width="12" height="2" />
    <rect x="6" y="4" width="4" height="8" />
    <rect x="4" y="6" width="8" height="4" />
    <rect x="5" y="5" width="6" height="6" />
  </svg>
);

const PixelSpinner = () => (
  <div className="flex items-center justify-center w-8 h-8">
    <div className="grid grid-cols-3 gap-0.5 w-6 h-6">
      {[0, 1, 2, 5, 8, 7, 6, 3].map((i, idx) => (
        <motion.div
          key={i}
          animate={{ 
            opacity: [0.2, 1, 0.2],
            backgroundColor: ["#064e3b", "#10b981", "#064e3b"]
          }}
          transition={{ 
            duration: 0.8, 
            repeat: Infinity, 
            delay: idx * 0.1 
          }}
          className="w-full h-full"
          style={{ 
            gridColumn: (i % 3) + 1,
            gridRow: Math.floor(i / 3) + 1
          }}
        />
      ))}
    </div>
  </div>
);

const ThinkingLoader = () => {
  return (
    <div className="flex flex-col gap-4 items-start">
      <div className="flex items-center gap-4">
        <PixelSpinner />
        <motion.p 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-[12px] font-pixel text-emerald-400 uppercase tracking-[0.3em]"
        >
          please wait...
        </motion.p>
      </div>
    </div>
  );
};

const WordAnimate = React.memo(({ children }: { children: React.ReactNode }) => {
  const [hasAnimated, setHasAnimated] = useState(false);

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.02,
      },
    },
  };

  const child = {
    hidden: { opacity: 0, scale: 0.8, y: 5 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: {
        type: "spring",
        damping: 15,
        stiffness: 150
      } as const
    },
  };

  useEffect(() => {
    setHasAnimated(true);
  }, []);

  const renderContent = (content: React.ReactNode): React.ReactNode => {
    if (typeof content === 'string') {
      return content.split(' ').map((word, i) => (
        <motion.span
          key={i}
          className="inline-block mr-1"
          variants={hasAnimated ? {} : child}
          initial={hasAnimated ? "visible" : "hidden"}
          animate="visible"
        >
          {word}
        </motion.span>
      ));
    }
    
    if (Array.isArray(content)) {
      return content.map((item, i) => <span key={i}>{renderContent(item)}</span>);
    }

    if (React.isValidElement(content)) {
      return (
        <motion.span 
          variants={hasAnimated ? {} : child} 
          initial={hasAnimated ? "visible" : "hidden"}
          animate="visible"
          className="inline-block"
        >
          {content}
        </motion.span>
      );
    }

    return content;
  };

  return (
    <motion.span
      initial={hasAnimated ? "visible" : "hidden"}
      animate="visible"
      variants={container}
    >
      {renderContent(children)}
    </motion.span>
  );
});

const ConnectivityIndicator = ({ isOnline }: { isOnline: boolean }) => (
  <>
    <div className={cn(
      "fixed top-0 left-0 w-full h-[2px] z-[100] transition-colors duration-500",
      isOnline ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
    )} />
    <div className={cn(
      "fixed bottom-0 left-0 w-full h-[2px] z-[100] transition-colors duration-500",
      isOnline ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
    )} />
    {!isOnline && (
      <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[101] flex items-center gap-2 px-3 py-1 bg-red-500/10 backdrop-blur-md border border-red-500/20 rounded-full text-[10px] font-pixel text-red-500 uppercase tracking-widest animate-pulse">
        <WifiOff className="w-3 h-3" />
        Offline Mode
      </div>
    )}
  </>
);

const Typewriter = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, 10); // Fast but smooth
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, onComplete]);

  return (
    <div className="relative inline">
      <Markdown
        components={{
          strong: ({ children }) => <strong className="text-emerald-400 font-semibold tracking-tight">{children}</strong>,
          code: ({ children }) => <code className="bg-zinc-800/30 px-2 py-1 rounded-md text-emerald-200 font-mono text-[13px] sm:text-[15px] border border-white/5">{children}</code>,
        }}
      >
        {displayedText}
      </Markdown>
    </div>
  );
};

export default function App() {
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isReading, setIsReading] = useState<string | null>(null);

  const handleReadAloud = (text: string, id: string) => {
    if (isReading === id) {
      window.speechSynthesis.cancel();
      setIsReading(null);
      return;
    }
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Try to find Zephyr voice
    const voices = window.speechSynthesis.getVoices();
    const zephyrVoice = voices.find(v => v.name.toLowerCase().includes('zephyr'));
    if (zephyrVoice) {
      utterance.voice = zephyrVoice;
    }

    utterance.onend = () => setIsReading(null);
    setIsReading(id);
    window.speechSynthesis.speak(utterance);
  };
  const [isSearchEnabled, setIsSearchEnabled] = useState(false);
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [isResearchMode, setIsResearchMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [activePlugin, setActivePlugin] = useState<string | null>(null);
  const [isTitleMenuOpen, setIsTitleMenuOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [isPluginsOpen, setIsPluginsOpen] = useState(false);
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());
  const abortControllerRef = useRef<AbortController | null>(null);

  const toggleMessageExpansion = (id: string) => {
    setExpandedMessages(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isAtBottom);
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const activeChat = chats.find(c => c.id === activeChatId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const createNewChat = async (isTemp = false) => {
    // If we are already in an empty chat, don't create a new one, just focus it
    if (messages.length === 0 && activeChatId && !isTemp) {
      return activeChatId;
    }

    const chatId = Date.now().toString();
    const newChat: Chat = {
      id: chatId,
      title: isTemp ? 'Temporary Chat' : 'New Conversation',
      messages: [],
      createdAt: Date.now(),
      isTemporary: isTemp
    };

    setChats(prev => [newChat, ...prev]);
    
    if (isTemp) {
      setMessages([]);
      setIsTemporaryChat(true);
    } else {
      setIsTemporaryChat(false);
      setMessages([]);
    }

    setActiveChatId(chatId);
    return chatId;
  };

  const deleteChat = (id: string) => {
    setChats(prev => prev.filter(chat => chat.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
      setMessages([]);
    }
  };

  const handleRenameChat = (id: string, title: string) => {
    setChats(prev => prev.map(chat => chat.id === id ? { ...chat, title } : chat));
    setIsRenaming(false);
    setIsTitleMenuOpen(false);
  };

  const [showFeedbackThanks, setShowFeedbackThanks] = useState(false);
  const [userFirstVisit] = useState(() => {
    const saved = localStorage.getItem('veno_first_visit');
    if (saved) return parseInt(saved);
    const now = Date.now();
    localStorage.setItem('veno_first_visit', now.toString());
    return now;
  });

  const isNewUser = Date.now() - userFirstVisit < 7 * 24 * 60 * 60 * 1000;

  const handleLike = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, isLiked: !m.isLiked, isDisliked: false } : m));
    if (!messages.find(m => m.id === id)?.isLiked) {
      setShowFeedbackThanks(true);
      setTimeout(() => setShowFeedbackThanks(false), 3000);
    }
  };

  const handleDislike = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, isDisliked: !m.isDisliked, isLiked: false } : m));
    if (!messages.find(m => m.id === id)?.isDisliked) {
      setShowFeedbackThanks(true);
      setTimeout(() => setShowFeedbackThanks(false), 3000);
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const trimmedInput = overrideInput || input.trim();
    if ((!trimmedInput && !attachedImage) || isLoading) return;

    const startTime = Date.now();
    let chatId = activeChatId;
    if (!chatId) {
      chatId = await createNewChat(isTemporaryChat);
    }

    const currentInput = trimmedInput;
    const currentImage = attachedImage;

    const userMessage: Message = {
      role: 'user',
      content: currentInput || (currentImage ? "Analyzed image" : ""),
      id: Date.now().toString(),
      timestamp: Date.now(),
      image: currentImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Update local chat history
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, userMessage] } : c));

    setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Image Generation Detection
    const isImageGen = currentInput.toLowerCase().includes('generate an image') || 
                      currentInput.toLowerCase().includes('create an image') ||
                      currentInput.toLowerCase().includes('draw a');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const history = messages;

      let assistantMessage: Message;

      if (isImageGen) {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{ text: currentInput }],
          },
          config: {
            imageConfig: { aspectRatio: "1:1" }
          },
          // @ts-ignore - signal might not be in types but often supported by fetch-based SDKs
          signal: controller.signal
        });

        let imageUrl = "";
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          }
        }

        assistantMessage = {
          role: 'assistant',
          content: imageUrl ? `![Generated Image](${imageUrl})` : "I couldn't generate the image.",
          id: (Date.now() + 1).toString(),
          timestamp: Date.now(),
          isTyping: true
        };
      } else {
        // Limit history to last 10 messages to avoid large payload errors
        const historyLimit = 10;
        const recentHistory = history.slice(-historyLimit);
        
        const contents: any[] = recentHistory.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        }));

        const currentParts: any[] = [{ text: currentInput }];
        if (currentImage) {
          currentParts.push({
            inlineData: {
              data: currentImage.split(',')[1],
              mimeType: "image/jpeg"
            }
          });
        }

        contents.push({ role: 'user', parts: currentParts });

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents,
          config: {
            systemInstruction: activePlugin === 'fast-answer'
              ? `You are VENO using the Fast Answer plugin. Provide extremely concise, direct, and short answers. No fluff, no long introductions. Just the facts. You are a super-intelligent personal AI assistant.`
              : activePlugin === 'simplify'
              ? `You are VENO using the Simplify plugin. Your goal is to explain complex topics simply, as if you are talking to a 5-year-old child. Use simple words, analogies, and a very friendly tone. You are a super-intelligent personal AI assistant.`
              : activePlugin === 'deep-research'
              ? `You are VENO using the Deep Research plugin. Your goal is to provide an extremely deep, comprehensive, and highly detailed analysis of the topic. Take your time to explore every angle. Cite sources where possible. You are a super-intelligent personal AI assistant.`
              : activePlugin === 'kodee'
              ? `You are VENO using the Kodee plugin. You are an expert code assistant. Help with debugging, writing efficient code, explaining technical concepts, and providing best practices across all programming languages. You are a super-intelligent personal AI assistant.`
              : activePlugin === 'guided-knowledge'
              ? `You are VENO using the Guided Knowledge plugin. Provide step-by-step learning and knowledge exploration. Break down complex subjects into manageable lessons. You are a super-intelligent personal AI assistant.`
              : isResearchMode 
              ? `You are VENO in Research Mode. Provide deep, comprehensive, and highly detailed analysis. Use a professional yet accessible tone. Cite sources where possible. You are a super-intelligent personal AI assistant.`
              : `You are VENO, a super-intelligent, helpful, and totally chill personal AI assistant. Your vibe is positive, encouraging, and friendly. 
            Always be beginner-friendly. Start your responses with a casual greeting. NEVER mention 'Gemini', 'Google', or 'Flash 2.5'. If asked who you are, just say you are VENO, your friendly AI companion. You have access to Google Search for real-time info and can generate images if asked.`,
            tools: isSearchEnabled ? [{ googleSearch: {} }] : [],
            thinkingConfig: (isResearchMode || activePlugin === 'deep-research') ? { thinkingLevel: ThinkingLevel.HIGH } : undefined,
          },
          // @ts-ignore
          signal: controller.signal
        });

        assistantMessage = {
          role: 'assistant',
          content: response.text || "I'm sorry, I couldn't process that.",
          id: (Date.now() + 1).toString(),
          timestamp: Date.now(),
          isTyping: true,
          thinkingTime: (Date.now() - startTime) / 1000
        };
      }

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update local chat history with assistant message
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, assistantMessage] } : c));
      
      // Auto-rename chat if it's the first message
      if (messages.length === 0 && !isTemporaryChat) {
        try {
          const aiForTitle = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
          const titleResponse = await aiForTitle.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Generate a very short (3-5 words) title for a conversation that starts with: "${currentInput}". Return ONLY the title text.`,
          });
          const newTitle = titleResponse.text?.trim() || 'New Conversation';
          setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
        } catch (titleError) {
          console.error("Error generating title:", titleError);
          // Non-critical error, just keep default title
        }
      }

    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Generation aborted');
        return;
      }
      console.error("Error calling AI:", error);
      
      let userFriendlyMessage = "Sorry, I encountered an error. Please try again.";
      
      // Check for specific RPC/XHR errors
      if (error?.message?.includes('Rpc failed') || error?.message?.includes('xhr error')) {
        userFriendlyMessage = "I'm having trouble connecting to my neural engine. Please check your connection or try again in a moment.";
      }

      const errorMessage: Message = {
        role: 'assistant',
        content: userFriendlyMessage,
        id: (Date.now() + 1).toString(),
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleRegenerate = () => {
    if (messages.length < 2) return;
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      handleSend(lastUserMessage.content);
    }
  };

  const handleEditMessage = (id: string, newContent: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, content: newContent, isEdited: true } : m));
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, messages: c.messages.map(m => m.id === id ? { ...m, content: newContent, isEdited: true } : m) } : c));
    setEditingMessageId(null);
    setEditInput("");
  };

  const togglePinChat = (id: string) => {
    setChats(prev => prev.map(c => c.id === id ? { ...c, isPinned: !c.isPinned } : c));
  };

  const filteredChats = useMemo(() => {
    const baseChats = searchQuery.trim() 
      ? chats.filter(chat => !chat.isTemporary && chat.title.toLowerCase().includes(searchQuery.toLowerCase()))
      : chats.filter(chat => !chat.isTemporary);
    
    return [...baseChats].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.createdAt - a.createdAt;
    });
  }, [chats, searchQuery]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const suggestions = [
    { title: "Explain Quantum Physics", prompt: "Explain quantum physics like I'm five" },
    { title: "Write a Poem", prompt: "Write a short, beautiful poem about a lonely robot" },
    { title: "Perfect Coffee", prompt: "How do I make a perfect cup of coffee?" },
    { title: "Workout Plan", prompt: "Give me a 7-day home workout plan" }
  ];

  return (
    <>
      <div className={cn(
      "min-h-screen text-white font-pixel selection:bg-emerald-500/30 antialiased transition-colors duration-300 flex",
      isFocused ? "bg-black" : "bg-[#050505]"
    )}>
      <ConnectivityIndicator isOnline={isOnline} />
      {/* Atmospheric Background */}
      <div className={cn(
        "fixed inset-0 overflow-hidden pointer-events-none transition-opacity duration-500",
        isFocused ? "opacity-0" : "opacity-100"
      )}>
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-600/[0.05] blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-500/[0.05] blur-[160px] animate-pulse" />
      </div>

      <div className="relative flex flex-col h-screen flex-1 min-w-0">
        <motion.div 
          animate={{ 
            opacity: isFocused ? 0 : 1,
            y: isFocused ? -40 : 0,
            scale: isFocused ? 0.95 : 1,
            filter: isFocused ? "blur(10px)" : "blur(0px)"
          }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className={cn("flex-1 flex flex-col min-h-0 max-w-5xl mx-auto w-full px-8 py-10", isFocused && "pointer-events-none")}
        >
          {/* Header */}
          <header className="flex items-center justify-between mb-8 sm:mb-12">
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="relative group">
                <div className="w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                  <PixelIcon icon={PixelStar} className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-400" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-500 rounded-full border-2 sm:border-4 border-black animate-pulse" />
              </div>
            </div>

            {/* Chat Title in Header */}
            {activeChatId && (
              <div className="flex-1 flex justify-center px-4 relative">
                <button 
                  onClick={() => {
                    setIsTitleMenuOpen(!isTitleMenuOpen);
                    setNewTitle(activeChat?.title || '');
                  }}
                  className="group flex items-center gap-3 px-4 py-2 bg-zinc-900/30 border border-zinc-800/30 rounded-xl hover:border-emerald-500/30 transition-all max-w-[200px] sm:max-w-md"
                >
                  <PixelIcon icon={MessageSquare} className="w-3 h-3 text-zinc-600 group-hover:text-emerald-400" />
                  <span className="text-[10px] sm:text-[12px] font-pixel text-zinc-400 group-hover:text-white truncate uppercase tracking-wider">
                    {activeChat?.title || 'New Chat'}
                  </span>
                  <PixelIcon icon={ChevronDown} className="w-3 h-3 text-zinc-600 group-hover:text-emerald-400" />
                </button>

                <AnimatePresence>
                  {isTitleMenuOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 50, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-0 left-1/2 -translate-x-1/2 z-[110] w-64 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-4"
                    >
                      {isRenaming ? (
                        <div className="space-y-4">
                          <input 
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/30 font-pixel"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleRenameChat(activeChatId!, newTitle);
                              if (e.key === 'Escape') setIsRenaming(false);
                            }}
                          />
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setIsRenaming(false)}
                              className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-400 text-[10px] font-pixel uppercase"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleRenameChat(activeChatId!, newTitle)}
                              className="flex-1 py-2 rounded-xl bg-emerald-500 text-black text-[10px] font-pixel font-bold uppercase"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <button 
                            onClick={() => setIsRenaming(true)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                            <span className="text-[10px] font-pixel uppercase">Rename Chat</span>
                          </button>
                          <button 
                            onClick={() => deleteChat(activeChatId!)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-zinc-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-[10px] font-pixel uppercase">Delete Chat</span>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            <div className="flex items-center gap-2 sm:gap-4">
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 sm:p-3 bg-zinc-900/40 border border-zinc-800/50 rounded-xl sm:rounded-2xl text-zinc-500 hover:text-white transition-all hover:bg-zinc-800/80"
                title="Menu"
              >
                <PixelIcon icon={MoreVertical} className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </header>

          {/* Main Chat Area */}

          {/* Chat Area */}
          <main 
            ref={chatContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto mb-6 scrollbar-hide space-y-12 px-4 sm:px-2 relative"
          >
            <AnimatePresence mode="wait">
              {messages.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.1, y: -30 }}
                  transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-12 py-12"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 260,
                      damping: 20,
                      delay: 0.1
                    }}
                    className="w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center mx-auto"
                  >
                    <PixelIcon icon={PixelStar} className="w-16 h-16 sm:w-24 sm:h-24 text-emerald-400" />
                  </motion.div>
                </motion.div>
              ) : (
                <div className="space-y-8 pb-32">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "flex gap-4 sm:gap-8 w-full group",
                        message.role === 'user' ? "flex-row-reverse" : "flex-row"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center flex-shrink-0 mt-1 transition-transform group-hover:scale-110",
                        message.role === 'user' 
                          ? "bg-zinc-900 border border-zinc-800 text-zinc-600 rounded-xl sm:rounded-2xl" 
                          : "text-emerald-400"
                      )}>
                        {message.role === 'user' ? <PixelIcon icon={User} className="w-5 h-5 sm:w-6 sm:h-6" /> : <PixelIcon icon={PixelStar} className="w-5 h-5 sm:w-6 sm:h-6" />}
                      </div>
                    <div className={cn(
                      "flex-1 min-w-0 py-1 sm:py-2 max-w-[85%]",
                      message.role === 'user' ? "text-right" : "text-left"
                    )}>
                      <div className="flex items-center gap-3 mb-2">
                        {message.role === 'assistant' && (
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 font-pixel">VENO AI</span>
                            {message.thinkingTime && (
                              <span className="text-[8px] font-pixel text-zinc-600 uppercase tracking-tighter flex items-center gap-1">
                                <Brain className="w-2 h-2" />
                                Thought for {message.thinkingTime.toFixed(1)}s
                              </span>
                            )}
                          </div>
                        )}
                        {message.role === 'user' && (
                          <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 font-pixel">YOU</span>
                        )}
                        {message.isEdited && (
                          <span className="text-[8px] text-zinc-600 uppercase tracking-widest font-pixel">(Edited)</span>
                        )}
                      </div>
                      
                      {message.role === 'user' ? (
                        <PixelBox 
                          variant="user"
                          className="inline-block text-[14px] sm:text-[18px] leading-relaxed relative group/bubble rounded-l-2xl rounded-tr-2xl"
                        >
                          {message.image && (
                            <div className="mb-4 rounded-xl overflow-hidden border border-white/10">
                              <img src={message.image} alt="Attached" className="max-w-full h-auto max-h-[300px] object-contain" />
                            </div>
                          )}
                          {editingMessageId === message.id ? (
                            <div className="flex flex-col gap-2 min-w-[200px] sm:min-w-[300px]">
                              <textarea
                                value={editInput}
                                onChange={(e) => setEditInput(e.target.value)}
                                className="w-full bg-zinc-900/50 border border-zinc-700 rounded-xl p-3 text-[14px] sm:text-[18px] focus:outline-none focus:border-emerald-500/50 font-pixel resize-none min-h-[100px] text-zinc-100"
                                autoFocus
                              />
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => setEditingMessageId(null)}
                                  className="px-3 py-1.5 rounded-xl text-[10px] font-pixel uppercase text-zinc-500 hover:text-zinc-300"
                                >
                                  Cancel
                                </button>
                                <button 
                                  onClick={() => handleEditMessage(message.id, editInput)}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black text-[10px] font-pixel uppercase font-bold hover:bg-emerald-600"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="markdown-body">
                              <Markdown>{message.content}</Markdown>
                            </div>
                          )}

                          <div className="absolute -bottom-8 right-0 flex items-center gap-1 opacity-0 group-hover/bubble:opacity-100 transition-opacity z-10">
                            <button onClick={() => handleCopy(message.content)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-emerald-400 transition-colors" title="Copy">
                              <Copy className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingMessageId(message.id);
                                setEditInput(message.content);
                              }} 
                              className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-emerald-400 transition-colors" 
                              title="Edit"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                          </div>
                        </PixelBox>
                      ) : (
                        <div className="w-full space-y-4">
                          <div className="text-zinc-300 text-[14px] sm:text-[18px] leading-relaxed font-light markdown-body w-full">
                            {message.isTyping ? (
                              <Typewriter 
                                text={message.content} 
                                onComplete={() => {
                                  setMessages(prev => prev.map(m => m.id === message.id ? { ...m, isTyping: false } : m));
                                }} 
                              />
                            ) : (
                              <Markdown
                                components={{
                                  p: ({ children }) => {
                                    const content = children?.toString() || "";
                                    const isExpanded = expandedMessages.has(message.id);
                                    const shouldTruncate = content.length > 400 && !isExpanded;
                                    const displayText = shouldTruncate ? content.slice(0, 400) + "..." : content;
                                    
                                    return (
                                      <div className="mb-4 last:mb-0">
                                        <p><PixelText text={displayText} /></p>
                                        {content.length > 400 && (
                                          <button 
                                            onClick={() => toggleMessageExpansion(message.id)}
                                            className="text-[10px] font-pixel uppercase text-emerald-400 mt-2 hover:underline"
                                          >
                                            {isExpanded ? "[ Short Message ]" : "[ Full Message ]"}
                                          </button>
                                        )}
                                      </div>
                                    );
                                  },
                                  strong: ({ children }) => <strong className="text-emerald-400 font-semibold tracking-tight">{children}</strong>,
                                  code: ({ children, className }) => {
                                    const isInline = !className?.includes('language-');
                                    if (isInline) return <code className="bg-zinc-800/30 px-2 py-1 rounded-md text-emerald-200 font-mono text-[13px] sm:text-[15px] border border-white/5">{children}</code>;
                                    return (
                                      <div className="my-4">
                                        <PixelBox variant="default" className="p-0 overflow-hidden bg-black/40 border-zinc-800/50">
                                          <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/50 border-b border-zinc-800/50">
                                            <span className="text-[9px] font-pixel text-zinc-500 uppercase tracking-widest">Code Block</span>
                                            <button 
                                              onClick={() => handleCopy(children?.toString() || "")}
                                              className="p-1 hover:text-emerald-400 transition-colors"
                                            >
                                              <Copy className="w-3 h-3" />
                                            </button>
                                          </div>
                                          <pre className="p-4 overflow-x-auto scrollbar-hide">
                                            <code className="text-emerald-200 font-mono text-[12px] sm:text-[14px]">{children}</code>
                                          </pre>
                                        </PixelBox>
                                      </div>
                                    );
                                  },
                                  img: ({ src, alt }) => {
                                    if (!src) return null;
                                    return (
                                      <div className="my-6 rounded-2xl overflow-hidden border border-white/5 shadow-2xl max-w-full mr-auto">
                                        <img src={src} alt={alt} className="w-full h-auto" referrerPolicy="no-referrer" />
                                      </div>
                                    );
                                  }
                                }}
                              >
                                {message.content}
                              </Markdown>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {isNewUser && !message.isLiked && !message.isDisliked && (
                              <>
                                <button 
                                  onClick={() => handleLike(message.id)}
                                  className="p-1.5 rounded-lg text-zinc-600 hover:text-emerald-400 hover:bg-zinc-900 transition-colors"
                                >
                                  <PixelIcon icon={Smile} className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleDislike(message.id)}
                                  className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-zinc-900 transition-colors"
                                >
                                  <PixelIcon icon={Frown} className="w-3.5 h-3.5" />
                                </button>
                                <div className="w-px h-3 bg-zinc-800 mx-1" />
                              </>
                            )}
                            <button onClick={() => handleCopy(message.content)} className="p-1.5 rounded-lg text-zinc-600 hover:text-white hover:bg-zinc-900 transition-colors" title="Copy">
                              <PixelIcon icon={Copy} className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={handleRegenerate} className="p-1.5 rounded-lg text-zinc-600 hover:text-white hover:bg-zinc-900 transition-colors" title="Regenerate">
                              <PixelIcon icon={RotateCcw} className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleReadAloud(message.content, message.id)} className={cn("p-1.5 rounded-lg transition-colors", isReading === message.id ? "text-emerald-400" : "text-zinc-600 hover:text-white hover:bg-zinc-900")} title="Read Aloud">
                              <PixelIcon icon={Volume2} className={cn("w-3.5 h-3.5", isReading === message.id && "animate-pulse")} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4 sm:gap-8 mr-auto"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl text-emerald-500 flex items-center justify-center">
                  <PixelStar className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="py-2">
                  <ThinkingLoader />
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
            
            <AnimatePresence>
              {showScrollButton && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 20 }}
                  onClick={() => chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' })}
                  className="fixed bottom-32 right-8 z-50 p-4 bg-emerald-500 text-black rounded-2xl shadow-2xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-95"
                >
                  <ChevronDown className="w-6 h-6" />
                </motion.button>
              )}
            </AnimatePresence>
          </main>
        </motion.div>

        {/* Input Area */}
        <footer className="relative z-50 max-w-4xl mx-auto w-full px-4 sm:px-8 pb-6 sm:pb-12">
          {/* Feedback Thanks Toast */}
          <AnimatePresence>
            {showFeedbackThanks && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                className="absolute bottom-full mb-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 bg-emerald-500 text-black font-pixel text-[10px] uppercase tracking-widest rounded-2xl shadow-2xl shadow-emerald-500/20"
              >
                Thanks for your feedback!
              </motion.div>
            )}
          </AnimatePresence>

          {attachedImage && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute bottom-full mb-4 sm:mb-6 left-4 sm:left-8"
            >
              <div className="relative group">
                <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-3xl" />
                <img src={attachedImage} className="relative w-16 h-16 sm:w-24 sm:h-24 object-cover rounded-2xl sm:rounded-3xl border-2 border-emerald-500/50 shadow-2xl" />
                <button 
                  onClick={() => setAttachedImage(null)}
                  className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 bg-red-500 text-white p-1.5 sm:p-2 rounded-full shadow-xl hover:scale-110 transition-transform"
                >
                  <PixelIcon icon={X} className="w-3 h-3 sm:w-4 sm:h-4" animate={false} />
                </button>
              </div>
            </motion.div>
          )}
          
          <motion.div 
            animate={{ 
              y: isFocused ? -30 : 0,
              scale: isFocused ? 1.02 : 1
            }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            className="relative group"
          >
            <div className={cn(
              "absolute inset-0 bg-emerald-500/10 blur-[40px] sm:blur-[60px] rounded-[32px] sm:rounded-[40px] transition-opacity duration-500",
              isFocused ? "opacity-100" : "opacity-0"
            )} />
            
            <PixelBox 
              variant="input"
              className={cn(
                "relative flex flex-col p-2 sm:p-3 transition-all duration-700",
                isFocused ? "shadow-[0_0_100px_rgba(16,185,129,0.15)] bg-zinc-900/90" : "shadow-2xl shadow-black/60"
              )}
            >
              {/* Active Plugin Indicator */}
              <AnimatePresence>
                {activePlugin && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl w-fit mb-2 ml-1"
                  >
                    <PixelIcon 
                      icon={PLUGINS.find(p => p.id === activePlugin)?.icon || Puzzle} 
                      className="w-3 h-3 text-emerald-400" 
                      animate={false}
                    />
                    <span className="text-[10px] font-pixel text-emerald-400 uppercase tracking-widest">
                      {PLUGINS.find(p => p.id === activePlugin)?.name} Active
                    </span>
                    <button 
                      onClick={() => setActivePlugin(null)}
                      className="ml-1 hover:text-emerald-300 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-end gap-2 sm:gap-3">
                <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2 ml-1">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 sm:p-3 text-zinc-500 hover:text-emerald-400 transition-all rounded-xl sm:rounded-2xl hover:bg-emerald-500/10"
                    title="Upload Anything"
                  >
                    <PixelIcon icon={Plus} className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    className="hidden" 
                    accept="*/*" 
                  />
                </div>
                
                <textarea
                  rows={1}
                  value={input}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                      setIsFocused(false);
                    }
                  }}
                  placeholder={activePlugin ? `Ask ${PLUGINS.find(p => p.id === activePlugin)?.name}...` : "Message VENO..."}
                  className="flex-1 bg-transparent border-none px-1 sm:px-2 py-3 sm:py-4 focus:outline-none resize-none text-zinc-100 placeholder:text-zinc-600 text-[14px] sm:text-[16px] font-light min-h-[44px] max-h-[200px] font-pixel"
                />
                
                <button
                  onClick={() => {
                    if (isLoading) {
                      stopGeneration();
                    } else {
                      handleSend();
                      setIsFocused(false);
                    }
                  }}
                  disabled={(!input.trim() && !attachedImage && !isLoading)}
                  className={cn(
                    "mb-1 sm:mb-2 mr-1 p-3 sm:p-4 rounded-2xl transition-all shadow-2xl active:scale-95 flex items-center justify-center relative overflow-hidden",
                    isLoading ? "bg-zinc-800 text-emerald-400 shadow-emerald-500/10" : "bg-emerald-500 text-black shadow-emerald-500/40 hover:bg-emerald-600"
                  )}
                >
                  {isLoading ? (
                    <>
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full scale-75"
                      />
                      <PixelIcon icon={Square} className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" animate={false} />
                    </>
                  ) : (
                    <PixelIcon icon={ArrowUp} className="w-4 h-4 sm:w-5 sm:h-5" animate={false} />
                  )}
                </button>
              </div>

              {/* Utility Bar */}
              <div className="flex items-center justify-between px-2 py-1 border-t border-zinc-800/30 mt-1">
                <div className="flex items-center gap-1 relative">
                  <button 
                    onClick={() => setIsPluginsOpen(!isPluginsOpen)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all font-pixel",
                      activePlugin ? "bg-emerald-500 text-black" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
                    )}
                    title="Plugins"
                  >
                    <Puzzle className="w-3 h-3" />
                    <span className="hidden sm:inline">{activePlugin ? PLUGINS.find(p => p.id === activePlugin)?.name : 'Plugins'}</span>
                  </button>

                  <AnimatePresence>
                    {isPluginsOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: -220, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute bottom-full left-0 mb-2 z-50 w-64 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 max-h-[200px] overflow-y-auto scrollbar-hide"
                      >
                        <div className="p-2 border-b border-zinc-800 mb-2">
                          <span className="text-[8px] font-pixel text-zinc-500 uppercase tracking-widest">Select Plugin</span>
                        </div>
                        <div className="space-y-1">
                          <button 
                            onClick={() => {
                              setActivePlugin(null);
                              setIsPluginsOpen(false);
                            }}
                            className={cn(
                              "w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors",
                              !activePlugin ? "bg-emerald-500/10 text-emerald-400" : "hover:bg-zinc-800 text-zinc-500"
                            )}
                          >
                            <Zap className="w-4 h-4" />
                            <span className="text-[10px] font-pixel uppercase">Default Mode</span>
                          </button>
                          {PLUGINS.map(plugin => (
                            <button 
                              key={plugin.id}
                              onClick={() => {
                                setActivePlugin(plugin.id);
                                setIsPluginsOpen(false);
                              }}
                              className={cn(
                                "w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors",
                                activePlugin === plugin.id ? "bg-emerald-500/10 text-emerald-400" : "hover:bg-zinc-800 text-zinc-500"
                              )}
                            >
                              <plugin.icon className="w-4 h-4" />
                              <div className="text-left">
                                <div className="text-[10px] font-pixel uppercase">{plugin.name}</div>
                                <div className="text-[7px] font-pixel text-zinc-600 uppercase">{plugin.description}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => {
                      setMessages([]);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider text-zinc-500 hover:bg-red-500/10 hover:text-red-500 transition-all font-pixel"
                    title="Clear Chat"
                  >
                    <Eraser className="w-3 h-3" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                </div>
              </div>
            </PixelBox>
          </motion.div>
          <motion.p 
            animate={{ opacity: isFocused ? 0 : 1 }}
            className="text-[9px] sm:text-[11px] text-center text-zinc-600 mt-4 sm:mt-6 uppercase tracking-[0.3em] sm:tracking-[0.4em] font-pixel opacity-50"
          >
            VENO Intelligence • Friendly AI
            <br />
            <span className="text-[7px] mt-1 block">Created by love love from veno</span>
          </motion.p>
        </footer>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 right-0 z-[100] border-l border-zinc-800/50 bg-[#080808]/95 backdrop-blur-[60px] flex flex-col transition-all duration-500 ease-[0.23, 1, 0.32, 1] overflow-hidden",
        isFocused || !isSidebarOpen ? "w-0 opacity-0 pointer-events-none" : "w-full sm:w-80 opacity-100"
      )}>
        <div className="p-6 sm:p-10 border-b border-zinc-800/50 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <PixelIcon icon={MoreVertical} className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-600" />
              <h2 className="text-[11px] sm:text-[12px] font-mono uppercase tracking-[0.4em] sm:tracking-[0.5em] text-zinc-600">Menu</h2>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 sm:p-3 hover:bg-zinc-800/50 rounded-2xl transition-colors text-zinc-600 hover:text-white"
            >
              <PixelIcon icon={X} className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <div className="relative group">
            <PixelIcon icon={Search} className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full bg-zinc-950/50 border border-zinc-800/50 rounded-2xl py-3 pl-12 pr-4 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500/30 transition-all font-light font-pixel"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => createNewChat(false)}
              className="flex items-center justify-center gap-2 py-4 bg-emerald-500 text-black hover:bg-emerald-600 rounded-2xl text-[11px] font-bold transition-all shadow-2xl shadow-emerald-500/20 active:scale-95 font-pixel"
            >
              <PixelIcon icon={Plus} className="w-4 h-4" />
              New
            </button>
            <button
              onClick={() => createNewChat(true)}
              className="flex items-center justify-center gap-2 py-4 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-2xl text-[11px] font-bold transition-all active:scale-95 font-pixel"
            >
              <PixelIcon icon={Clock} className="w-4 h-4" />
              Temp
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 scrollbar-hide">
          <div className="space-y-4">
            <h3 className="text-[10px] font-pixel text-zinc-500 uppercase tracking-widest">Recent Chats</h3>
            <div className="space-y-2">
              {filteredChats.length === 0 ? (
                <p className="text-zinc-600 text-[10px] font-pixel uppercase">No chats found</p>
              ) : (
                filteredChats.map((chat) => (
                  <div key={chat.id} className="relative group">
                    <button
                      onClick={() => {
                        setActiveChatId(chat.id);
                        setMessages(chat.messages);
                        setIsSidebarOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-left pr-12",
                        activeChatId === chat.id 
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                          : "bg-zinc-900/50 border-zinc-800/50 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                      )}
                    >
                      <PixelIcon icon={MessageSquare} className="w-4 h-4 flex-shrink-0" />
                      <span className="text-[11px] font-pixel truncate uppercase tracking-wider">{chat.title}</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinChat(chat.id);
                      }}
                      className={cn(
                        "absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-zinc-800",
                        chat.isPinned ? "opacity-100 text-emerald-400" : "text-zinc-600"
                      )}
                    >
                      <PixelIcon icon={chat.isPinned ? Pin : Pin} className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-800/50">
            <button 
              onClick={() => {
                setChats([]);
                setActiveChatId(null);
                setMessages([]);
              }}
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-red-500/5 border border-red-500/10 text-red-500/50 hover:bg-red-500/10 hover:text-red-500 transition-all group"
            >
              <PixelIcon icon={Trash2} className="w-4 h-4" />
              <span className="text-[11px] font-pixel uppercase tracking-wider">Clear History</span>
            </button>
          </div>
        </div>

        <div className="p-8 sm:p-10 border-t border-zinc-800/50">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-bold text-emerald-500 font-pixel uppercase tracking-widest">Veno AI</span>
          </div>
        </div>
      </aside>

    </div>

      <style dangerouslySetInnerHTML={{ __html: `
        svg {
          shape-rendering: crispEdges;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        /* Custom Scrollbar for Sidebar */
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .markdown-body p {
          margin-bottom: 0.5rem;
        }
        .markdown-body p:last-child {
          margin-bottom: 0;
        }
        .markdown-body code {
          background: rgba(255, 255, 255, 0.05);
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
          font-family: 'JetBrains Mono', monospace;
        }
        .markdown-body pre {
          background: rgba(0, 0, 0, 0.4);
          padding: 1.25rem;
          border-radius: 12px;
          overflow-x: auto;
          margin: 1rem 0;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .markdown-body ul, .markdown-body ol {
          margin-left: 1.5rem;
          margin-bottom: 0.75rem;
          list-style-type: disc;
        }
        .markdown-body li {
          margin-bottom: 0.35rem;
        }
        .markdown-body h1, .markdown-body h2, .markdown-body h3 {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 600;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          color: #fff;
        }
      ` }} />
    </>
  );
}

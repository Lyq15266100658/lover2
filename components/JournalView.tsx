import React, { useState, useEffect, useRef } from 'react';
import { JournalEntry } from '../types';
import { polishJournalEntry, suggestTags } from '../services/geminiService';

interface JournalViewProps {
  entries: JournalEntry[];
  addEntry: (entry: JournalEntry) => void;
}

const JournalView: React.FC<JournalViewProps> = ({ entries, addEntry }) => {
  const [isWriting, setIsWriting] = useState(false);
  const [content, setContent] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        // @ts-ignore
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US'; // Default to English

        recognitionRef.current.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                setContent(prev => prev + ' ' + finalTranscript);
            }
        };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
        alert("Voice recognition not supported in this environment.");
        return;
    }
    if (isListening) {
        recognitionRef.current.stop();
        setIsListening(false);
    } else {
        recognitionRef.current.start();
        setIsListening(true);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
        setIsWriting(false);
        return;
    }

    const tags = await suggestTags(content);

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      content: content,
      date: new Date().toISOString(),
      tags: tags,
    };
    addEntry(newEntry);
    setContent('');
    setIsWriting(false);
  };

  const handlePolish = async () => {
    if(!content) return;
    setIsPolishing(true);
    const polished = await polishJournalEntry(content);
    setContent(polished);
    setIsPolishing(false);
  };

  if (isWriting) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col pt-12">
        <div className="px-4 flex justify-between items-center mb-4">
          <button onClick={() => setIsWriting(false)} className="text-gray-500 font-medium">Cancel</button>
          <h2 className="text-lg font-bold">New Entry</h2>
          <button onClick={handleSave} className="text-ios-pink font-bold">Done</button>
        </div>
        <div className="flex-1 px-4 relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind today?"
            className="w-full h-full bg-transparent resize-none text-lg text-gray-800 placeholder-gray-400 focus:outline-none pb-20"
          />
          
          {/* Editor Toolbar */}
          <div className="absolute bottom-6 left-4 right-4 flex items-center justify-between bg-white px-4 py-3 rounded-full shadow-lg border border-gray-100">
             <button 
                onClick={toggleListening}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600'}`}
             >
                 <i className={`fas fa-microphone ${isListening ? 'animate-bounce' : ''}`}></i>
             </button>

             <button 
                onClick={handlePolish}
                disabled={isPolishing}
                className="flex items-center space-x-2 text-purple-600 px-3 py-1 rounded-full bg-purple-50 hover:bg-purple-100"
             >
                 {isPolishing ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                 <span className="text-sm font-medium">AI Polish</span>
             </button>

             <button className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
                 <i className="fas fa-camera"></i>
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 min-h-full pb-4">
      <div className="flex justify-between items-center mb-6 pt-4">
        <h1 className="text-3xl font-bold text-gray-900">Our Journal</h1>
        <button 
          onClick={() => setIsWriting(true)}
          className="w-10 h-10 bg-ios-pink rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <div className="space-y-4">
        {entries.length === 0 ? (
            <div className="text-center mt-20 text-gray-400">
                <i className="fas fa-book-open text-4xl mb-4 opacity-50"></i>
                <p>No memories yet. Start writing!</p>
            </div>
        ) : (
            entries.slice().reverse().map((entry) => (
            <div key={entry.id} className="bg-white p-5 rounded-2xl shadow-ios fade-in">
                <div className="flex justify-between items-start mb-2">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {new Date(entry.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                {entry.tags && (
                    <div className="flex space-x-1">
                        {entry.tags.map((tag, i) => (
                            <span key={i} className="text-[10px] bg-pink-50 text-ios-pink px-2 py-1 rounded-full">{tag}</span>
                        ))}
                    </div>
                )}
                </div>
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default JournalView;
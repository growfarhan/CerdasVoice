import React, { useState, useCallback, useRef } from 'react';
import { AVAILABLE_VOICES } from './constants';
import { AudioItem, TTSStatus } from './types';
import { geminiService } from './services/geminiService';
import { blobToBase64 } from './services/audioUtils';
import HistoryItem from './components/HistoryItem';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'library' | 'clone'>('library');
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState(AVAILABLE_VOICES[0].id);
  const [status, setStatus] = useState<TTSStatus>(TTSStatus.IDLE);
  const [history, setHistory] = useState<AudioItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Clone State
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Handle Text Input
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (errorMessage) setErrorMessage(null);
  };

  // Recording Logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Determine supported mime type
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      }
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop()); // Stop mic
      };

      mediaRecorder.start();
      setIsRecording(true);
      setErrorMessage(null);
    } catch (err) {
      console.error("Mic Error:", err);
      setErrorMessage("Could not access microphone. Please allow permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setRecordedBlob(e.target.files[0]);
    }
  };

  // NEW: Handle Preview
  const handlePreview = async () => {
    if (!recordedBlob) return;

    setStatus(TTSStatus.GENERATING);
    setErrorMessage(null);

    try {
      const previewText = "Hello! I am ready to read your script. This is a preview of my voice.";
      const base64Audio = await blobToBase64(recordedBlob);
      // Pass the actual mime type of the blob
      const wavBlob = await geminiService.generateClonedSpeech(previewText, base64Audio, recordedBlob.type);
      
      const url = URL.createObjectURL(wavBlob);
      
      const newItem: AudioItem = {
        id: crypto.randomUUID(),
        textSnippet: "Voice Preview",
        timestamp: Date.now(),
        blobUrl: url,
        duration: 0,
        voiceName: "Clone Preview",
        isClone: true
      };

      setHistory(prev => [newItem, ...prev]);
      setStatus(TTSStatus.SUCCESS);
      
    } catch (err: any) {
      console.error(err);
      setStatus(TTSStatus.ERROR);
      setErrorMessage(err.message || "An unexpected error occurred during preview generation.");
    }
  };

  // Generate Audio
  const handleGenerate = async () => {
    if (!text.trim()) {
      setErrorMessage("Please enter some text to generate audio.");
      return;
    }

    if (activeTab === 'clone' && !recordedBlob) {
      setErrorMessage("Please record or upload a voice sample to clone.");
      return;
    }

    setStatus(TTSStatus.GENERATING);
    setErrorMessage(null);

    try {
      let wavBlob: Blob;
      let voiceLabel = "";

      if (activeTab === 'library') {
        wavBlob = await geminiService.generateSpeech(text, selectedVoice);
        voiceLabel = AVAILABLE_VOICES.find(v => v.id === selectedVoice)?.name || selectedVoice;
      } else {
        // Voice Cloning Mode
        const base64Audio = await blobToBase64(recordedBlob!);
        // Pass the actual mime type of the blob
        wavBlob = await geminiService.generateClonedSpeech(text, base64Audio, recordedBlob!.type);
        voiceLabel = "Custom Clone";
      }
      
      const url = URL.createObjectURL(wavBlob);
      
      const newItem: AudioItem = {
        id: crypto.randomUUID(),
        textSnippet: text.length > 80 ? text.substring(0, 80) + '...' : text,
        timestamp: Date.now(),
        blobUrl: url,
        duration: 0,
        voiceName: voiceLabel,
        isClone: activeTab === 'clone'
      };

      setHistory(prev => [newItem, ...prev]);
      setStatus(TTSStatus.SUCCESS);
      
    } catch (err: any) {
      console.error(err);
      setStatus(TTSStatus.ERROR);
      setErrorMessage(err.message || "An unexpected error occurred during generation.");
    }
  };

  const handleDelete = useCallback((id: string) => {
    setHistory(prev => {
      const itemToDelete = prev.find(item => item.id === id);
      if (itemToDelete) {
        URL.revokeObjectURL(itemToDelete.blobUrl);
      }
      return prev.filter(item => item.id !== id);
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8 font-inter flex flex-col">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 w-full flex-1">
        
        {/* Header */}
        <div className="lg:col-span-12 mb-2">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 tracking-tight">
            CERDAS VOICE
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Professional AI Voice Generator & Cloning Studio</p>
        </div>

        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* TABS */}
          <div className="flex p-1 bg-slate-800/50 rounded-xl border border-slate-700 backdrop-blur-sm">
            <button
              onClick={() => setActiveTab('library')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'library' 
                ? 'bg-blue-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Voice Library (30+)
            </button>
            <button
              onClick={() => setActiveTab('clone')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                activeTab === 'clone' 
                ? 'bg-purple-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
              </svg>
              Voice Cloning
            </button>
          </div>

          {/* INPUT TEXT */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl flex-1 flex flex-col min-h-[200px]">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Script
            </label>
            <textarea
              className="flex-1 w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-base leading-relaxed text-slate-100 placeholder-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition-all"
              placeholder={activeTab === 'library' ? "Enter text to convert..." : "Enter text for the cloned voice to say..."}
              value={text}
              onChange={handleTextChange}
              spellCheck={false}
            />
            <div className="mt-2 text-right text-xs text-slate-500 font-mono">
              {text.length} characters
            </div>
          </div>

          {/* CONTROLS */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl">
            
            {/* LIBRARY MODE */}
            {activeTab === 'library' && (
              <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-300">
                  Select Voice Preset
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-600">
                  {AVAILABLE_VOICES.map((voice) => (
                    <button
                      key={voice.id}
                      onClick={() => setSelectedVoice(voice.id)}
                      className={`text-left p-3 rounded-lg border transition-all duration-150 relative overflow-hidden group ${
                        selectedVoice === voice.id
                          ? 'bg-blue-600/20 border-blue-500 ring-1 ring-blue-500'
                          : 'bg-slate-900/50 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="relative z-10">
                        <div className="font-semibold text-sm text-slate-100">{voice.name}</div>
                        <div className="text-xs text-slate-400 mt-1 truncate">{voice.description}</div>
                        <div className={`text-[10px] mt-2 inline-block px-1.5 py-0.5 rounded ${voice.gender === 'Male' ? 'bg-indigo-900/50 text-indigo-200' : 'bg-pink-900/50 text-pink-200'}`}>
                          {voice.gender}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CLONE MODE */}
            {activeTab === 'clone' && (
              <div className="space-y-6">
                <div>
                   <h3 className="text-lg font-medium text-white mb-2">Reference Audio</h3>
                   <p className="text-sm text-slate-400 mb-4">Record yourself or upload a clear audio file (WAV/MP3). The AI will mimic the tone and voice.</p>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Recorder */}
                      <div className="p-4 border border-slate-700 border-dashed rounded-xl flex flex-col items-center justify-center bg-slate-900/30">
                        {!isRecording ? (
                          <button
                            onClick={startRecording}
                            className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg shadow-red-500/20 transition-transform active:scale-95"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                            </svg>
                          </button>
                        ) : (
                          <button
                            onClick={stopRecording}
                            className="w-16 h-16 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center border-4 border-red-500 animate-pulse"
                          >
                            <div className="w-6 h-6 bg-red-500 rounded-sm"></div>
                          </button>
                        )}
                        <span className="mt-3 text-sm font-medium text-slate-300">
                          {isRecording ? "Recording..." : "Click to Record"}
                        </span>
                      </div>

                      {/* Uploader */}
                      <div className="p-4 border border-slate-700 border-dashed rounded-xl flex flex-col items-center justify-center bg-slate-900/30 relative">
                        <input 
                          type="file" 
                          accept="audio/*" 
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <span className="text-sm font-medium text-slate-300">Upload Audio</span>
                        <span className="text-xs text-slate-500 mt-1">WAV, MP3, M4A</span>
                      </div>
                   </div>

                   {recordedBlob && (
                     <div className="mt-4 space-y-3">
                        <div className="p-3 bg-green-900/20 border border-green-500/30 rounded-lg flex items-center justify-between">
                          <span className="text-sm text-green-300 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Audio Reference Ready
                          </span>
                          <button 
                            onClick={() => setRecordedBlob(null)}
                            className="text-slate-400 hover:text-white text-xs underline"
                          >
                            Clear
                          </button>
                        </div>
                        
                        <button 
                            onClick={handlePreview}
                            disabled={status === TTSStatus.GENERATING}
                            className="w-full py-2.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-slate-500 rounded-lg text-sm text-slate-200 transition-all flex items-center justify-center gap-2"
                        >
                            {status === TTSStatus.GENERATING ? (
                                <span>Generating Preview...</span>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                    </svg>
                                    Test Voice (Generate Preview)
                                </>
                            )}
                        </button>
                     </div>
                   )}
                </div>
              </div>
            )}

            {/* GENERATE BUTTON */}
            <div className="mt-8 pt-6 border-t border-slate-700">
               <button
                  onClick={handleGenerate}
                  disabled={status === TTSStatus.GENERATING}
                  className={`w-full py-4 px-6 rounded-xl font-bold text-lg text-white shadow-xl transition-all duration-200 flex items-center justify-center gap-3
                    ${status === TTSStatus.GENERATING 
                      ? 'bg-slate-700 cursor-not-allowed' 
                      : activeTab === 'library'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-500/25 active:scale-[0.99]'
                        : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 hover:shadow-purple-500/25 active:scale-[0.99]'
                    }`}
                >
                  {status === TTSStatus.GENERATING ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {activeTab === 'clone' ? 'Cloning Voice...' : 'Synthesizing...'}
                    </>
                  ) : (
                    <>
                      <span>{activeTab === 'clone' ? 'Generate Cloned Audio' : 'Generate Audio'}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                    </>
                  )}
                </button>
                
                {errorMessage && (
                  <div className="mt-4 p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-200 text-sm flex items-center gap-2 animate-pulse">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    {errorMessage}
                  </div>
                )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Output & History */}
        <div className="lg:col-span-5 flex flex-col h-full">
           <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl p-6 shadow-xl h-full flex flex-col">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Output History
              </h2>
              
              <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center opacity-60">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <p>No audio generated yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.map(item => (
                      <HistoryItem key={item.id} item={item} onDelete={handleDelete} />
                    ))}
                  </div>
                )}
              </div>
           </div>
        </div>

      </div>
      
      {/* Footer */}
      <footer className="w-full text-center py-6 mt-8 text-slate-500 text-sm border-t border-slate-800/50">
        Aplication by Jepara Cerdas
      </footer>
    </div>
  );
};

export default App;
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Square, Play, Pause, AlertCircle, Sparkles, Check, Edit3 } from 'lucide-react';

interface SpeechRecorderProps {
  onTranscriptChange: (text: string) => void;
  onAudioUrlChange: (url: string) => void;
  maxSpeakingSeconds: number;
  placeholderText?: string;
  key?: React.Key;
}

export default function SpeechRecorder({
  onTranscriptChange,
  onAudioUrlChange,
  maxSpeakingSeconds,
  placeholderText = "Your transcript will appear here automatically as you speak..."
}: SpeechRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(maxSpeakingSeconds);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Web Speech API Ref
  const recognitionRef = useRef<any>(null);
  // MediaRecorder Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setTranscript(prev => {
            const next = (prev.trim() + ' ' + finalTranscript.trim()).trim();
            onTranscriptChange(next);
            return next;
          });
        }
      };

      rec.onerror = (e: any) => {
        console.warn("Speech recognition error:", e.error);
        if (e.error === 'not-allowed') {
          setError("Microphone permission denied. You can still type your answer in the box below.");
        }
      };

      recognitionRef.current = rec;
    } else {
      console.warn("Web Speech API is not supported in this browser.");
    }

    return () => {
      stopRecordingSession();
    };
  }, []);

  // Sync state transitions or timeouts
  useEffect(() => {
    if (isRecording) {
      if (secondsLeft <= 0) {
        stopRecording();
      }
    }
  }, [secondsLeft, isRecording]);

  const startRecording = async () => {
    setError(null);
    setTranscript('');
    onTranscriptChange('');
    setAudioUrl(null);
    onAudioUrlChange('');
    setSecondsLeft(maxSpeakingSeconds);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Start Web Audio recording
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onAudioUrlChange(url);
        
        // Stop all tracks on the stream
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();

      // Start Speech recognition if available
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Failed to start speech recognition", e);
        }
      }

      setIsRecording(true);

      // Start countdown timer
      timerIntervalRef.current = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);

    } catch (err: any) {
      console.error("Failed to acquire microphone stream:", err);
      setError("Could not access microphone. Please check your browser permissions or use a different device. You can type your answer below.");
    }
  };

  const stopRecording = () => {
    stopRecordingSession();
  };

  const stopRecordingSession = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }

    setIsRecording(false);
  };

  const togglePlayback = () => {
    if (!audioUrl) return;
    if (!audioPlayerRef.current) {
      audioPlayerRef.current = new Audio(audioUrl);
      audioPlayerRef.current.onended = () => {
        setIsPlaying(false);
      };
    }

    if (isPlaying) {
      audioPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlayerRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Audio playback failed", err);
      });
    }
  };

  // Cleanup player URL
  useEffect(() => {
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
    };
  }, [audioUrl]);

  return (
    <div id="speech-recorder-container" className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xl">
      <div className="flex flex-col items-center justify-center space-y-6">
        
        {/* State/Timer Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-200/80">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
            <p className="text-2xl font-black text-slate-700 uppercase">
              {isRecording ? "Recording" : "Ready"}
            </p>
          </div>
          
          <div className={`p-4 rounded-2xl text-center border-4 transition-all duration-300 ${
            isRecording 
              ? 'bg-emerald-50 border-emerald-400 text-emerald-600' 
              : 'bg-slate-50 border-slate-200 text-slate-400'
          }`}>
            <p className="text-xs font-black uppercase tracking-widest mb-1">Speaking Timer</p>
            <p className={`text-3xl font-black ${isRecording ? 'text-emerald-600 animate-pulse' : 'text-slate-500'}`}>
              {Math.floor(secondsLeft / 60).toString().padStart(2, '0')}:{(secondsLeft % 60).toString().padStart(2, '0')}
            </p>
          </div>
        </div>

        {/* Visualizer animation when recording */}
        {isRecording && (
          <div className="flex items-center gap-1.5 h-12 justify-center py-2">
            <div className="w-2 bg-emerald-400 rounded-full h-8 animate-pulse"></div>
            <div className="w-2 bg-emerald-500 rounded-full h-4 animate-pulse"></div>
            <div className="w-2 bg-emerald-400 rounded-full h-10 animate-pulse"></div>
            <div className="w-2 bg-emerald-500 rounded-full h-6 animate-pulse"></div>
            <div className="w-2 bg-emerald-400 rounded-full h-12 animate-pulse"></div>
            <div className="w-2 bg-emerald-500 rounded-full h-8 animate-pulse"></div>
            <div className="w-2 bg-emerald-400 rounded-full h-10 animate-pulse"></div>
            <div className="w-2 bg-emerald-500 rounded-full h-5 animate-pulse"></div>
            <div className="w-2 bg-emerald-400 rounded-full h-9 animate-pulse"></div>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex items-center justify-center space-x-4">
          {!isRecording ? (
            <button
              id="start-recording-btn"
              onClick={startRecording}
              className="w-24 h-24 rounded-full bg-rose-500 border-8 border-rose-100 flex items-center justify-center text-white shadow-lg shadow-rose-200 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              aria-label="Start recording"
            >
              <Mic className="w-8 h-8 text-white" />
            </button>
          ) : (
            <button
              id="stop-recording-btn"
              onClick={stopRecording}
              className="w-24 h-24 rounded-full bg-rose-600 border-8 border-rose-200 flex items-center justify-center text-white shadow-lg shadow-rose-300 hover:scale-105 active:scale-95 transition-all animate-pulse cursor-pointer"
              aria-label="Stop recording"
            >
              <div className="w-8 h-8 bg-white rounded-sm"></div>
            </button>
          )}

          {audioUrl && !isRecording && (
            <button
              id="playback-btn"
              onClick={togglePlayback}
              className={`flex items-center justify-center w-14 h-14 rounded-full border shadow bg-white hover:bg-slate-50 transition-all cursor-pointer ${
                isPlaying 
                  ? 'text-indigo-600 border-indigo-200 bg-indigo-50' 
                  : 'text-slate-700 border-slate-300'
              }`}
              title={isPlaying ? "Pause playback" : "Listen back to your voice"}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs text-left max-w-md w-full">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Transcript Box */}
        <div className="w-full space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">AI Engine Transcriber</span>
            </div>
            
            {!isRecording && (
              <button
                id="edit-transcript-btn"
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center font-bold uppercase tracking-wider"
              >
                {isEditing ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1" /> Save Edit
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5 mr-1" /> Edit Answer
                  </>
                )}
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="flex-1 bg-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden text-left w-full">
              <p className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-4">Edit Your Answer</p>
              <textarea
                id="transcript-editor"
                value={transcript}
                onChange={(e) => {
                  setTranscript(e.target.value);
                  onTranscriptChange(e.target.value);
                }}
                rows={4}
                className="w-full text-base bg-slate-900 border border-indigo-500/30 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded-xl p-4 text-slate-100 focus:outline-none transition font-medium"
                placeholder="Type or edit your response here..."
              />
            </div>
          ) : (
            <div className="flex-1 bg-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden w-full text-left">
              <div className="absolute top-4 right-6">
                <span className="flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                </span>
              </div>
              
              <p className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-4">Live Transcription (AI)</p>
              
              <div className="text-lg text-slate-100 leading-relaxed font-medium min-h-[96px] whitespace-pre-wrap">
                {transcript ? (
                  <>
                    "{transcript}"
                    <span className="border-r-2 border-indigo-400 ml-1 animate-pulse">&nbsp;</span>
                  </>
                ) : (
                  <span className="text-slate-400 font-normal italic">{placeholderText}</span>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

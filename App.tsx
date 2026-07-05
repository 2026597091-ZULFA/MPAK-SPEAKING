import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PART1_QUESTIONS, 
  PART2A_TOPICS, 
  PART2B_SUBTOPICS 
} from './data';
import { 
  Part1Answer, 
  Part2AAnswer, 
  Part2BAnswer, 
  AssessmentResult, 
  Topic, 
  SubTopic 
} from './types';
import SpeechRecorder from './components/SpeechRecorder';
import { 
  Mic, 
  Volume2, 
  BookOpen, 
  Award, 
  CheckCircle, 
  Clock, 
  ChevronRight, 
  ArrowRight, 
  RotateCcw, 
  Printer, 
  AlertCircle, 
  Sparkles, 
  User, 
  FileText, 
  Activity, 
  TrendingUp, 
  ChevronLeft,
  BookMarked
} from 'lucide-react';

export default function App() {
  // Test State
  const [step, setStep] = useState<
    'INTRODUCTION' | 'STUDENT_DETAILS' | 'PART1_QUESTIONS' | 'PART2A_CHOICE' | 'PART2A_PREP' | 'PART2A_SPEAK' | 'PART2B_CHOICE' | 'PART2B_PREP' | 'PART2B_SPEAK' | 'SUBMITTING' | 'RESULTS'
  >('INTRODUCTION');
  
  // Student Metadata
  const [studentName, setStudentName] = useState('');
  
  // Part 1 Answers
  const [part1CurrentIndex, setPart1CurrentIndex] = useState(0);
  const [part1Answers, setPart1Answers] = useState<Part1Answer[]>([]);
  const [currentPart1Transcript, setCurrentPart1Transcript] = useState('');
  const [currentPart1AudioUrl, setCurrentPart1AudioUrl] = useState('');

  // Part 2A Answers
  const [part2ASelectedTopic, setPart2ASelectedTopic] = useState<Topic | null>(null);
  const [part2ATranscript, setPart2ATranscript] = useState('');
  const [part2AAudioUrl, setPart2AAudioUrl] = useState('');

  // Part 2B Answers
  const [part2BSelectedSubtopic, setPart2BSelectedSubtopic] = useState<SubTopic | null>(null);
  const [part2BTranscript, setPart2BTranscript] = useState('');
  const [part2BAudioUrl, setPart2BAudioUrl] = useState('');

  // Preparation Countdown Timers
  const [prepSecondsLeft, setPrepSecondsLeft] = useState(30);
  const [isPrepActive, setIsPrepActive] = useState(false);

  // AI Loading & Result States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState("Sending answers to examiner...");
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Countdown timer for preparation phase
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPrepActive && prepSecondsLeft > 0) {
      interval = setInterval(() => {
        setPrepSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (prepSecondsLeft === 0 && isPrepActive) {
      setIsPrepActive(false);
      // Play a transition bell sound if available
      try {
        const audio = new Audio("https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg");
        audio.volume = 0.3;
        audio.play();
      } catch (e) {
        console.log("Audio alert could not be played:", e);
      }
      
      // Auto transition to speaking phase
      if (step === 'PART2A_PREP') {
        setStep('PART2A_SPEAK');
      } else if (step === 'PART2B_PREP') {
        setStep('PART2B_SPEAK');
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPrepActive, prepSecondsLeft, step]);

  // Handle beginning Part 2A Preparation
  const startPart2APrep = (topic: Topic) => {
    setPart2ASelectedTopic(topic);
    setPrepSecondsLeft(30);
    setStep('PART2A_PREP');
    setIsPrepActive(true);
  };

  // Handle beginning Part 2B Preparation
  const startPart2BPrep = (subtopic: SubTopic) => {
    setPart2BSelectedSubtopic(subtopic);
    setPrepSecondsLeft(30);
    setStep('PART2B_PREP');
    setIsPrepActive(true);
  };

  // Progress to next general question or finish Part 1
  const handleNextPart1Question = () => {
    // Save current answer
    const currentQuestion = PART1_QUESTIONS[part1CurrentIndex];
    const newAnswer: Part1Answer = {
      questionId: currentQuestion.id,
      questionText: currentQuestion.text,
      transcript: currentPart1Transcript || "(No response recorded)",
      audioUrl: currentPart1AudioUrl || undefined
    };

    const updatedAnswers = [...part1Answers];
    updatedAnswers[part1CurrentIndex] = newAnswer;
    setPart1Answers(updatedAnswers);

    // Reset current transient values
    setCurrentPart1Transcript('');
    setCurrentPart1AudioUrl('');

    if (part1CurrentIndex < PART1_QUESTIONS.length - 1) {
      setPart1CurrentIndex(prev => prev + 1);
    } else {
      // Completed all questions in Part 1
      setStep('PART2A_CHOICE');
    }
  };

  // Submit assessment data to server API
  const submitForAIEvaluation = async () => {
    setStep('SUBMITTING');
    setIsAnalyzing(true);
    setApiError(null);

    const statuses = [
      "Analyzing sentence structures...",
      "Evaluating vocabulary richness...",
      "Scoring pronunciation markers...",
      "Calculating communicative competence...",
      "Formulating personalized grammar corrections...",
      "Crafting study guidelines & model answers..."
    ];

    let statusIdx = 0;
    const statusInterval = setInterval(() => {
      if (statusIdx < statuses.length - 1) {
        statusIdx++;
        setAnalysisStatus(statuses[statusIdx]);
      }
    }, 4500);

    try {
      const payload = {
        studentName,
        part1Answers,
        part2AAnswer: {
          topicId: part2ASelectedTopic?.id || '',
          topicTitle: part2ASelectedTopic?.title || '',
          transcript: part2ATranscript
        },
        part2BAnswer: {
          subTopicId: part2BSelectedSubtopic?.id || '',
          subTopicTitle: part2BSelectedSubtopic?.title || '',
          transcript: part2BTranscript
        }
      };

      const response = await fetch('/api/assess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Assessment request failed. Server responded with an error.");
      }

      const result = await response.json();
      setAssessmentResult(result);
      setStep('RESULTS');
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Something went wrong during evaluation. Please try submitting again.");
      setStep('RESULTS');
    } finally {
      clearInterval(statusInterval);
      setIsAnalyzing(false);
    }
  };

  // Reset complete practice session
  const resetPractice = () => {
    setStep('INTRODUCTION');
    setStudentName('');
    setPart1CurrentIndex(0);
    setPart1Answers([]);
    setCurrentPart1Transcript('');
    setCurrentPart1AudioUrl('');
    setPart2ASelectedTopic(null);
    setPart2ATranscript('');
    setPart2AAudioUrl('');
    setPart2BSelectedSubtopic(null);
    setPart2BTranscript('');
    setPart2BAudioUrl('');
    setAssessmentResult(null);
    setApiError(null);
  };

  // Trigger browser-native PDF Print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-indigo-100 flex flex-col no-print">
      
      {/* Header Panel */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 py-4 md:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-100">
              M
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-extrabold text-slate-800 tracking-tight leading-tight">
                MPAK English <span className="text-indigo-600">Speaking</span>
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest hidden sm:block">
                Form 5 Vocational Pathway (CEFR High A2)
              </p>
            </div>
          </div>

          {/* Active Progress Steps */}
          {step !== 'INTRODUCTION' && step !== 'STUDENT_DETAILS' && step !== 'SUBMITTING' && step !== 'RESULTS' && (
            <div className="flex items-center gap-4 md:gap-8">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className={`w-8 h-2 rounded-full transition-all duration-300 ${step === 'PART1_QUESTIONS' || step.includes('PART2A') || step.includes('PART2B') ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>
                  <div className={`w-8 h-2 rounded-full transition-all duration-300 ${step.includes('PART2A') || step.includes('PART2B') ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>
                  <div className={`w-8 h-2 rounded-full transition-all duration-300 ${step.includes('PART2B') ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>
                </div>
                <span className="text-xs md:text-sm font-semibold text-slate-500 whitespace-nowrap">
                  {step === 'PART1_QUESTIONS' ? 'Part 1 of 3' : step.includes('PART2A') ? 'Part 2A of 3' : 'Part 2B of 3'}
                </span>
              </div>
              
              {studentName && (
                <>
                  <div className="hidden md:block h-8 w-px bg-slate-200"></div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Candidate</p>
                      <p className="text-sm font-bold text-slate-700">{studentName}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-200" title={studentName}>
                      <span className="text-amber-600 font-bold text-sm text-center uppercase">
                        {studentName.trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'S'}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {studentName && (step === 'INTRODUCTION' || step === 'STUDENT_DETAILS') && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Candidate</p>
                <p className="text-sm font-bold text-slate-700">{studentName}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center border-2 border-amber-200">
                <span className="text-amber-600 font-bold text-sm text-center uppercase">
                  {studentName.trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'S'}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-4xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: INTRODUCTION */}
          {step === 'INTRODUCTION' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 space-y-8"
            >
              <div className="flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-6 w-fit">
                  SPM MPAK PREPARATION
                </div>
                
                <h2 className="text-3xl md:text-5xl font-black text-slate-800 mb-4 italic tracking-tight max-w-2xl">
                  Form 5 MPAK English Speaking Practice
                </h2>
                <p className="text-slate-500 text-lg font-medium max-w-2xl leading-relaxed">
                  This practice assessment follows the official format of the Malaysian MPAK English Speaking Oral Test, helping you speak naturally and score high.
                </p>
              </div>

              {/* Assessment Structure Cards */}
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">1</div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 italic">Part 1: General Questions</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">Answer 6 simple personal questions about your life, school, and hobbies. Speak naturally and clearly.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">2A</div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 italic">Part 2A: Individual Long Turn</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">Choose 1 topic. Take 30 seconds to prepare your thoughts, then speak continuously for 1 minute.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">2B</div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 italic">Part 2B: Extended Speaking</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">Continue with a related sub-topic of your choice. Take 30 seconds to prepare, then speak for 1 minute 30 seconds.</p>
                  </div>
                </div>
              </div>

              {/* Criteria and Scoring */}
              <div className="border-t border-slate-100 pt-8 grid md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  <h4 className="text-lg font-black text-slate-800 italic flex items-center">
                    <Award className="w-5 h-5 text-indigo-600 mr-2" /> Assessment Criteria
                  </h4>
                  <ul className="space-y-2.5 text-sm text-slate-600 font-semibold">
                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" /> Communicative Competence (5 Marks)</li>
                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" /> Grammar Accuracy (5 Marks)</li>
                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" /> Vocabulary Range (5 Marks)</li>
                    <li className="flex items-center"><CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" /> Overall Performance & Clarity (5 Marks)</li>
                  </ul>
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl inline-block">
                    <p className="text-xs text-indigo-800 font-black uppercase tracking-wider">Total Marks: 20 Marks</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-3xl p-6 space-y-4 shadow-xl text-center md:text-left">
                  <h4 className="text-lg font-extrabold">Ready to test your skills?</h4>
                  <p className="text-xs text-indigo-100 leading-relaxed font-medium">
                    Once you start, you'll record your voice for each part. Our advanced AI system will assess your score and provide helpful tips in simple English!
                  </p>
                  <button
                    id="start-practice-btn"
                    onClick={() => setStep('STUDENT_DETAILS')}
                    className="w-full bg-white text-indigo-600 hover:bg-slate-50 font-black uppercase tracking-widest py-3.5 px-6 rounded-2xl transition shadow-md flex items-center justify-center space-x-2 text-xs cursor-pointer"
                  >
                    <span>START PRACTICE</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: STUDENT DETAILS */}
          {step === 'STUDENT_DETAILS' && (
            <motion.div
              key="student-details"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 max-w-md mx-auto w-full space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest w-fit">
                  Candidate Profile
                </div>
                <h2 className="text-2xl font-black text-slate-800 italic">Enter Your Details</h2>
                <p className="text-slate-500 text-xs font-medium leading-relaxed">Please write your name to display on your final MPAK English Speaking Performance Report.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="student-name-input" className="text-xs font-black text-slate-500 uppercase tracking-widest">Student Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      id="student-name-input"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g. Muhammad Alif"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl py-3.5 pl-12 pr-4 text-slate-800 placeholder-slate-400 font-semibold focus:outline-none transition text-sm shadow-inner"
                    />
                  </div>
                </div>

                <button
                  id="begin-test-btn"
                  disabled={!studentName.trim()}
                  onClick={() => setStep('PART1_QUESTIONS')}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black uppercase tracking-widest py-4 rounded-2xl transition shadow-lg flex items-center justify-center space-x-2 text-xs cursor-pointer"
                >
                  <span>BEGIN TEST</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: PART 1 - GENERAL QUESTIONS */}
          {step === 'PART1_QUESTIONS' && (
            <motion.div
              key="part1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 space-y-6"
            >
              {/* Part Title */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-1 w-fit">
                    Part 1: General Questions
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 italic">Warm-up Questions</h2>
                </div>
                <div className="text-xs font-black text-slate-500 bg-slate-100 px-3.5 py-1.5 rounded-full self-start tracking-wider uppercase">
                  Question {part1CurrentIndex + 1} of {PART1_QUESTIONS.length}
                </div>
              </div>

              {/* Instructions Tip Box */}
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-3">
                <div className="text-amber-500 shrink-0">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>
                </div>
                <p className="text-xs font-bold text-amber-800">Tip: Speak for 15-20 seconds. Answer clearly and add a simple reason!</p>
              </div>

              {/* Active Question Box styled like mockup dashed box */}
              <div className="flex items-start gap-4 p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 relative overflow-hidden">
                <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg">
                  {part1CurrentIndex + 1}
                </div>
                <div className="pt-1">
                  <span className="text-[10px] text-indigo-600 font-black tracking-widest uppercase block mb-1">Active Question</span>
                  <p className="text-xl font-black text-slate-800 leading-tight">
                    {PART1_QUESTIONS[part1CurrentIndex].text}
                  </p>
                </div>
              </div>

              {/* Speech recorder panel */}
              <SpeechRecorder
                key={`q-${part1CurrentIndex}`} // unique key to reset voice recorder state per question
                maxSpeakingSeconds={30}
                onTranscriptChange={(text) => setCurrentPart1Transcript(text)}
                onAudioUrlChange={(url) => setCurrentPart1AudioUrl(url)}
                placeholderText="Start speaking now, and your voice transcript will appear here..."
              />

              {/* Navigation Action Buttons */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                <span className="text-xs text-slate-400 font-bold tracking-wide italic">
                  *Your response saves automatically
                </span>

                <button
                  id="next-question-btn"
                  onClick={handleNextPart1Question}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest py-3.5 px-6 rounded-2xl transition flex items-center space-x-2 text-xs shadow-md shadow-indigo-100 cursor-pointer"
                >
                  <span>
                    {part1CurrentIndex === PART1_QUESTIONS.length - 1 ? 'Proceed to Part 2A' : 'Next Question'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: PART 2A - TOPIC CHOICE */}
          {step === 'PART2A_CHOICE' && (
            <motion.div
              key="part2a-choice"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4 w-fit">
                  Part 2A: Individual Long Turn
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-2 italic">Select Your Topic</h2>
                <p className="text-sm font-semibold text-slate-500">
                  Select ONE topic from the choices below for your individual speaking task.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {PART2A_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    id={`topic-btn-${topic.id}`}
                    onClick={() => startPart2APrep(topic)}
                    className="flex items-center justify-between p-5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-left rounded-2xl transition group focus:outline-none cursor-pointer shadow-sm hover:shadow"
                  >
                    <div>
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Topic Choice</span>
                      <h3 className="font-extrabold text-slate-800 group-hover:text-indigo-900 transition text-base mt-1 leading-snug">{topic.title}</h3>
                      <p className="text-[11px] text-slate-400 font-bold mt-1">3 speaking prompts</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-slate-400 transition shrink-0">
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 5: PART 2A - PREPARATION */}
          {step === 'PART2A_PREP' && part2ASelectedTopic && (
            <motion.div
              key="part2a-prep"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="text-center space-y-2 border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-2 w-fit">
                  <Clock className="w-3.5 h-3.5 mr-1 animate-spin" /> PREPARATION PHASE
                </div>
                <h2 className="text-3xl font-black text-slate-800 italic">Prepare Your Speech</h2>
                <p className="text-slate-500 text-sm font-semibold">Organize your thoughts. You have 30 seconds to prepare.</p>
              </div>

              {/* Selected Topic Prompts Display styled exactly like mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Selected Topic:</span>
                  <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                    {part2ASelectedTopic.title}
                  </span>
                </div>
                
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">Speak about these points:</p>
                
                <div className="space-y-4">
                  {part2ASelectedTopic.prompts.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-lg font-black text-slate-700 leading-tight pt-1">
                        {p}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Countdown circle */}
              <div className="flex flex-col items-center justify-center space-y-4 pt-6 border-t border-slate-100">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
                  <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      className="stroke-amber-500"
                      strokeWidth="5"
                      fill="transparent"
                      strokeDasharray="339.29"
                      strokeDashoffset={339.29 - (339.29 * prepSecondsLeft) / 30}
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <span className="text-4xl font-mono font-bold text-slate-800">
                    {prepSecondsLeft}s
                  </span>
                </div>

                 <button
                  id="skip-prep-btn-2a"
                  onClick={() => {
                    setIsPrepActive(false);
                    setStep('PART2A_SPEAK');
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition text-xs flex items-center space-x-1.5 cursor-pointer border border-slate-200/55"
                >
                  <span>Skip Preparation</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 6: PART 2A - SPEAKING */}
          {step === 'PART2A_SPEAK' && part2ASelectedTopic && (
            <motion.div
              key="part2a-speak"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-2 w-fit">
                  Part 2A: Individual Long Turn
                </div>
                <h2 className="text-3xl font-black text-slate-800 italic">Deliver Your Speech</h2>
                <p className="text-sm font-semibold text-slate-500">
                  Speak clearly for 1 minute addressing the prompts below.
                </p>
              </div>

              {/* Reference prompts styled like mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Active Topic:</span>
                  <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                    {part2ASelectedTopic.title}
                  </span>
                </div>
                
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">Speak about these points:</p>
                
                <div className="space-y-3">
                  {part2ASelectedTopic.prompts.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                        {idx + 1}
                      </div>
                      <p className="text-base font-extrabold text-slate-700 leading-tight pt-0.5">
                        {p}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recorder with 60 seconds speaking limit */}
              <SpeechRecorder
                key="part2a-recorder"
                maxSpeakingSeconds={60}
                onTranscriptChange={(text) => setPart2ATranscript(text)}
                onAudioUrlChange={(url) => setPart2AAudioUrl(url)}
                placeholderText="Press microphone and speak continuously. Answer all three prompts clearly..."
              />

              <div className="flex items-center justify-end border-t border-slate-100 pt-6">
                <button
                  id="proceed-to-2b-btn"
                  onClick={() => setStep('PART2B_CHOICE')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest py-3.5 px-6 rounded-2xl transition flex items-center space-x-2 text-xs shadow-md shadow-indigo-100 cursor-pointer"
                >
                  <span>Proceed to Part 2B</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 7: PART 2B - CHOOSE SUBTOPIC */}
          {step === 'PART2B_CHOICE' && part2ASelectedTopic && (
            <motion.div
              key="part2b-choice"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4 w-fit">
                  Part 2B: Extended Speaking
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-800 mb-2 italic">Choose Extended Option</h2>
                <p className="text-sm font-semibold text-slate-500">
                  As you selected <strong className="text-indigo-600">{part2ASelectedTopic.title}</strong>, choose ONE option below for your extended speaking task.
                </p>
              </div>

              <div className="grid gap-4">
                {(PART2B_SUBTOPICS[part2ASelectedTopic.id] || []).map((subtopic) => (
                  <button
                    key={subtopic.id}
                    id={`subtopic-btn-${subtopic.id}`}
                    onClick={() => startPart2BPrep(subtopic)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-6 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-left rounded-3xl transition group focus:outline-none gap-4 cursor-pointer shadow-sm hover:shadow"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block mb-1">Extended subtopic Option</span>
                      <h3 className="font-extrabold text-slate-800 group-hover:text-indigo-900 transition text-base leading-snug">{subtopic.title}</h3>
                      <p className="text-xs text-slate-400 font-bold mt-2 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        Prompts: {subtopic.prompts.join(', ')}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-slate-400 transition shrink-0 self-end sm:self-auto shadow-sm">
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 8: PART 2B - PREPARATION */}
          {step === 'PART2B_PREP' && part2BSelectedSubtopic && (
            <motion.div
              key="part2b-prep"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="text-center space-y-2 border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-2 w-fit">
                  <Clock className="w-3.5 h-3.5 mr-1 animate-spin" /> PREPARATION PHASE
                </div>
                <h2 className="text-3xl font-black text-slate-800 italic">Prepare Extended Answer</h2>
                <p className="text-slate-500 text-sm font-semibold">You have 30 seconds to organize your speech outline.</p>
              </div>

              {/* Subtopic Prompts styled like mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Extended Subtopic:</span>
                  <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                    {part2BSelectedSubtopic.title}
                  </span>
                </div>
                
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">Speak about these points:</p>
                
                <div className="space-y-4">
                  {part2BSelectedSubtopic.prompts.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-lg font-black text-slate-700 leading-tight pt-1">
                        {p}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Countdown circle */}
              <div className="flex flex-col items-center justify-center space-y-4 pt-6 border-t border-slate-100">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
                  <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="54"
                      className="stroke-amber-500"
                      strokeWidth="5"
                      fill="transparent"
                      strokeDasharray="339.29"
                      strokeDashoffset={339.29 - (339.29 * prepSecondsLeft) / 30}
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <span className="text-4xl font-mono font-bold text-slate-800">
                    {prepSecondsLeft}s
                  </span>
                </div>

                <button
                  id="skip-prep-btn-2b"
                  onClick={() => {
                    setIsPrepActive(false);
                    setStep('PART2B_SPEAK');
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition text-xs flex items-center space-x-1.5 cursor-pointer border border-slate-200/55"
                >
                  <span>Skip Preparation</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 9: PART 2B - SPEAKING */}
          {step === 'PART2B_SPEAK' && part2BSelectedSubtopic && (
            <motion.div
              key="part2b-speak"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-100 space-y-6"
            >
              <div className="border-b border-slate-100 pb-5">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-2 w-fit">
                  Part 2B: Extended Speaking
                </div>
                <h2 className="text-3xl font-black text-slate-800 italic">Extended Speaking Task</h2>
                <p className="text-sm font-semibold text-slate-500 font-medium">Answer the prompts completely. Speak continuously for 1 minute 30 seconds.</p>
              </div>

              {/* Subtopic reference styled like mockup */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Active Extended Topic:</span>
                  <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                    {part2BSelectedSubtopic.title}
                  </span>
                </div>
                
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-2">Speak about these points:</p>
                
                <div className="space-y-3">
                  {part2BSelectedSubtopic.prompts.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <div className="w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                        {idx + 1}
                      </div>
                      <p className="text-base font-extrabold text-slate-700 leading-tight pt-0.5">
                        {p}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Speech recorder for 1m 30s (90 seconds) */}
              <SpeechRecorder
                key="part2b-recorder"
                maxSpeakingSeconds={90}
                onTranscriptChange={(text) => setPart2BTranscript(text)}
                onAudioUrlChange={(url) => setPart2BAudioUrl(url)}
                placeholderText="Press microphone and speak. Try to cover all prompts with elaborate answers..."
              />

              <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                <button
                  id="back-to-subtopic-btn"
                  onClick={() => setStep('PART2B_CHOICE')}
                  className="text-xs font-black text-slate-400 hover:text-slate-700 flex items-center uppercase tracking-widest"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back to choices
                </button>

                <button
                  id="submit-test-btn"
                  onClick={submitForAIEvaluation}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest py-3.5 px-6 rounded-2xl transition flex items-center space-x-2 text-xs shadow-md shadow-emerald-100 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-100" />
                  <span>Submit for AI Assessment</span>
                  <ChevronRight className="w-5 h-5 text-emerald-100" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 10: AI SUBMITTING SCREEN */}
          {step === 'SUBMITTING' && (
            <motion.div
              key="submitting"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-3xl p-8 md:p-14 shadow-xl border border-slate-100 text-center max-w-lg mx-auto w-full space-y-8 animate-pulse"
            >
              <div className="flex justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin absolute"></div>
                  <Sparkles className="w-10 h-10 text-indigo-600 animate-pulse" />
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl font-black text-slate-800 italic">Evaluating Performance...</h2>
                <p className="text-indigo-600 font-black text-xs tracking-widest uppercase bg-indigo-50 px-4 py-1.5 rounded-full inline-block">
                  {analysisStatus}
                </p>
                <p className="text-slate-500 text-xs font-medium leading-relaxed max-w-sm mx-auto">
                  Our Form 5 Examiner AI is grading your speech recordings based on MPAK guidelines. This typically takes 10 to 15 seconds.
                </p>
              </div>

              {/* Live Progress Dots */}
              <div className="flex items-center justify-center space-x-1.5">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-2.5 h-2.5 rounded-full bg-indigo-600"
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 11: RESULTS AND FEEDBACK REPORT */}
          {step === 'RESULTS' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              
              {/* API Submission Error Banner */}
              {apiError && (
                <div className="bg-red-50 border-2 border-red-200 text-red-800 rounded-3xl p-6 space-y-3">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <h3 className="font-black uppercase tracking-widest text-sm">Assessment Failed</h3>
                  </div>
                  <p className="text-xs font-bold leading-relaxed">{apiError}</p>
                  <button
                    onClick={submitForAIEvaluation}
                    className="bg-red-600 text-white hover:bg-red-700 text-xs font-black uppercase tracking-widest px-5 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    Try Re-Evaluating
                  </button>
                </div>
              )}

              {/* Assessment Report Main Card */}
              {assessmentResult ? (
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-xl border border-slate-100 space-y-8">
                  
                  {/* Top Header Grid */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-6 gap-6">
                    <div className="space-y-1">
                      <span className="text-xs font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-emerald-500" /> ASSESSMENT COMPLETED
                      </span>
                      <h2 className="text-3xl font-black text-slate-800 tracking-tight italic">MPAK Performance Report</h2>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Form 5 Oral Practice Assessment Syllabus</p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        id="print-report-btn"
                        onClick={handlePrint}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold uppercase tracking-wider px-5 py-3 rounded-2xl transition text-xs flex items-center space-x-2 border border-slate-200/55 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print / Save PDF</span>
                      </button>

                      <button
                        id="retake-test-btn"
                        onClick={resetPractice}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest px-5 py-3 rounded-2xl transition text-xs flex items-center space-x-2 shadow-md shadow-indigo-100 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Retake Test</span>
                      </button>
                    </div>
                  </div>

                  {/* Student profile / score dashboard */}
                  <div className="grid md:grid-cols-12 gap-6 items-stretch">
                    
                    {/* Grade Circle Dashboard */}
                    <div className="md:col-span-4 bg-slate-900 text-white rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-5 shadow-xl">
                      <div className="space-y-1">
                        <span className="text-xs text-indigo-400 font-black uppercase tracking-widest">Total Score</span>
                        <div className="text-5xl md:text-6xl font-mono font-black tracking-tight text-white flex items-baseline justify-center">
                          {assessmentResult.scores.total}
                          <span className="text-xl text-slate-400 font-normal">/20</span>
                        </div>
                      </div>

                      {/* Performance Band badge */}
                      <div className="space-y-1.5 w-full">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Performance Band</span>
                        <div className={`py-2 px-4 rounded-xl font-black text-xs uppercase tracking-widest text-center ${
                          assessmentResult.band === 'Excellent' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          assessmentResult.band === 'Good' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                          assessmentResult.band === 'Satisfactory' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {assessmentResult.band}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 font-medium leading-snug">
                          {assessmentResult.band === 'Excellent' ? 'Excellent performance! Near-fluent CEFR A2 level.' :
                           assessmentResult.band === 'Good' ? 'Very good. Clear structure and relevant ideas.' :
                           assessmentResult.band === 'Satisfactory' ? 'Satisfactory. Simple concepts conveyed adequately.' :
                           'Keep practicing to raise your confidence and tenses accuracy!'}
                        </p>
                      </div>
                    </div>

                    {/* Criteria score bar lines */}
                    <div className="md:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between shadow-sm">
                      <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center">
                        <Activity className="w-4 h-4 mr-1.5 text-indigo-600" />
                        Criteria Breakdown
                      </h4>

                      <div className="space-y-4">
                        {/* Communicative Competence */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                            <span>Communicative Competence (Fluency & Relevance)</span>
                            <span className="font-mono">{assessmentResult.scores.communicative}/5</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div className="h-full bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: `${(assessmentResult.scores.communicative / 5) * 100}%` }}></div>
                          </div>
                        </div>

                        {/* Grammar */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                            <span>Grammar Accuracy (Tenses & Structure)</span>
                            <span className="font-mono">{assessmentResult.scores.grammar}/5</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div className="h-full bg-violet-600 rounded-full transition-all duration-1000" style={{ width: `${(assessmentResult.scores.grammar / 5) * 100}%` }}></div>
                          </div>
                        </div>

                        {/* Vocabulary */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                            <span>Vocabulary Range (Choice & Context)</span>
                            <span className="font-mono">{assessmentResult.scores.vocabulary}/5</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div className="h-full bg-rose-500 rounded-full transition-all duration-1000" style={{ width: `${(assessmentResult.scores.vocabulary / 5) * 100}%` }}></div>
                          </div>
                        </div>

                        {/* Overall Performance */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
                            <span>Overall Performance (Clarity & Task Fulfilment)</span>
                            <span className="font-mono">{assessmentResult.scores.overall}/5</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                            <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${(assessmentResult.scores.overall / 5) * 100}%` }}></div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 text-[11px] text-slate-500 mt-2 font-medium">
                        <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Each criterion is rated out of 5 marks under standard SPM MPAK Oral guidelines.</span>
                      </div>
                    </div>

                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="grid md:grid-cols-2 gap-6 border-t border-slate-100 pt-8">
                    <div className="space-y-3 bg-emerald-50/60 border-2 border-emerald-100 rounded-3xl p-6 shadow-sm">
                      <h4 className="text-sm font-black text-emerald-800 flex items-center uppercase tracking-widest">
                        <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-600" /> Key Strengths
                      </h4>
                      <ul className="space-y-2 text-xs font-bold text-emerald-900 leading-relaxed list-disc pl-4">
                        {assessmentResult.feedback.strengths.map((str, i) => (
                          <li key={i}>{str}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 bg-indigo-50/50 border-2 border-indigo-100 rounded-3xl p-6 shadow-sm">
                      <h4 className="text-sm font-black text-indigo-800 flex items-center uppercase tracking-widest">
                        <TrendingUp className="w-4 h-4 mr-1.5 text-indigo-600" /> Areas for Improvement
                      </h4>
                      <ul className="space-y-2 text-xs font-bold text-indigo-900 leading-relaxed list-disc pl-4">
                        {assessmentResult.feedback.areasForImprovement.map((area, i) => (
                          <li key={i}>{area}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Grammar Corrections Table */}
                  {assessmentResult.feedback.grammarCorrections && assessmentResult.feedback.grammarCorrections.length > 0 && (
                    <div className="space-y-4 border-t border-slate-100 pt-8">
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
                        <BookMarked className="w-4.5 h-4.5 mr-1.5 text-indigo-600" /> Personalized Grammar Corrections
                      </h4>
                      <div className="overflow-x-auto border-2 border-slate-200/70 rounded-3xl shadow-sm">
                        <table className="min-w-full divide-y-2 divide-slate-200 text-xs md:text-sm">
                          <thead className="bg-slate-50 font-black text-slate-600 uppercase tracking-widest text-left">
                            <tr>
                              <th className="px-5 py-4">What You Said</th>
                              <th className="px-5 py-4">Correct Way</th>
                              <th className="px-5 py-4">Simple Rule Explanation</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {assessmentResult.feedback.grammarCorrections.map((corr, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/30">
                                <td className="px-5 py-4 text-rose-700 italic font-bold">"{corr.original}"</td>
                                <td className="px-5 py-4 text-emerald-700 font-extrabold">"{corr.corrected}"</td>
                                <td className="px-5 py-4 text-slate-600 font-medium leading-normal">{corr.explanation}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Tips and Advice columns */}
                  <div className="grid md:grid-cols-3 gap-6 border-t border-slate-100 pt-8">
                    {/* Vocabulary Suggestions */}
                    <div className="space-y-3 p-5 border border-slate-100 rounded-3xl bg-slate-50/40 shadow-xs">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center border-b border-slate-200/60 pb-2">
                        💡 Vocabulary Upgrades
                      </h4>
                      <ul className="space-y-2 text-xs font-semibold text-slate-600 leading-relaxed list-disc pl-4">
                        {assessmentResult.feedback.vocabularySuggestions.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Pronunciation Tips */}
                    <div className="space-y-3 p-5 border border-slate-100 rounded-3xl bg-slate-50/40 shadow-xs">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center border-b border-slate-200/60 pb-2">
                        🗣️ Pronunciation Tips
                      </h4>
                      <ul className="space-y-2 text-xs font-semibold text-slate-600 leading-relaxed list-disc pl-4">
                        {assessmentResult.feedback.pronunciationTips.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Fluency Tips */}
                    <div className="space-y-3 p-5 border border-slate-100 rounded-3xl bg-slate-50/40 shadow-xs">
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center border-b border-slate-200/60 pb-2">
                        📈 Fluency & Linkers
                      </h4>
                      <ul className="space-y-2 text-xs font-semibold text-slate-600 leading-relaxed list-disc pl-4">
                        {assessmentResult.feedback.fluencyTips.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Model Answer study guide */}
                  {assessmentResult.feedback.modelAnswerImprovements && (
                    <div className="border-2 border-indigo-100 rounded-3xl pt-6 pb-6 px-6 bg-indigo-50/30 space-y-3">
                      <h4 className="text-sm font-black text-indigo-900 uppercase tracking-widest flex items-center">
                        <Sparkles className="w-4 h-4 mr-1.5 text-indigo-600" /> Suggested Study Model Answer
                      </h4>
                      <p className="text-xs text-indigo-950 italic leading-relaxed bg-white border border-indigo-150 p-4 rounded-2xl shadow-inner font-extrabold">
                        "{assessmentResult.feedback.modelAnswerImprovements}"
                      </p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        *Study the pacing and vocabulary of this template to enhance your coherence score.
                      </p>
                    </div>
                  )}

                  {/* Transcripts review panel */}
                  <div className="border-t border-slate-100 pt-8 space-y-4">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
                      <FileText className="w-4.5 h-4.5 mr-1.5 text-indigo-600" /> Speech Transcripts & Audio Review
                    </h4>
                    
                    <div className="space-y-4">
                      {/* Part 1 Transcripts */}
                      <div className="border border-slate-150 rounded-2xl p-4 md:p-6 space-y-3 bg-slate-50/30">
                        <h5 className="text-xs font-black text-indigo-700 uppercase tracking-widest">Part 1 General Questions</h5>
                        <div className="space-y-4 divide-y divide-slate-100">
                          {part1Answers.map((ans, idx) => (
                            <div key={idx} className="pt-3 first:pt-0 space-y-1">
                              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Q: {ans.questionText}</p>
                              <p className="text-xs italic text-slate-800 bg-white p-3 rounded-xl border border-slate-150 leading-normal font-medium">
                                "{ans.transcript}"
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Part 2A Transcripts */}
                      <div className="border border-slate-150 rounded-2xl p-4 md:p-6 space-y-3 bg-slate-50/30">
                        <div className="flex justify-between items-center border-b border-slate-150 pb-2">
                          <h5 className="text-xs font-black text-indigo-700 uppercase tracking-widest">Part 2A Individual Long Turn</h5>
                          <span className="text-[10px] bg-slate-200/80 text-slate-600 px-3 py-1 rounded-full font-bold uppercase tracking-wider">Topic: {part2ASelectedTopic?.title}</span>
                        </div>
                        <p className="text-xs italic text-slate-800 bg-white p-4 rounded-xl border border-slate-150 leading-relaxed font-medium">
                          "{part2ATranscript || "(No response recorded)"}"
                        </p>
                      </div>

                      {/* Part 2B Transcripts */}
                      <div className="border border-slate-150 rounded-2xl p-4 md:p-6 space-y-3 bg-slate-50/30">
                        <div className="flex justify-between items-center border-b border-slate-150 pb-2">
                          <h5 className="text-xs font-black text-indigo-700 uppercase tracking-widest">Part 2B Extended Speaking</h5>
                          <span className="text-[10px] bg-slate-200/80 text-slate-600 px-3 py-1 rounded-full font-bold uppercase tracking-wider">Option: {part2BSelectedSubtopic?.title}</span>
                        </div>
                        <p className="text-xs italic text-slate-800 bg-white p-4 rounded-xl border border-slate-150 leading-relaxed font-medium">
                          "{part2BTranscript || "(No response recorded)"}"
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-xl text-center space-y-4">
                  <AlertCircle className="w-12 h-12 text-indigo-600 mx-auto" />
                  <h3 className="text-lg font-black text-slate-800 italic">No Active Result Available</h3>
                  <p className="text-slate-500 text-xs font-semibold">Please proceed through the speaking steps and submit for an examiner assessment.</p>
                  <button onClick={resetPractice} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest px-5 py-2.5 rounded-xl transition cursor-pointer">
                    Start New Session
                  </button>
                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/80 py-6 px-4 text-center text-xs text-slate-400 no-print">
        <div className="max-w-7xl mx-auto space-y-1">
          <p>© {new Date().getFullYear()} MPAK English Speaking Practice. Designed for Form 5 Malaysian Students.</p>
          <p>Aligned with CEFR High A2 Level assessment guidelines.</p>
        </div>
      </footer>

      {/* PRINT-ONLY SECURE NATIVE PDF LAYOUT */}
      {assessmentResult && (
        <div className="hidden print:block print-only p-8 bg-white font-sans text-black leading-relaxed">
          <div className="text-center space-y-2 border-b-2 border-black pb-4">
            <h1 className="text-2xl font-bold tracking-tight uppercase">MPAK Form 5 English Speaking Practice Report</h1>
            <p className="text-xs font-semibold">Malaysian Vocational Pathway CEFR English Assessment</p>
            <p className="text-xs">Generated on: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border border-black p-4 bg-slate-50/20">
            <div>
              <p className="text-xs font-bold">Student Name:</p>
              <p className="text-sm font-semibold">{studentName || "N/A"}</p>
            </div>
            <div>
              <p className="text-xs font-bold">Total Grade:</p>
              <p className="text-sm font-semibold">{assessmentResult.scores.total} / 20 ({assessmentResult.band})</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Criteria Breakdown</h2>
            <ul className="text-xs space-y-1 pl-4 list-disc">
              <li>Communicative Competence (Fluency & Coherence): {assessmentResult.scores.communicative} / 5</li>
              <li>Grammar Accuracy: {assessmentResult.scores.grammar} / 5</li>
              <li>Vocabulary Range: {assessmentResult.scores.vocabulary} / 5</li>
              <li>Overall Performance & Clarity: {assessmentResult.scores.overall} / 5</li>
            </ul>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Strengths</h2>
            <ul className="text-xs space-y-1 pl-4 list-disc">
              {assessmentResult.feedback.strengths.map((str, idx) => (
                <li key={idx}>{str}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Areas for Improvement</h2>
            <ul className="text-xs space-y-1 pl-4 list-disc">
              {assessmentResult.feedback.areasForImprovement.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {assessmentResult.feedback.grammarCorrections && assessmentResult.feedback.grammarCorrections.length > 0 && (
            <div className="mt-6 space-y-4 page-break-before-always">
              <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Personalized Grammar Review</h2>
              <table className="min-w-full text-xs divide-y divide-black border border-black">
                <thead className="bg-slate-100 font-bold text-left">
                  <tr>
                    <th className="px-3 py-2 border-r border-black">Your Transcription</th>
                    <th className="px-3 py-2 border-r border-black">Correct English</th>
                    <th className="px-3 py-2">Rule Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  {assessmentResult.feedback.grammarCorrections.map((corr, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 border-r border-black italic">"{corr.original}"</td>
                      <td className="px-3 py-2 border-r border-black font-bold">"{corr.corrected}"</td>
                      <td className="px-3 py-2">{corr.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Vocabulary Suggestions</h2>
            <ul className="text-xs space-y-1 pl-4 list-disc">
              {assessmentResult.feedback.vocabularySuggestions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Suggested Model Study Answer</h2>
            <p className="text-xs italic bg-slate-50 p-3 border border-black border-dashed">
              "{assessmentResult.feedback.modelAnswerImprovements}"
            </p>
          </div>

          <div className="mt-6 space-y-4 page-break-inside-avoid">
            <h2 className="text-sm font-bold uppercase border-b border-black pb-1">Transcripts Review</h2>
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-bold">Part 1 Questions Transcripts:</p>
                {part1Answers.map((ans, idx) => (
                  <p key={idx} className="pl-4 mt-1">
                    <strong>Q: {ans.questionText}</strong><br />
                    A: "{ans.transcript}"
                  </p>
                ))}
              </div>
              <div className="mt-3">
                <p className="font-bold">Part 2A Individual Long Turn (Topic: {part2ASelectedTopic?.title}):</p>
                <p className="pl-4 italic">"{part2ATranscript || "(No response)"}"</p>
              </div>
              <div className="mt-3">
                <p className="font-bold">Part 2B Extended Task (Option: {part2BSelectedSubtopic?.title}):</p>
                <p className="pl-4 italic">"{part2BTranscript || "(No response)"}"</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

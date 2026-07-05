export interface Topic {
  id: string;
  title: string;
  prompts: string[];
}

export interface SubTopic {
  id: string;
  title: string;
  prompts: string[];
}

export interface Question {
  id: number;
  text: string;
}

export interface Part1Answer {
  questionId: number;
  questionText: string;
  transcript: string;
  audioBlobBase64?: string; // Optional raw audio if needed, or we'll store local blob URL for playback
  audioUrl?: string; // Client-side playback URL
}

export interface Part2AAnswer {
  topicId: string;
  topicTitle: string;
  transcript: string;
  audioUrl?: string;
}

export interface Part2BAnswer {
  subTopicId: string;
  subTopicTitle: string;
  transcript: string;
  audioUrl?: string;
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface AssessmentResult {
  studentName: string;
  scores: {
    communicative: number;
    grammar: number;
    vocabulary: number;
    overall: number;
    total: number;
  };
  band: 'Excellent' | 'Good' | 'Satisfactory' | 'Needs Improvement';
  feedback: {
    strengths: string[];
    areasForImprovement: string[];
    grammarCorrections: GrammarCorrection[];
    vocabularySuggestions: string[];
    pronunciationTips: string[];
    fluencyTips: string[];
    modelAnswerImprovements: string;
  };
}

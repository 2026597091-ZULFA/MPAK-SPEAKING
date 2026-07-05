import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API health check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// AI Speaking Assessment Proxy Endpoint
app.post("/api/assess", async (req: Request, res: Response) => {
  try {
    const { studentName, part1Answers, part2AAnswer, part2BAnswer } = req.body;

    if (!studentName) {
      res.status(400).json({ error: "Student name is required" });
      return;
    }

    // Prepare full text context for Gemini
    const part1Summary = part1Answers
      .map((ans: any) => `Q: ${ans.questionText}\nA: "${ans.transcript || "[No speech detected]"}"`)
      .join("\n\n");

    const part2ASummary = `Topic: ${part2AAnswer.topicTitle}\nSpeech Transcript:\n"${part2AAnswer.transcript || "[No speech detected]"}"`;
    const part2BSummary = `Sub-Topic: ${part2BAnswer.subTopicTitle}\nSpeech Transcript:\n"${part2BAnswer.transcript || "[No speech detected]"}"`;

    const prompt = `
You are an official English Speaking Examiner for Malaysian MPAK (Mata Pelajaran Aliran Vokasional) Form 5.
Evaluate the speaking assessment of student: "${studentName}".

Malaysian MPAK students are preparing for their Form 5 English Speaking Assessment (aligned with CEFR level High A2). 
The grading must be encouraging, supportive, and educational. Keep the language in feedback simple, clear, and direct so it is easily understandable for high A2/B1 learners.

Evaluate the following transcripts recorded during their practice test:

====================================================
PART 1: GENERAL QUESTIONS (Short Q&A)
====================================================
${part1Summary}

====================================================
PART 2A: INDIVIDUAL LONG TURN (1 Minute speaking)
====================================================
${part2ASummary}

====================================================
PART 2B: EXTENDED SPEAKING TASK (1.5 Minutes speaking)
====================================================
${part2BSummary}

====================================================
ASSESSMENT CRITERIA & INSTRUCTIONS
====================================================
Score each category out of 5 marks based on the following guidelines:

1. Communicative Competence (1-5 marks):
   - 5: Outstanding. Speaks fluently with very minor hesitation. Ideas are fully relevant.
   - 3-4: Good/Satisfactory. Can keep going and maintain simple speech, though with some hesitations.
   - 1-2: Needs Improvement. Struggles to maintain speech, long pauses, or highly repetitive.

2. Grammar (1-5 marks):
   - 5: Outstanding. Excellent tense accuracy, minor mistakes that do not affect understanding.
   - 3-4: Good/Satisfactory. Simple structures are mostly correct. Some errors in subject-verb agreement or past tenses.
   - 1-2: Needs Improvement. Frequent errors in basic sentence structures that make it hard to understand.

3. Vocabulary (1-5 marks):
   - 5: Outstanding. Wide vocabulary related to the topic. Good word choices.
   - 3-4: Good/Satisfactory. Sufficient vocabulary to talk about the topic. Some repetitive words.
   - 1-2: Needs Improvement. Very limited vocabulary, struggles to find the right words.

4. Overall Performance (1-5 marks):
   - 5: Outstanding. Clear pronunciation, tasks fully fulfilled with high confidence.
   - 3-4: Good/Satisfactory. Reasonable clarity, mostly answers the prompts, modest confidence.
   - 1-2: Needs Improvement. Hard to understand, did not answer the prompts.

Calculate the Total Score out of 20.
Assign the Performance Band:
* 17-20: Excellent
* 13-16: Good
* 9-12: Satisfactory
* 0-8: Needs Improvement

Provide detailed feedback, including:
- 2-3 key strengths (keep sentences short and simple)
- 2-3 areas for improvement (positive and educational)
- Grammar corrections: Find actual mistakes in their transcripts (especially in the Part 2A/2B long turns) and provide the original, the correct way, and a simple A2-friendly explanation.
- Vocabulary suggestions: Recommend 3-4 simple yet advanced or topic-specific words to replace basic ones they used (e.g., using "beneficial" instead of "good", "relaxing" instead of "nice").
- Pronunciation and Fluency tips targeted to common Malaysian student habits (e.g. pronouncing silent letters, using transition words like "besides", "moreover", "on the other hand" rather than "and then").
- A model answer: A short, simple 2-3 sentence model answer based on their Part 2A topic that they could study to improve.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scores: {
              type: Type.OBJECT,
              properties: {
                communicative: { type: Type.INTEGER, description: "Score out of 5" },
                grammar: { type: Type.INTEGER, description: "Score out of 5" },
                vocabulary: { type: Type.INTEGER, description: "Score out of 5" },
                overall: { type: Type.INTEGER, description: "Score out of 5" },
                total: { type: Type.INTEGER, description: "Sum of scores (out of 20)" }
              },
              required: ["communicative", "grammar", "vocabulary", "overall", "total"]
            },
            band: { type: Type.STRING, description: "Excellent, Good, Satisfactory, or Needs Improvement" },
            feedback: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 strengths"
                },
                areasForImprovement: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 areas for improvement"
                },
                grammarCorrections: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      original: { type: Type.STRING },
                      corrected: { type: Type.STRING },
                      explanation: { type: Type.STRING }
                    },
                    required: ["original", "corrected", "explanation"]
                  },
                  description: "2-3 corrections"
                },
                vocabularySuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3-4 suggestions"
                },
                pronunciationTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 tips"
                },
                fluencyTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 tips"
                },
                modelAnswerImprovements: {
                  type: Type.STRING,
                  description: "A short, simple model answer"
                }
              },
              required: ["strengths", "areasForImprovement", "grammarCorrections", "vocabularySuggestions", "pronunciationTips", "fluencyTips", "modelAnswerImprovements"]
            }
          },
          required: ["scores", "band", "feedback"]
        }
      }
    });

    const text = response.text || "{}";
    const assessmentResult = JSON.parse(text);

    res.json(assessmentResult);
  } catch (err: any) {
    console.error("AI Assessment Error:", err);
    res.status(500).json({ error: "Failed to generate AI assessment. Please try again." });
  }
});

// Setup Vite development server or production static serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback for client routes in Express v4
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

setupServer();

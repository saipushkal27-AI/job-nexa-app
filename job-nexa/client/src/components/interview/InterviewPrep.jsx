import React, { useState, useEffect } from 'react';
import {
  Award, CheckCircle2, AlertCircle, ArrowRight,
  Sparkles, RefreshCw, Lightbulb
} from 'lucide-react';
import {
  getInterviewQuestions, evaluateInterviewAnswer, saveInterviewSession
} from '../../utils/api.js';

export default function InterviewPrep() {
  const [selectedTrack, setSelectedTrack] = useState('swe');
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [selectedTrack]);

  const fetchQuestions = async () => {
    setLoading(true);
    setErrorMsg('');
    setEvaluation(null);
    setUserAnswer('');
    setShowModelAnswer(false);
    setSessionCompleted(false);
    setCurrentIndex(0);
    try {
      const res = await getInterviewQuestions({ track: selectedTrack });
      if (res.questions?.length > 0) setQuestions(res.questions);
    } catch (err) {
      setErrorMsg('Failed to load interview questions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentQ = questions[currentIndex];

  const handleEvaluate = async () => {
    if (!userAnswer.trim() || !currentQ) return;
    setEvaluating(true);
    setErrorMsg('');
    try {
      const res = await evaluateInterviewAnswer({
        question: currentQ,
        userAnswer,
        track: selectedTrack
      });
      if (res.evaluation) setEvaluation(res.evaluation);
    } catch (err) {
      setErrorMsg('Evaluation failed: ' + err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer('');
      setEvaluation(null);
      setShowModelAnswer(false);
    } else {
      setSessionCompleted(true);
      await saveInterviewSession({
        role: 'IT Professional',
        track: selectedTrack,
        completedQuestions: questions.length,
        totalScore: evaluation?.score || 85
      }).catch(() => {});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'swe', label: 'Software Engineering & Coding' },
          { id: 'ai', label: 'AI, ML & Data' },
          { id: 'hr', label: 'Behavioral & Fresher HR (STAR)' }
        ].map(track => (
          <button
            key={track.id}
            type="button"
            onClick={() => setSelectedTrack(track.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedTrack === track.id ? 'btn-royal' : 'btn-secondary'
            }`}
          >
            {track.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl badge-error text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="premium-card rounded-2xl p-10 text-center premium-text-muted">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#315EF4]" />
          <p className="text-xs font-semibold">Loading IT interview questions...</p>
        </div>
      ) : !sessionCompleted && currentQ ? (
        <div className="premium-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold uppercase premium-text-muted">
                Question {currentIndex + 1} of {questions.length} • {currentQ.category}
              </span>
              <span className="badge-brand px-2.5 py-0.5 rounded-full font-bold text-[10px]">
                {currentQ.difficulty || 'Standard'}
              </span>
            </div>
            <h2 className="text-lg font-bold premium-text-primary">{currentQ.question}</h2>
          </div>

          <textarea
            rows={5}
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Write your structured answer..."
            className="w-full text-xs sm:text-sm p-4 rounded-xl premium-input leading-relaxed"
          />

          <div
            className="flex flex-wrap justify-between items-center gap-3 pt-2"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setShowModelAnswer(!showModelAnswer)}
              className="text-xs font-bold premium-text-link hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-[#E9A23B]" />
              {showModelAnswer ? 'Hide Reference Answer' : 'View Reference Answer'}
            </button>

            <button
              type="button"
              onClick={handleEvaluate}
              disabled={evaluating || !userAnswer.trim()}
              className="px-5 py-2.5 btn-royal text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-40"
            >
              {evaluating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{evaluating ? 'Evaluating...' : 'Evaluate Answer'}</span>
            </button>
          </div>

          {showModelAnswer && (
            <div className="badge-warning p-4 rounded-xl text-xs space-y-1">
              <strong className="block">Reference Answer:</strong>
              <p>{currentQ.modelAnswer}</p>
            </div>
          )}

          {evaluation && (
            <div className="premium-subtle p-5 rounded-xl space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <strong className="premium-text-primary text-base">Score: {evaluation.score} / 100</strong>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-2 btn-royal rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'Finish'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl badge-success">
                  <strong className="flex items-center gap-1 mb-1"><CheckCircle2 className="w-3.5 h-3.5" /> Strengths</strong>
                  <ul className="list-disc ml-4 space-y-0.5">
                    {(evaluation.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="p-3 rounded-xl badge-warning">
                  <strong className="flex items-center gap-1 mb-1"><AlertCircle className="w-3.5 h-3.5" /> Improvements</strong>
                  <ul className="list-disc ml-4 space-y-0.5">
                    {(evaluation.improvements || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="premium-card rounded-2xl p-10 text-center space-y-3">
          <Award className="w-10 h-10 text-[#16A36A] mx-auto" />
          <h3 className="text-base font-bold premium-text-primary">Mock Session Completed</h3>
          <button type="button" onClick={fetchQuestions} className="px-4 py-2 btn-royal rounded-xl text-xs font-bold cursor-pointer">
            Restart Practice
          </button>
        </div>
      )}
    </div>
  );
}

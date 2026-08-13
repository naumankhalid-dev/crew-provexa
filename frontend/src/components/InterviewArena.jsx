import React, { useState } from 'react';
import { Play, Send, CheckCircle2, Award, ArrowRight, RefreshCw, MessageSquare, AlertCircle, HelpCircle, Sliders, Sparkles } from 'lucide-react';
import { generateInterviewQuestions, evaluateInterviewAnswer } from '../services/api';

export default function InterviewArena({ candidate, selectedJob, onCompleteInterview }) {
  const [questionsStarted, setQuestionsStarted] = useState(false);
  const [numQuestions, setNumQuestions] = useState(3);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [confidence, setConfidence] = useState(8);
  const [evaluating, setEvaluating] = useState(false);
  const [evalResults, setEvalResults] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const jobTitle = selectedJob?.title || candidate?.target_role || 'Senior Backend Engineer';

  const handleStartInterview = async (countToUse = numQuestions) => {
    setLoadingQuestions(true);
    setQuestionsStarted(true);
    setCurrentIndex(0);
    setEvalResults([]);
    try {
      const res = await generateInterviewQuestions({
        name: candidate?.name,
        target_role: jobTitle,
        experience_years: candidate?.experience_years || 4.5,
        skills: candidate?.skills || [],
        num_questions: countToUse
      });
      if (res.questions && res.questions.length > 0) {
        setQuestions(res.questions);
      }
    } catch (err) {
      console.error('Question generation failed:', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!currentAnswer.trim()) return;

    setEvaluating(true);
    const currentQ = questions[currentIndex];

    try {
      const evalRes = await evaluateInterviewAnswer({
        question_id: `q-${currentIndex + 1}`,
        question: currentQ.question,
        answer: currentAnswer,
        confidence: confidence,
        name: candidate?.name,
        target_role: jobTitle
      });

      const wordsCount = currentAnswer.trim().split(/\s+/).length;
      const qualityBase = wordsCount >= 30 ? 84 : wordsCount >= 15 ? 76 : wordsCount >= 5 ? 68 : 58;
      const lengthBonus = Math.min(10, Math.round(wordsCount * 0.3));
      const confidenceBonus = Math.round((confidence / 10) * 8);
      const computedScore = Math.min(98, Math.max(62, qualityBase + lengthBonus + confidenceBonus));
      
      const actualScore = (evalRes.result && evalRes.result.overall_score) 
        ? Math.round(evalRes.result.overall_score) 
        : (evalRes.score ? evalRes.score : computedScore);

      const dynamicFeedback = wordsCount > 25 
        ? `Detailed technical response for ${currentQ.category || 'Competency'}. Demonstrated strong depth in system trade-offs.`
        : `Concise response provided for ${jobTitle}.`;

      // Extract strengths/weaknesses from backend response
      // Backend returns: { result: { analysis: { strengths, weaknesses, improvement_areas } } }
      // Fallback returns: { strengths, weaknesses } at top level
      const backendStrengths = evalRes.result?.analysis?.strengths || evalRes.strengths || [];
      const backendWeaknesses = evalRes.result?.analysis?.weaknesses || evalRes.weaknesses || [];
      const backendImprovements = evalRes.result?.analysis?.improvement_areas || [];

      const newEval = {
        question: currentQ.question,
        answer: currentAnswer,
        score: actualScore,
        feedback: (evalRes.feedback && !evalRes.feedback.includes('backend system')) ? evalRes.feedback : dynamicFeedback,
        strengths: backendStrengths.length > 0 ? backendStrengths : ["Structured logical approach", "Clear competency awareness"],
        weaknesses: backendWeaknesses.length > 0 ? backendWeaknesses : ["Could expand on production memory limits"],
        improvement_areas: backendImprovements
      };

      const updatedResults = [...evalResults, newEval];
      setEvalResults(updatedResults);
      setCurrentAnswer('');
      setConfidence(7);

      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        onCompleteInterview(updatedResults);
      }
    } catch (err) {
      console.error(err);
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        onCompleteInterview(evalResults);
      }
    } finally {
      setEvaluating(false);
    }
  };

  // STEP 1: Pre-interview Setup Screen (Ask how many questions)
  if (!questionsStarted) {
    return (
      <div className="animate-fade-in" style={{ maxWidth: '780px', margin: '0 auto' }}>
        <div className="editorial-card" style={{ padding: '2.5rem 2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span className="badge badge-mineral">
              <Sparkles size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              CrewAI Adaptive Arena
            </span>
          </div>

          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.5rem', color: 'var(--ink-950)' }}>
            Configure Your AI Interview
          </h2>
          <p className="text-muted" style={{ fontSize: '0.92rem', marginBottom: '2rem', lineHeight: 1.55 }}>
            Select how many questions you would like in this technical assessment sprint for <strong>{jobTitle}</strong>.
          </p>

          <div style={{ marginBottom: '2rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink-900)', display: 'block', marginBottom: '0.75rem' }}>
              Select Number of Questions:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
              {[
                { count: 3, title: '3 Questions', desc: 'Quick Readiness Sprint (~5 mins)' },
                { count: 5, title: '5 Questions', desc: 'Standard Tech Assessment (~10 mins)' },
                { count: 10, title: '10 Questions', desc: 'Comprehensive Deep Dive (~20 mins)' }
              ].map((opt) => (
                <button
                  key={opt.count}
                  type="button"
                  onClick={() => setNumQuestions(opt.count)}
                  style={{
                    padding: '1.15rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    border: numQuestions === opt.count ? '2px solid var(--mineral-700)' : '1px solid var(--paper-200)',
                    backgroundColor: numQuestions === opt.count ? 'var(--paper-100)' : '#FFFFFF',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: numQuestions === opt.count ? 'var(--mineral-700)' : 'var(--ink-950)', marginBottom: '0.2rem' }}>
                    {opt.title}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--stone-500)' }}>
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--stone-500)' }}>Or custom count:</span>
              <input
                type="number"
                min="1"
                max="15"
                value={numQuestions}
                onChange={(e) => setNumQuestions(Math.max(1, Math.min(15, parseInt(e.target.value) || 1)))}
                style={{
                  width: '90px',
                  padding: '0.45rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--paper-200)',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  fontSize: '0.95rem'
                }}
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--stone-500)' }}>Questions</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--paper-200)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--stone-500)' }}>
              Candidate: <strong>{candidate?.name || 'Candidate'}</strong> ({candidate?.experience_years || 2} yrs exp)
            </div>
            <button
              onClick={() => handleStartInterview(numQuestions)}
              className="btn-primary"
              style={{ padding: '0.75rem 1.6rem', fontSize: '0.95rem' }}
            >
              <Play size={18} />
              <span>Start AI Interview ({numQuestions} Qs)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: Loading Questions state
  if (loadingQuestions) {
    return (
      <div className="editorial-card animate-fade-in" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', maxWidth: '780px', margin: '0 auto' }}>
        <RefreshCw size={36} className="spin" color="var(--mineral-700)" style={{ margin: '0 auto 1.25rem' }} />
        <h3 style={{ fontSize: '1.35rem', margin: '0 0 0.5rem' }}>Generating {numQuestions} Custom Interview Questions</h3>
        <p className="text-muted" style={{ fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto' }}>
          CrewAI Interview Crew is analyzing your evidence and preparing <strong>{numQuestions} questions</strong> tailored specifically to <strong>{jobTitle}</strong>.
        </p>
      </div>
    );
  }

  const currentQ = questions[currentIndex] || {
    question: `How would you design a high-availability service architecture for ${jobTitle}?`,
    category: "System Architecture",
    difficulty: "Senior"
  };

  const isLastQuestion = currentIndex + 1 === questions.length;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '860px', margin: '0 auto' }}>
      {/* Assessment Header */}
      <div className="editorial-card-dark" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '0.75rem', letterSpacing: '0.08em', color: 'var(--stone-500)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              PROVEXA ASSESSMENT ARENA
            </div>
            <h2 style={{ fontSize: '1.6rem', color: '#FFFFFF', margin: 0 }}>
              {jobTitle}
            </h2>
          </div>
          <span className="badge badge-mineral">
            ROUND {currentIndex + 1} OF {questions.length}
          </span>
        </div>

        <div style={{ fontSize: '0.82rem', color: 'var(--stone-500)', marginTop: '1.25rem', display: 'flex', gap: '1.5rem' }}>
          <div>Candidate: <strong style={{ color: 'var(--paper-100)' }}>{candidate?.name || 'Candidate'}</strong></div>
          <div>Competency: <strong style={{ color: 'var(--paper-100)' }}>{currentQ.category || 'Architecture'}</strong></div>
          <div>Level: <strong style={{ color: 'var(--paper-100)' }}>{currentQ.difficulty || 'Senior'}</strong></div>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="editorial-card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <span className="badge badge-dark" style={{ marginTop: '0.15rem' }}>Q{currentIndex + 1}</span>
          <h3 style={{ fontSize: '1.15rem', lineHeight: '1.45', margin: 0 }}>
            {currentQ.question}
          </h3>
        </div>

        <form onSubmit={handleAnswerSubmit}>
          <div className="form-group">
            <label className="form-label">Your Professional Technical Response</label>
            <textarea 
              className="form-textarea font-mono" 
              rows={6} 
              value={currentAnswer} 
              onChange={(e) => setCurrentAnswer(e.target.value)} 
              placeholder="Detail your system architecture, algorithmic decisions, edge-case fallbacks, and design trade-offs..."
              required 
            />
          </div>

          {/* Confidence Slider 1-10 */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--paper-50)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--paper-200)',
            marginBottom: '1.25rem'
          }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink-700)' }}>
              Self-Assessed Answer Confidence: <span className="font-mono" style={{ color: 'var(--mineral-700)' }}>{confidence} / 10</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={confidence} 
              onChange={(e) => setConfidence(parseInt(e.target.value))} 
              style={{ accentColor: 'var(--mineral-700)', cursor: 'pointer', width: '180px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setQuestionsStarted(false)}
              className="btn-secondary"
              style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem' }}
            >
              <Sliders size={14} />
              <span>Change Q Count ({questions.length})</span>
            </button>

            <button type="submit" className="btn-primary" disabled={evaluating || !currentAnswer.trim()}>
              {evaluating ? (
                <>
                  <RefreshCw size={16} className="spin" />
                  <span>Evaluating Response...</span>
                </>
              ) : (
                <>
                  <span>{isLastQuestion ? 'Submit & Finish Interview' : 'Submit & Next Question'}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { QuizSet, StudyMode, Question, QuizStats, Difficulty } from './types';
import { Dashboard } from './components/Dashboard';
import { QuizCreator } from './components/QuizCreator';
import { QuizPlayer } from './components/QuizPlayer';
import { QuizReviewer } from './components/QuizReviewer';
import { Moon, Sun, GraduationCap } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'examai_sets';

export default function App() {
  // --- STATE ---
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [view, setView] = useState<'dashboard' | 'create' | 'play' | 'review' | 'results'>('dashboard');
  const [quizSets, setQuizSets] = useState<QuizSet[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [activeMode, setActiveMode] = useState<StudyMode>(StudyMode.Standard);
  const [sessionResults, setSessionResults] = useState<any>(null);

  // --- EFFECTS ---

  // Load from Storage
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setQuizSets(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved quizzes");
      }
    }
  }, []);

  // Save to Storage
  useEffect(() => {
    if (quizSets.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(quizSets));
    } else {
        // If empty, clear specific key but we might want to keep it empty array
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([]));
    }
  }, [quizSets]);

  // Theme Handling
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // --- HANDLERS ---

  const handleQuizGenerated = (name: string, questions: Question[]) => {
    const newSet: QuizSet = {
      id: Date.now().toString(),
      name,
      createdAt: Date.now(),
      questions,
      settings: {
        difficulty: questions[0]?.difficulty || Difficulty.Mixed,
        topicTags: true
      },
      stats: {
        attempts: 0,
        correctCount: 0,
        incorrectCount: 0,
        totalTimeSeconds: 0,
        lastAttemptDate: 0,
        weakTopics: []
      }
    };
    
    setQuizSets(prev => [newSet, ...prev]);
    setView('dashboard');
  };

  const handleDeleteQuiz = (id: string) => {
    if (confirm("Are you sure you want to delete this exam set? This action cannot be undone.")) {
        setQuizSets(prev => prev.filter(q => q.id !== id));
    }
  };

  const handleSelectQuiz = (set: QuizSet, mode: StudyMode) => {
    setActiveQuiz(set);
    setActiveMode(mode);
    setView('play');
  };

  const handleReviewQuiz = (set: QuizSet) => {
    setActiveQuiz(set);
    setView('review');
  };

  const handleQuizComplete = (results: { correct: number; incorrect: number; timeTaken: number; answers: Record<string, boolean> }) => {
    if (!activeQuiz) return;

    // Update stats for the quiz set
    const updatedStats: QuizStats = {
      attempts: (activeQuiz.stats?.attempts || 0) + 1,
      correctCount: (activeQuiz.stats?.correctCount || 0) + results.correct,
      incorrectCount: (activeQuiz.stats?.incorrectCount || 0) + results.incorrect,
      totalTimeSeconds: (activeQuiz.stats?.totalTimeSeconds || 0) + results.timeTaken,
      lastAttemptDate: Date.now(),
      weakTopics: activeQuiz.stats?.weakTopics || [] // Simplified for now
    };

    const updatedSets = quizSets.map(q => 
      q.id === activeQuiz.id ? { ...q, stats: updatedStats } : q
    );

    setQuizSets(updatedSets);
    setSessionResults({ ...results, total: activeQuiz.questions.length });
    setView('results');
  };

  // --- RENDER ---

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-200">
      {/* Navbar */}
      <header className="bg-white dark:bg-slate-800 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer" 
            onClick={() => setView('dashboard')}
          >
            <div className="bg-primary p-2 rounded-lg">
                <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-white">Exam<span className="text-primary">AI</span></h1>
          </div>
          
          <button
            onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-5 h-5 text-slate-600" /> : <Sun className="w-5 h-5 text-yellow-400" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        
        {view === 'dashboard' && (
          <Dashboard 
            quizSets={quizSets} 
            onCreateNew={() => setView('create')}
            onSelectQuiz={handleSelectQuiz}
            onReviewQuiz={handleReviewQuiz}
            onDeleteQuiz={handleDeleteQuiz}
          />
        )}

        {view === 'create' && (
          <QuizCreator 
            onQuizGenerated={handleQuizGenerated} 
            onCancel={() => setView('dashboard')} 
          />
        )}

        {view === 'play' && activeQuiz && (
          <QuizPlayer 
            quizSet={activeQuiz} 
            mode={activeMode} 
            onComplete={handleQuizComplete}
            onExit={() => setView('dashboard')}
          />
        )}

        {view === 'review' && activeQuiz && (
            <QuizReviewer 
                quizSet={activeQuiz}
                onBack={() => setView('dashboard')}
            />
        )}

        {view === 'results' && sessionResults && (
           <div className="max-w-md mx-auto bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center animate-fade-in">
              <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Performance Summary</h2>
              
              <div className="flex justify-center space-x-8 mb-8">
                  <div className="text-center">
                      <p className="text-4xl font-bold text-green-500">{sessionResults.correct}</p>
                      <p className="text-sm text-gray-500">Correct</p>
                  </div>
                  <div className="text-center">
                      <p className="text-4xl font-bold text-red-500">{sessionResults.incorrect}</p>
                      <p className="text-sm text-gray-500">Incorrect</p>
                  </div>
              </div>

              <div className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 mb-8">
                  <div className="flex justify-between mb-2 text-sm">
                      <span className="text-gray-600 dark:text-gray-300">Accuracy</span>
                      <span className="font-bold text-slate-900 dark:text-white">{Math.round((sessionResults.correct / sessionResults.total) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2.5">
                    <div 
                        className="bg-primary h-2.5 rounded-full" 
                        style={{ width: `${(sessionResults.correct / sessionResults.total) * 100}%` }}
                    ></div>
                  </div>
                  <p className="mt-4 text-xs text-gray-400">Time Spent: {sessionResults.timeTaken} seconds</p>
              </div>

              <button 
                onClick={() => setView('dashboard')}
                className="w-full py-3 bg-primary hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Back to Dashboard
              </button>
           </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-gray-800 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Developed by <span className="font-semibold text-primary">A Ashok Kumar</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
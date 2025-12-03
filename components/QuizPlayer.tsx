import React, { useState, useEffect, useCallback } from 'react';
import { QuizSet, StudyMode, Question } from '../types';
import { CheckCircle, XCircle, ArrowRight, RotateCcw, HelpCircle, BookOpen, Clock } from 'lucide-react';

interface QuizPlayerProps {
  quizSet: QuizSet;
  mode: StudyMode;
  onComplete: (stats: { correct: number; incorrect: number; timeTaken: number; answers: Record<string, boolean> }) => void;
  onExit: () => void;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({ quizSet, mode, onComplete, onExit }) => {
  // State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({}); // questionId -> isCorrect
  const [startTime] = useState(Date.now());
  const [flipped, setFlipped] = useState(false); // For Flashcard mode

  // Adaptive Mode: Filter questions if needed (simplified for frontend demo)
  // In a real app, this would dynamically pick based on previous user stats.
  const [activeQuestions] = useState<Question[]>(() => {
    if (mode === StudyMode.Adaptive) {
        // Prioritize Hard questions first
        return [...quizSet.questions].sort((a, b) => 
            a.difficulty === 'Hard' ? -1 : b.difficulty === 'Hard' ? 1 : 0
        );
    }
    return quizSet.questions;
  });

  const question = activeQuestions[currentIdx];
  const isLastQuestion = currentIdx === activeQuestions.length - 1;

  // Effects for specific modes
  useEffect(() => {
    // Reset state on question change
    setSelectedOption(null);
    setIsAnswered(false);
    setShowExplanation(mode === StudyMode.Learning); // Show explanation first in Learning mode
    setFlipped(false);
  }, [currentIdx, mode]);

  const handleOptionSelect = (index: number) => {
    if (isAnswered && mode !== StudyMode.Mock) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    const isCorrect = selectedOption === question.correctAnswerIndex;
    
    // In Mock mode, we don't show feedback immediately
    if (mode === StudyMode.Mock) {
        setAnswers(prev => ({ ...prev, [question.id]: isCorrect }));
        if (isLastQuestion) {
            finishQuiz({ ...answers, [question.id]: isCorrect });
        } else {
            setCurrentIdx(prev => prev + 1);
        }
        return;
    }

    // Standard/Adaptive Mode
    setIsAnswered(true);
    setAnswers(prev => ({ ...prev, [question.id]: isCorrect }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (isLastQuestion) {
        finishQuiz(answers);
    } else {
        setCurrentIdx(prev => prev + 1);
    }
  };

  const finishQuiz = (finalAnswers: Record<string, boolean>) => {
    const correctCount = Object.values(finalAnswers).filter(v => v).length;
    const incorrectCount = Object.values(finalAnswers).filter(v => !v).length;
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    onComplete({ correct: correctCount, incorrect: incorrectCount, timeTaken, answers: finalAnswers });
  };

  // --- RENDER MODES ---

  // 1. FLASHCARD MODE
  if (mode === StudyMode.Flashcard) {
    return (
        <div className="max-w-xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-full flex justify-between items-center mb-6">
                 <span className="text-gray-500 font-medium">Card {currentIdx + 1} / {activeQuestions.length}</span>
                 <button onClick={onExit} className="text-sm text-red-500 hover:underline">Exit</button>
            </div>
            
            <div 
                className={`w-full h-96 relative cursor-pointer perspective-1000 group`}
                onClick={() => setFlipped(!flipped)}
            >
                <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${flipped ? 'rotate-y-180' : ''}`}>
                    {/* Front */}
                    <div className="absolute backface-hidden w-full h-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 border border-gray-200 dark:border-gray-700">
                        <p className="text-sm text-primary uppercase font-bold tracking-wider mb-4">Question</p>
                        <h3 className="text-xl md:text-2xl font-semibold text-center text-slate-800 dark:text-white">{question.text}</h3>
                        <p className="mt-8 text-gray-400 text-sm flex items-center"><RotateCcw className="w-4 h-4 mr-2"/> Click to Flip</p>
                    </div>

                    {/* Back */}
                    <div className="absolute backface-hidden rotate-y-180 w-full h-full bg-blue-600 text-white rounded-2xl shadow-xl flex flex-col items-center justify-center p-8">
                         <p className="text-sm text-blue-200 uppercase font-bold tracking-wider mb-4">Answer</p>
                         <div className="text-2xl font-bold text-center mb-4">
                            {question.options[question.correctAnswerIndex]}
                         </div>
                         <div className="text-blue-100 text-center text-sm leading-relaxed overflow-y-auto max-h-[150px]">
                            {question.explanation}
                         </div>
                    </div>
                </div>
            </div>

            <div className="flex space-x-4 mt-8">
                <button 
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx(prev => prev - 1)}
                    className="px-6 py-2 rounded-full bg-gray-200 dark:bg-slate-700 disabled:opacity-50"
                >
                    Previous
                </button>
                <button 
                    onClick={handleNext}
                    className="px-6 py-2 rounded-full bg-primary text-white"
                >
                    {isLastQuestion ? 'Finish' : 'Next Card'}
                </button>
            </div>
        </div>
    );
  }

  // 2. STANDARD / LEARNING / MOCK / ADAPTIVE MODE
  return (
    <div className="max-w-3xl mx-auto">
        {/* Header Progress */}
        <div className="mb-6 flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm">
            <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-primary font-bold">
                    {currentIdx + 1}
                </div>
                <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{mode} Mode</h3>
                    <p className="text-xs text-gray-400">Question {currentIdx + 1} of {activeQuestions.length}</p>
                </div>
            </div>
            {mode === StudyMode.Mock && (
               <div className="flex items-center text-orange-500 font-mono bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-md">
                   <Clock className="w-4 h-4 mr-2" />
                   Mock Exam
               </div>
            )}
            <button onClick={onExit} className="text-sm text-gray-400 hover:text-red-500 transition-colors">Quit</button>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700">
            {/* Learning Mode Pre-Explanation */}
            {mode === StudyMode.Learning && !isAnswered && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 border-b border-blue-100 dark:border-blue-800">
                    <h4 className="flex items-center text-blue-700 dark:text-blue-300 font-semibold mb-2">
                        <BookOpen className="w-5 h-5 mr-2"/> Study Note
                    </h4>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {question.explanation}
                    </p>
                </div>
            )}

            <div className="p-6 md:p-8">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-6 leading-relaxed">
                    {question.text}
                </h2>

                <div className="space-y-3">
                    {question.options.map((opt, idx) => {
                        let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ";
                        
                        if (mode === StudyMode.Mock) {
                            // In Mock, just show selected state
                            btnClass += selectedOption === idx 
                                ? "border-primary bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500" 
                                : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-slate-500";
                        } else if (isAnswered) {
                            // In Standard, show Correct/Incorrect immediately
                            if (idx === question.correctAnswerIndex) {
                                btnClass += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300";
                            } else if (selectedOption === idx) {
                                btnClass += "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300";
                            } else {
                                btnClass += "border-gray-200 dark:border-gray-700 opacity-50";
                            }
                        } else {
                            // Default state
                            btnClass += selectedOption === idx 
                                ? "border-primary bg-blue-50 dark:bg-blue-900/20" 
                                : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-700";
                        }

                        return (
                            <button 
                                key={idx}
                                onClick={() => handleOptionSelect(idx)}
                                className={btnClass}
                                disabled={isAnswered && mode !== StudyMode.Mock}
                            >
                                <span className="flex items-center">
                                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-4 ${
                                        selectedOption === idx || (isAnswered && idx === question.correctAnswerIndex) 
                                        ? 'bg-white/20' 
                                        : 'bg-gray-100 dark:bg-slate-700 text-gray-500'
                                    }`}>
                                        {String.fromCharCode(65 + idx)}
                                    </span>
                                    <span className="dark:text-slate-200">{opt}</span>
                                </span>
                                {isAnswered && mode !== StudyMode.Mock && idx === question.correctAnswerIndex && <CheckCircle className="w-6 h-6 text-green-600" />}
                                {isAnswered && mode !== StudyMode.Mock && selectedOption === idx && idx !== question.correctAnswerIndex && <XCircle className="w-6 h-6 text-red-600" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Explanation & Next Button Area */}
            {isAnswered && mode !== StudyMode.Mock && (
                <div className="bg-gray-50 dark:bg-slate-900/50 p-6 border-t border-gray-100 dark:border-gray-700 animate-fade-in">
                    <div className="flex items-start mb-6">
                        <HelpCircle className="w-6 h-6 text-primary mr-3 flex-shrink-0 mt-1" />
                        <div>
                            <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Explanation</h4>
                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{question.explanation}</p>
                        </div>
                    </div>
                </div>
            )}
            
            <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                {!isAnswered && mode !== StudyMode.Mock ? (
                     <button 
                        onClick={handleSubmitAnswer}
                        disabled={selectedOption === null}
                        className="px-8 py-3 bg-primary hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                     >
                        Submit Answer
                     </button>
                ) : (
                    <button 
                        onClick={handleNext}
                        className="px-8 py-3 bg-slate-800 hover:bg-slate-900 dark:bg-white dark:text-slate-900 dark:hover:bg-gray-200 text-white font-semibold rounded-lg shadow-lg flex items-center transition-all"
                    >
                        {isLastQuestion ? 'View Results' : 'Next Question'}
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </button>
                )}
            </div>
        </div>
    </div>
  );
};

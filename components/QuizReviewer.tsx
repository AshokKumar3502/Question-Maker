import React from 'react';
import { QuizSet } from '../types';
import { ArrowLeft, CheckCircle, BookOpen } from 'lucide-react';

interface QuizReviewerProps {
  quizSet: QuizSet;
  onBack: () => void;
}

export const QuizReviewer: React.FC<QuizReviewerProps> = ({ quizSet, onBack }) => {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <div className="sticky top-16 z-30 bg-gray-50 dark:bg-slate-900 pt-4 pb-6 mb-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
            <button
            onClick={onBack}
            className="flex items-center text-gray-600 dark:text-gray-300 hover:text-primary transition-colors font-medium"
            >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
            </button>
            <div className="text-right">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">{quizSet.name}</h2>
                <p className="text-sm text-gray-500">{quizSet.questions.length} Questions • Review Mode</p>
            </div>
        </div>
      </div>

      <div className="space-y-6">
        {quizSet.questions.map((q, index) => (
          <div key={q.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-4">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-primary font-bold rounded-full flex items-center justify-center text-sm mt-1">
                {index + 1}
              </span>
              <div className="flex-grow">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 leading-relaxed">{q.text}</h3>

                <div className="grid grid-cols-1 gap-2 mb-6">
                  {q.options.map((opt, i) => {
                    const isCorrect = i === q.correctAnswerIndex;
                    return (
                        <div
                        key={i}
                        className={`p-3 rounded-lg border flex items-center justify-between ${
                            isCorrect
                            ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                            : 'bg-white border-gray-100 dark:bg-slate-800 dark:border-gray-700'
                        }`}
                        >
                        <div className="flex items-center">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 ${
                                isCorrect 
                                ? 'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-100' 
                                : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400'
                            }`}>
                                {String.fromCharCode(65 + i)}
                            </span>
                            <span className={`text-sm ${isCorrect ? 'font-medium text-green-900 dark:text-green-100' : 'text-gray-600 dark:text-gray-300'}`}>
                                {opt}
                            </span>
                        </div>
                        {isCorrect && <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />}
                        </div>
                    );
                  })}
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-bold text-blue-700 dark:text-blue-300">Explanation</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed opacity-90">{q.explanation}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
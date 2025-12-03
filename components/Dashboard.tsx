import React from 'react';
import { QuizSet, StudyMode } from '../types';
import { PlusCircle, BookOpen, Layers, Trash2, Brain, Clock, Eye, PlayCircle, FileText } from 'lucide-react';

interface DashboardProps {
  quizSets: QuizSet[];
  onCreateNew: () => void;
  onSelectQuiz: (set: QuizSet, mode: StudyMode) => void;
  onReviewQuiz: (set: QuizSet) => void;
  onDeleteQuiz: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ quizSets, onCreateNew, onSelectQuiz, onReviewQuiz, onDeleteQuiz }) => {
  
  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Action Area */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
        <div>
            <h2 className="text-3xl font-bold mb-2">My Exam Sets</h2>
            <p className="text-blue-100">Manage, review, and retake your generated questions.</p>
        </div>
        <button 
            onClick={onCreateNew}
            className="mt-6 md:mt-0 px-6 py-3 bg-white text-blue-700 hover:bg-blue-50 font-bold rounded-lg shadow-md transition-all flex items-center"
        >
            <PlusCircle className="w-5 h-5 mr-2" />
            Create New Set
        </button>
      </div>

      {/* Quiz Sets List */}
      <div>
        {quizSets.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                <div className="w-20 h-20 bg-gray-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Layers className="w-10 h-10 text-gray-300 dark:text-gray-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200 mb-2">No Question Sets Yet</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">Upload a document or paste text to generate your first AI-powered exam set.</p>
                <button 
                    onClick={onCreateNew}
                    className="text-primary font-medium hover:underline"
                >
                    Start Generating Now
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizSets.map(set => (
                <div key={set.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all flex flex-col relative group">
                <button 
                    onClick={() => onDeleteQuiz(set.id)}
                    className="absolute top-4 right-4 text-gray-300 hover:text-red-500 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover:opacity-100"
                    title="Delete Set"
                >
                    <Trash2 className="w-5 h-5" />
                </button>

                <div className="p-6 pb-4 flex-grow">
                    <div className="flex items-center space-x-2 text-xs font-bold text-primary mb-3 uppercase tracking-wider">
                        <span className="bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">{set.settings.difficulty}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500 dark:text-gray-400">{new Date(set.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-xl text-slate-800 dark:text-white mb-2 line-clamp-2" title={set.name}>{set.name}</h4>
                    <p className="text-sm text-gray-500 flex items-center">
                        <FileText className="w-4 h-4 mr-1"/> {set.questions.length} Questions
                    </p>
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-3 bg-gray-50 dark:bg-slate-800/50 rounded-b-xl">
                    <button 
                        onClick={() => onReviewQuiz(set)}
                        className="col-span-2 flex items-center justify-center py-2.5 px-3 bg-white dark:bg-slate-700 border border-gray-200 dark:border-gray-600 text-slate-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 text-sm font-semibold transition-colors"
                    >
                        <Eye className="w-4 h-4 mr-2" />
                        Review Content
                    </button>
                    
                    <button 
                        onClick={() => onSelectQuiz(set, StudyMode.Standard)}
                        className="flex items-center justify-center py-2.5 px-3 bg-primary text-white rounded-lg hover:bg-blue-700 shadow-sm text-sm font-semibold transition-colors"
                    >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Retake
                    </button>
                    
                    <button 
                        onClick={() => onSelectQuiz(set, StudyMode.Flashcard)}
                        className="flex items-center justify-center py-2.5 px-3 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 text-sm font-semibold transition-colors"
                    >
                        <Layers className="w-4 h-4 mr-2" />
                        Cards
                    </button>
                </div>
                </div>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};
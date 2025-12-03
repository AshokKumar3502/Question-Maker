import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react';
import { GenerationConfig, Difficulty, Question } from '../types';
import { generateQuizFromContent } from '../services/geminiService';

interface QuizCreatorProps {
  onQuizGenerated: (name: string, questions: Question[]) => void;
  onCancel: () => void;
}

export const QuizCreator: React.FC<QuizCreatorProps> = ({ onQuizGenerated, onCancel }) => {
  const [mode, setMode] = useState<'upload' | 'text'>('upload');
  const [textInput, setTextInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [quizName, setQuizName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [config, setConfig] = useState<GenerationConfig>({
    questionCount: 10,
    difficulty: Difficulty.Mixed,
    optionCount: 4,
    includeMarks: true,
    pageRange: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      if (!quizName) {
        setQuizName(e.target.files[0].name.split('.')[0] + " Quiz");
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:application/pdf;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!quizName) {
      setError("Please provide a name for this quiz set.");
      return;
    }
    if (mode === 'upload' && !file) {
      setError("Please select a file.");
      return;
    }
    if (mode === 'text' && !textInput.trim()) {
      setError("Please paste some text.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      let questions: Question[] = [];

      if (mode === 'upload' && file) {
        const base64 = await fileToBase64(file);
        questions = await generateQuizFromContent(base64, file.type, null, config);
      } else {
        questions = await generateQuizFromContent(null, null, textInput, config);
      }

      onQuizGenerated(quizName, questions);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 md:p-8 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Create New Exam Set</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {/* Input Mode Switch */}
      <div className="flex mb-6 border-b border-gray-200 dark:border-gray-700">
        <button
          className={`pb-2 px-4 font-medium transition-colors ${mode === 'upload' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
          onClick={() => setMode('upload')}
        >
          Upload File
        </button>
        <button
          className={`pb-2 px-4 font-medium transition-colors ${mode === 'text' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
          onClick={() => setMode('text')}
        >
          Paste Text
        </button>
      </div>

      {/* Input Area */}
      <div className="mb-6 min-h-[150px]">
        {mode === 'upload' ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors flex flex-col items-center justify-center h-48"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".pdf,.txt,.docx,.csv,.xlsx,.md"
            />
            {file ? (
              <>
                <FileText className="w-10 h-10 text-primary mb-2" />
                <p className="font-medium text-slate-700 dark:text-slate-200">{file.name}</p>
                <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
              </>
            ) : (
              <>
                <Upload className="w-10 h-10 text-gray-400 mb-2" />
                <p className="font-medium text-slate-700 dark:text-slate-200">Click to upload document</p>
                <p className="text-sm text-gray-500 mt-1">PDF, DOCX, TXT, CSV (Max 10MB)</p>
              </>
            )}
          </div>
        ) : (
          <textarea
            className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-slate-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:outline-none resize-none"
            placeholder="Paste your study material here (up to 1M lines)..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
          />
        )}
      </div>

      {/* Configuration Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Set Name</label>
          <input
            type="text"
            value={quizName}
            onChange={(e) => setQuizName(e.target.value)}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white"
            placeholder="e.g. Biology Ch. 3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Number of Questions</label>
          <input
            type="number"
            min="1"
            max="100"
            value={config.questionCount}
            onChange={(e) => setConfig({...config, questionCount: parseInt(e.target.value) || 10})}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Difficulty</label>
          <select
            value={config.difficulty}
            onChange={(e) => setConfig({...config, difficulty: e.target.value as Difficulty})}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white"
          >
            {Object.values(Difficulty).map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Options per Question</label>
          <select
            value={config.optionCount}
            onChange={(e) => setConfig({...config, optionCount: parseInt(e.target.value)})}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white"
          >
            <option value="2">2 (True/False style)</option>
            <option value="3">3</option>
            <option value="4">4 (Standard)</option>
            <option value="5">5</option>
          </select>
        </div>
        
        {mode === 'upload' && file?.type.includes('pdf') && (
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Page Range (Optional)</label>
                <input
                    type="text"
                    placeholder="e.g. 1-10, 25-30"
                    value={config.pageRange || ''}
                    onChange={(e) => setConfig({...config, pageRange: e.target.value})}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 dark:text-white"
                />
            </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={onCancel}
          disabled={isGenerating}
          className="px-6 py-2 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={isGenerating}
          className="px-6 py-2 bg-primary hover:bg-blue-700 text-white font-medium rounded-lg shadow-md transition-all flex items-center disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Exam'
          )}
        </button>
      </div>
    </div>
  );
};

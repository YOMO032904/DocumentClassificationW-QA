'use client'; 

import { useState, FormEvent } from 'react';
// FIX: Adding back the required Lucide icons for visual design and loading states
import { Send, Zap, FileCheck, Loader2, CheckCircle, XCircle, HelpCircle, Sparkles } from 'lucide-react'; 

// Define the shape of the data we expect back from our API
interface ResultData {
  success: boolean;
  classification: string;
  answer: string;
  message?: string; // For error messages
}

export default function DocumentQASystem() {
  const [documentText, setDocumentText] = useState('');
  const [userQuestion, setUserQuestion] = useState('');
  const [result, setResult] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Function to handle form submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    // Basic client-side validation
    if (!documentText || !userQuestion) {
      setError('Please provide both document text and a question.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/classify-and-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ documentText, userQuestion }),
      });

      // Ensure the content type is JSON before parsing
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(`Server returned non-JSON content. Status: ${response.status}. Response start: ${text.substring(0, 50)}`);
      }


      const data: ResultData = await response.json();

      if (!response.ok || !data.success) {
        // Handle API errors (e.g., 400 or 500 status codes)
        throw new Error(data.message || 'An unknown error occurred on the server.');
      }

      setResult(data);

    } catch (err: any) {
      // Handle network errors or thrown errors
      setError(err.message || 'Failed to connect to the analysis service.');
    } finally {
      setLoading(false);
    }
  };

  // FIX: Restore the handleReset function, which was missing in the snippet
  const handleReset = () => {
    setDocumentText('');
    setUserQuestion('');
    setResult(null);
    setError(null);
    setLoading(false);
  };


  return (
    // Outer container with clean, professional background
    <div className="min-h-screen py-12" style={{background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)'}}>
        <main className="container mx-auto p-4 max-w-6xl">

            {/* --- HEADER / HERO SECTION (Styled Card) --- */}
            <header className="text-center mb-10 py-8 bg-white rounded-2xl shadow-lg border-t-2 border-indigo-500">
                <div className="flex justify-center items-center mb-3">
                    {/* Icon for visual flair */}
                    <Sparkles className="h-8 w-8 text-indigo-600 mr-3" />
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                        Document Classification & QA System 
                    </h1>
                </div>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto px-4">
                    Enter a document and ask a natural language question. The system will first classify the text, then provide a targeted answer using an NLP Question Answering model.
                </p>
            </header>


            <div className="grid grid-cols-1 lg:grid-cols-7 gap-8">
                
                {/* --- INPUT FORM (Left Column: 4/7 width) --- */}
                <div className="lg:col-span-4">
                    <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-lg shadow-md border border-gray-100 overflow-hidden">
                        
                        {/* Section Title */}
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200 flex items-center gap-3">
                            <FileCheck className="h-6 w-6 text-indigo-600" />
                            Document Input
                        </h2>

                        {/* Document Text Input */}
                        <div className="gradient-bg-primary rounded-md p-3 space-y-2">
                            <label htmlFor="documentText" className="block text-md font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <FileCheck size={18} className="text-indigo-600" />
                                1. Document Text (Context)
                            </label>
                            <textarea
                                id="documentText"
                                rows={8}
                                value={documentText}
                                onChange={(e) => setDocumentText(e.target.value)}
                                className="w-full border-none rounded-md shadow-sm p-3 text-sm text-gray-800 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-indigo-400 focus:bg-white transition duration-200 ease-in-out resize-none"
                                placeholder="Paste your HR policy, legal contract, or technical manual here..."
                                required
                            />
                        </div>

                        {/* Question Input */}
                        <div className="gradient-bg-warning rounded-md p-3 space-y-2">
                            <label htmlFor="userQuestion" className="block text-md font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <HelpCircle size={18} className="text-orange-600" />
                                2. Your Question
                            </label>
                            <input
                                type="text"
                                id="userQuestion"
                                value={userQuestion}
                                onChange={(e) => setUserQuestion(e.target.value)}
                                className="w-full border-none rounded-md shadow-sm p-3 text-sm text-gray-800 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-orange-400 focus:bg-white transition duration-200 ease-in-out"
                                placeholder="e.g., What is the annual vacation allowance?"
                                required
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 py-2.5 px-3 rounded-md shadow-sm text-white font-semibold text-sm tracking-wider transition duration-200 ease-in-out flex items-center justify-center ${
                                    loading
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500'
                                }`}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center">
                                        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Analyzing Document...
                                    </span>
                                ) : (
                                    'Classify and Get Answer'
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="py-2.5 px-3 bg-white border border-gray-200 text-gray-700 text-sm rounded-md shadow-sm hover:bg-gray-50 hover:border-gray-300 transition duration-200 ease-in-out flex items-center justify-center font-medium"
                            >
                                <Send className="h-4 w-4 mr-2" />
                                Reset
                            </button>
                        </div>
                    </form>

                    {/* Error Box */}
                    {error && (
                        <div className="mt-6 p-4 bg-red-100 border border-red-400 text-red-800 rounded-xl flex items-center shadow-md">
                            <XCircle className="h-5 w-5 mr-3" />
                            <p className="font-semibold">{error}</p>
                        </div>
                    )}
                </div>
                
                {/* --- RESULTS DISPLAY (Right Column: 3/7 width) --- */}
                <div className="lg:col-span-3">
                    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100/80 hover:border-gray-200 transition h-full">
                        <h2 className="text-2xl font-extrabold text-indigo-800 mb-4 border-b pb-3 flex items-center">
                            <CheckCircle className="h-6 w-6 mr-2 text-green-500" />
                            Analysis Results
                        </h2>
                        
                        {/* Placeholder/Loading State */}
                        {!result && !loading && (
                            <div className="text-gray-500 italic text-center py-10">
                                Submit a document to initiate the NLP workflow.
                            </div>
                        )}

                        {/* Result State */}
                        {result && (
                            <div className="space-y-4 animate-fade-in-up">
                                {/* Classification Step */}
                                <div className="gradient-bg-primary rounded-lg p-4 border-l-4 border-indigo-500">
                                    <p className="text-gray-600 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1">
                                        <FileCheck size={14} className="text-indigo-600" />
                                        Document Classification
                                    </p>
                                    <p className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-indigo-700 bg-clip-text text-transparent tracking-wider">
                                        {result.classification}
                                    </p>
                                </div>
                                
                                {/* QA Step */}
                                <div className="gradient-bg-success rounded-lg p-4 border-l-4 border-emerald-500">
                                    <p className="text-gray-600 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1">
                                        <CheckCircle size={14} className="text-emerald-600" />
                                        Extracted Answer
                                    </p>
                                    <p className="text-lg font-bold text-gray-900 leading-relaxed">
                                        {result.answer}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    </div>
  );
}
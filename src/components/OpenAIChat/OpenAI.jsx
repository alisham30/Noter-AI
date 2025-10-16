import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../supabaseClient';
import './NotesStyles.css';

// Get OpenAI API key from environment variables (Vite uses import.meta.env)
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const OpenAI = () => {
  const { user } = useAuth();
  const { filename } = useParams();
  const navigate = useNavigate();
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [transcriptionText, setTranscriptionText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (filename) {
      fetchTranscriptionText(filename);
    }
  }, [filename]);

  const fetchTranscriptionText = async (transcriptionFilename) => {
    try {
      if (!user) {
        setError('Please login to access transcriptions');
        return;
      }

      setLoading(true);
      
      // Download the transcription file
      const { data, error } = await supabase
        .storage
        .from('summarized-text')
        .download(`${user.id}/${transcriptionFilename}`);

      if (error) {
        console.error('Error fetching transcription:', error.message);
        setError(`Error fetching transcription: ${error.message}`);
        setLoading(false);
        return;
      }

      const text = await data.text();
      setTranscriptionText(text);
      
      // Automatically generate notes when transcription is loaded
      await generateNotes(text);
    } catch (err) {
      console.error('Error in fetchTranscriptionText:', err);
      setError(`Error: ${err.message}`);
      setLoading(false);
    }
  };

  const generateNotes = async (text) => {
    try {
      if (!text) {
        setError('No transcription text available');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      const prompt = `
You're a brilliant student writing detailed, easy-to-understand handwritten-style notes for your friend who missed a lecture.

      📚 Your tone: Friendly, clear, and helpful — like you're explaining concepts to a friend.
      
      🎯 Your goals:
- Break down complex concepts into simple terms.
- Explain *why* each topic is important and how it connects to real-world scenarios.
- Add relatable examples, analogies, or step-by-step walkthroughs.
      - Avoid technical jargon unless necessary, and explain such terms when used.
      - Use Markdown formatting: headings (#, ##), **bold**, bullet points (-), and line breaks.
      
      ✨ Extra Features:
      - If the topic involves math or formulas, use LaTeX syntax inside $$ for display math and $ for inline math. Example:
        $$E = mc^2$$
      
      - You can include short tips, definitions, or highlight sections like:
        > 💡 *Tip:* Always close your tags in HTML.
      
      💡 Example of how a short section might look:
      
      ## CPU vs GPU
      
      - **CPU (Central Processing Unit):** Good for sequential tasks.
      - **GPU (Graphics Processing Unit):** Optimized for parallel processing.

Here’s the lecture transcription:
"""
${text}
"""

      Now, generate clean, structured, student-friendly notes in Markdown format and dont behave like an AI assistant.
`;

      console.log('Sending request to OpenAI...');
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`OpenAI API error: ${res.status} ${errorText}`);
      }

      const data = await res.json();
      const generatedNotes = data?.choices?.[0]?.message?.content;
      
      if (!generatedNotes) {
        throw new Error('No notes generated from OpenAI');
      }
      
      setResponse(generatedNotes);
      
      // Save the notes to Supabase
      if (filename) {
        const notesFilename = filename.replace('.txt', '_notes.txt');
        await saveNotesToSupabase(notesFilename, generatedNotes);
      }
    } catch (err) {
      console.error('Error generating notes:', err);
      setError(`Failed to generate notes: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const saveNotesToSupabase = async (notesFilename, notesContent) => {
    try {
      if (!user) return;
      
      const notesPath = `${user.id}/${notesFilename}`;
      
      // Try to remove existing file if it exists
      try {
        await supabase.storage.from('notes').remove([notesPath]);
      } catch (e) {
        // Ignore errors if file doesn't exist
      }
      
      // Upload the notes
      const { error } = await supabase
        .storage
        .from('notes')
        .upload(notesPath, notesContent, {
          contentType: 'text/plain',
          upsert: true
        });

      if (error) {
        throw error;
      }
      
      console.log('Notes saved successfully to Supabase');
    } catch (err) {
      console.error('Error saving notes to Supabase:', err);
      // Don't set error state here to avoid overriding the UI with this error
      // Just log it since the notes are still displayed to the user
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">AI Notes Generator</h1>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}
      
      <button
        onClick={() => generateNotes(transcriptionText)}
        disabled={loading || !transcriptionText}
        className="px-6 py-3 bg-purple-600 text-white rounded hover:bg-purple-700 transition disabled:bg-gray-400"
      >
        {loading ? 'Generating Notes...' : 'Regenerate Notes'}
      </button>
      
      <button
        onClick={() => navigate('/history')}
        className="ml-4 px-6 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
      >
        Back to History
      </button>

      {response && (
        <div className="mt-12 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden relative">
          {/* Professional Header */}
          <div className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Study Notes</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">AI-Generated Learning Material</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(response);
                  }}
                  className="bg-white hover:bg-gray-50 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 border-2 border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md"
                  style={{ color: '#1f2937', fontWeight: '600' }}
                >
                  Copy
                </button>
                <button
                  onClick={() => {
                    const element = document.createElement('a');
                    const file = new Blob([response], { type: 'text/plain' });
                    element.href = URL.createObjectURL(file);
                    element.download = `study-notes-${new Date().toISOString().split('T')[0]}.txt`;
                    document.body.appendChild(element);
                    element.click();
                    document.body.removeChild(element);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                  style={{ color: '#ffffff', fontWeight: '600' }}
                >
                  Download
                </button>
              </div>
            </div>
          </div>

          {/* Professional Notes Content */}
          <div className="p-8">
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <div className="bg-white dark:bg-gray-800 p-8 relative">
                  <div 
                    className="notes-content text-gray-800 dark:text-gray-200 leading-relaxed"
                    dangerouslySetInnerHTML={{ 
                      __html: response
                        // Headers with beautiful styling
                        .replace(/^# (.+)$/gm, '<h1 class="text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent mb-8 mt-12 text-center relative"><span class="relative z-10 px-8 py-4">$1</span><div class="absolute inset-0 bg-gradient-to-r from-emerald-100 via-teal-100 to-cyan-100 dark:from-emerald-900/30 dark:via-teal-900/30 dark:to-cyan-900/30 rounded-2xl -m-2"></div></h1>')
                        .replace(/^## (.+)$/gm, '<h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6 mt-8 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-2xl py-4 px-6 border-l-6 border-teal-400 shadow-md relative"><span class="flex items-center gap-3"><span class="w-2 h-2 bg-teal-400 rounded-full"></span>$1</span></h2>')
                        .replace(/^### (.+)$/gm, '<h3 class="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4 mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl py-3 px-5 border-l-4 border-blue-400 shadow-sm"><span class="flex items-center gap-2"><span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>$1</span></h3>')
                        
                        // Amazing bullet points with learning-focused icons
                        .replace(/^\- (.+)$/gm, '<div class="bullet-point"><div class="bullet-icon">✨</div><div class="bullet-text">$1</div></div>')
                        .replace(/^\* (.+)$/gm, '<div class="bullet-point"><div class="bullet-icon">💡</div><div class="bullet-text">$1</div></div>')
                        
                        // Enhanced text formatting
                        .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-gray-900 dark:text-gray-100 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 px-2 py-1 rounded-lg shadow-sm border border-yellow-200 dark:border-yellow-700">$1</strong>')
                        .replace(/\*(.+?)\*/g, '<em class="italic text-gray-700 dark:text-gray-300 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 px-2 py-1 rounded">$1</em>')
                        
                        // Beautiful code blocks
                        .replace(/`(.+?)`/g, '<code class="bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 text-red-600 dark:text-red-400 px-3 py-1 rounded-lg text-sm font-mono border border-gray-300 dark:border-gray-600 shadow-sm">$1</code>')
                        
                        // Stunning blockquotes
                        .replace(/^> (.+)$/gm, '<blockquote class="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-l-4 border-blue-400 pl-6 py-4 my-6 italic text-blue-800 dark:text-blue-200 rounded-r-lg shadow-lg relative"><span class="absolute left-2 top-2 text-blue-400 text-2xl">💬</span>$1</blockquote>')
                        
                        // Code blocks with syntax highlighting
                        .replace(/```python\n([\s\S]*?)\n```/g, '<div class="bg-gray-900 text-green-400 p-4 rounded-lg my-4 font-mono text-sm overflow-x-auto border border-gray-700"><div class="text-gray-500 mb-2">🐍 Python Code:</div>$1</div>')
                        .replace(/```javascript\n([\s\S]*?)\n```/g, '<div class="bg-gray-900 text-yellow-400 p-4 rounded-lg my-4 font-mono text-sm overflow-x-auto border border-gray-700"><div class="text-gray-500 mb-2">⚡ JavaScript Code:</div>$1</div>')
                        .replace(/```\n([\s\S]*?)\n```/g, '<div class="bg-gray-900 text-gray-300 p-4 rounded-lg my-4 font-mono text-sm overflow-x-auto border border-gray-700">$1</div>')
                        
                        // Paragraphs with better spacing
                        .replace(/\n\n/g, '</p><p class="mb-6 text-gray-700 dark:text-gray-300 leading-relaxed">')
                        .replace(/^(?!<[h|d|b])(.+)$/gm, '<p class="mb-6 text-gray-700 dark:text-gray-300 leading-relaxed">$1</p>')
                        .replace(/<p class="mb-6 text-gray-700 dark:text-gray-300 leading-relaxed"><\/p>/g, '')
                        .replace(/<p class="mb-6 text-gray-700 dark:text-gray-300 leading-relaxed">(<h[1-6]|<\/h[1-6]|<d|<\/d|<b|<\/b)/g, '$1')
                        .replace(/(<\/h[1-6]|<\/d|<\/b)/g, '$1')
                    }}
                  />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpenAI;

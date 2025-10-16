import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch, FaMicrophone, FaEllipsisH, FaFileAlt, FaFileAudio } from 'react-icons/fa';
import { MdFileUpload } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import './History_css.css';
import '../components/OpenAIChat/NotesStyles.css';

const History = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [files, setFiles] = useState([]);
  const [notes, setNotes] = useState({});
  const [transcriptions, setTranscriptions] = useState({});
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [currentNote, setCurrentNote] = useState({ title: '', content: '' });

  useEffect(() => {
    if (user) {
      fetchFiles();
    }
  }, [user]);

  const fetchFiles = async () => {
    try {
      // Fetch audio files
      const { data: audioFiles, error: audioError } = await supabase
        .storage
        .from('audio-files')
        .list(user.id);

      if (audioError) throw audioError;

      // Fetch transcriptions
      const { data: textFiles, error: textError } = await supabase
        .storage
        .from('summarized-text')
        .list(user.id);

      if (textError) throw textError;

      // Fetch notes
      const { data: noteFiles, error: noteError } = await supabase
        .storage
        .from('notes')
        .list(user.id);

      if (noteError) throw noteError;

      // Create a map of transcriptions
      const transcriptionMap = {};
      textFiles?.forEach(file => {
        const audioFileName = file.name.replace('.txt', '.mp3');
        transcriptionMap[audioFileName] = file.name;
      });

      // Create a map of notes
      const notesMap = {};
      noteFiles?.forEach(file => {
        const audioFileName = file.name.replace('_notes.txt', '.mp3');
        notesMap[audioFileName] = file.name;
      });

      // Combine the data
      const processedFiles = audioFiles.map(file => ({
        id: file.id,
        name: file.name,
        uploaded: new Date(file.created_at).toLocaleString(),
        status: notesMap[file.name] 
          ? 'completed' 
          : transcriptionMap[file.name] 
            ? 'transcribed' 
            : 'pending',
        hasNotes: !!notesMap[file.name],
        notesFilename: notesMap[file.name] || null,
        transcriptionFilename: transcriptionMap[file.name] || null
      }));

      setFiles(processedFiles);
      setTranscriptions(transcriptionMap);
      setNotes(notesMap);
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  const handleClickOutside = (e) => {
    if (!e.target.closest('.dropdown-container')) {
      setActiveDropdown(null);
    }
  };

  const toggleDropdown = (fileId, e) => {
    e.stopPropagation();
    if (activeDropdown === fileId) {
      setActiveDropdown(null);
    } else {
      const button = e.currentTarget;
      const rect = button.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const dropdownHeight = 280;

      let top, left;
      left = rect.left - 230;

      if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
        top = rect.top - dropdownHeight + 10;
      } else {
        top = rect.top;
      }

      if (left < 10) {
        left = rect.right + 10;
      }

      setDropdownPosition({ top, left });
      setActiveDropdown(fileId);
    }
  };

  const handleFileSelect = (fileId) => {
    setSelectedFiles(prev => {
      if (prev.includes(fileId)) {
        return prev.filter(id => id !== fileId);
      }
      return [...prev, fileId];
    });
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === files.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(files.map(file => file.id));
    }
  };

  const handleViewNotes = async (file) => {
    try {
      if (!file.hasNotes) {
        alert('No notes available for this file.');
        return;
      }

      const { data, error } = await supabase
        .storage
        .from('notes')
        .download(`${user.id}/${file.notesFilename}`);

      if (error) throw error;

      const content = await data.text();
      setCurrentNote({
        title: file.name.replace('.mp3', ''),
        content: content
      });
      setShowNoteModal(true);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'green';
      case 'transcribed':
        return 'orange';
      case 'pending':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Notes Ready';
      case 'transcribed':
        return 'Transcribed';
      case 'pending':
        return 'Processing';
      default:
        return 'Unknown';
    }
  };

  const filteredFiles = files.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="history-container" onClick={handleClickOutside}>
      <div className="header">
        <div className="left-section">
          <h1>Recent Files</h1>
        </div>
        <div className="right-section">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="transcribe-btn" onClick={() => navigate('/transcribe')}>
            <MdFileUpload /> TRANSCRIBE FILES
          </button>
        </div>
      </div>

      <div className="files-table">
        <table>
          <thead>
            <tr>
              <th>
                {/* <input
                  type="checkbox"
                  checked={selectedFiles.length === files.length && files.length > 0}
                  onChange={handleSelectAll}
                /> */}
              </th>
              <th>Name</th>
              <th>Uploaded</th>
              <th>Status</th>
              <th>Actions</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredFiles.map(file => (
              <tr key={file.id} className={selectedFiles.includes(file.id) ? 'selected' : ''}>
                {/* <td>
                  <input
                    type="checkbox"
                    checked={selectedFiles.includes(file.id)}
                    onChange={() => handleFileSelect(file.id)}
                  />
                </td> */}
                <td>{file.name}</td>
                <td>{file.uploaded}</td>
                <td>
                  <span className={`status-badge ${getStatusColor(file.status)}`}>
                    {getStatusText(file.status)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    {file.hasNotes && (
                      <button 
                        className="action-button notes-button"
                        onClick={() => handleViewNotes(file)}
                        title="View Notes"
                      >
                        <FaFileAlt /> Notes
                      </button>
                    )}
                    {file.transcriptionFilename && !file.hasNotes && (
                      <button 
                        className="action-button generate-button"
                        onClick={() => navigate(`/notes/${file.transcriptionFilename}`)}
                        title="Generate Notes"
                      >
                        <FaFileAlt /> Generate Notes
                      </button>
                    )}
                  </div>
                </td>
                <td>
                  <button
                    className="more-options-btn"
                    onClick={(e) => toggleDropdown(file.id, e)}
                  >
                    <FaEllipsisH />
                  </button>
                  {activeDropdown === file.id && (
                    <div
                      className="dropdown-container"
                      style={{
                        position: 'fixed',
                        top: `${dropdownPosition?.top}px`,
                        left: `${dropdownPosition?.left}px`,
                      }}
                    >
                      <div className="dropdown-menu">
                        {file.hasNotes && <button onClick={() => handleViewNotes(file)}>View Notes</button>}
                        {file.transcriptionFilename && !file.hasNotes && (
                          <button onClick={() => navigate(`/notes/${file.transcriptionFilename}`)}>Generate Notes</button>
                        )}
                        <button>Download Pdf</button>
                        <button className="delete-btn">Delete</button>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNoteModal && (
        <div className="note-modal-overlay" onClick={() => setShowNoteModal(false)}>
          <div className="note-modal" onClick={(e) => e.stopPropagation()}>
            <div className="note-modal-header">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span className="text-3xl">🎉</span>
                  {currentNote.title}
                </h2>
              <button className="close-button" onClick={() => setShowNoteModal(false)}>×</button>
              </div>
            </div>
            <div className="note-modal-content">
              {/* Professional Action Bar */}
              <div className="flex justify-end gap-3 mb-6">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(currentNote.content);
                  }}
                  className="bg-white hover:bg-gray-50 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 border-2 border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md"
                  style={{ color: '#1f2937', fontWeight: '600' }}
                >
                  Copy
                </button>
                <button
                  onClick={() => {
                    const element = document.createElement('a');
                    const file = new Blob([currentNote.content], { type: 'text/plain' });
                    element.href = URL.createObjectURL(file);
                    element.download = `${currentNote.title.replace(/[^a-zA-Z0-9]/g, '_')}_notes.txt`;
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

              <div className="prose prose-lg max-w-none dark:prose-invert">
                <div className="bg-white dark:bg-gray-800 p-8 relative">
                  <div 
                    className="notes-content text-gray-800 dark:text-gray-200 leading-relaxed"
                    dangerouslySetInnerHTML={{ 
                      __html: currentNote.content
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
        </div>
      )}
    </div>
  );
};

export default History;

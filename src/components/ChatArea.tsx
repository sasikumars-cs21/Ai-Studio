import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, Share2, Trash2, Eye, EyeOff, Search, Send,
  Grid, List, Clock, Sparkles, User, Bot, Edit2, RefreshCw, X
} from 'lucide-react';
import { deleteGeneration, generateImage } from '../services/api';
import { Generation } from '../types';
import toast from 'react-hot-toast';

interface ChatAreaProps {
  generations: Generation[];
  setGenerations: React.Dispatch<React.SetStateAction<Generation[]>>;
  darkMode: boolean;
  sidebarOpen: boolean;
  selectedStyle: string;
  width: number;
  height: number;
  seed: string;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  generation?: Generation;
  timestamp: Date;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ 
  generations, 
  setGenerations, 
  darkMode,
  sidebarOpen,
  selectedStyle,
  width,
  height,
  seed
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedImage, setSelectedImage] = useState<Generation | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Convert generations to chat messages
  useEffect(() => {
    const newMessages: ChatMessage[] = [];
    
    generations.forEach((generation) => {
      // User message
      newMessages.push({
        id: `user-${generation.id}`,
        type: 'user',
        content: generation.prompt,
        timestamp: new Date(generation.createdAt),
      });
      
      // Assistant message with image
      newMessages.push({
        id: `assistant-${generation.id}`,
        type: 'assistant',
        content: `I've generated an image based on your prompt: "${generation.prompt}"`,
        generation,
        timestamp: new Date(generation.createdAt),
      });
    });
    
    setMessages(newMessages.reverse());
  }, [generations]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [prompt]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    
    try {
      const generation = await generateImage({
        prompt,
        style: selectedStyle,
        width,
        height,
        seed: seed ? parseInt(seed) : undefined,
      });
      
      setGenerations(prev => [generation, ...prev]);
      setPrompt('');
      toast.success('Image generated successfully!');
    } catch (error) {
      toast.error('Failed to generate image');
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleEdit = (messageId: string, content: string) => {
    setEditingMessage(messageId);
    setEditPrompt(content);
  };

  const handleSaveEdit = async () => {
    if (!editPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const generation = await generateImage({
        prompt: editPrompt,
        style: selectedStyle,
        width,
        height,
        seed: seed ? parseInt(seed) : undefined,
      });
      
      setGenerations(prev => [generation, ...prev]);
      setEditingMessage(null);
      setEditPrompt('');
      toast.success('Image regenerated successfully!');
    } catch (error) {
      toast.error('Failed to regenerate image');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGeneration(id);
      setGenerations(prev => prev.filter(gen => gen.id !== id));
      setDeleteConfirm(null);
      toast.success('Generation deleted');
    } catch (error) {
      toast.error('Failed to delete generation');
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success('Download started!');
    } catch (error) {
      toast.error('Failed to download image');
    }
  };

  const handleShare = async (url: string, prompt: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Generated Image',
          text: `Check out this AI generated image: "${prompt}"`,
          url: url,
        });
      } catch (error) {
        navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  const filteredMessages = messages.filter(message => 
    message.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Skeleton loader component
  const SkeletonLoader = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-start mb-6"
    >
      <div className="flex items-start space-x-3 max-w-4xl">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          darkMode ? 'bg-gray-700' : 'bg-gray-200'
        }`}>
          <Bot className={`h-4 w-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
        </div>
        <div className="flex-1">
          <div className={`inline-block p-4 rounded-2xl backdrop-blur-sm border ${
            darkMode
              ? 'bg-gray-800/50 border-gray-700 text-white'
              : 'bg-white/50 border-gray-200 text-gray-900'
          }`}>
            <div className="animate-pulse">
              <div className={`h-4 rounded mb-2 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}></div>
              <div className={`h-4 rounded w-3/4 ${darkMode ? 'bg-gray-600' : 'bg-gray-300'}`}></div>
            </div>
          </div>
          <div className="mt-4">
            <div className={`w-full max-w-lg aspect-square rounded-xl overflow-hidden ${
              darkMode ? 'bg-gray-800/50' : 'bg-gray-200/50'
            }`}>
              <div className="animate-shimmer w-full h-full"></div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Header */}
      <div className={`p-4 border-b backdrop-blur-xl ${
        darkMode 
          ? 'bg-gray-900/95 border-gray-800/50' 
          : 'bg-white/95 border-gray-200/50'
      }`}>
        <div className="flex items-center justify-between">
          <div className={`ml-${sidebarOpen ? '0' : '12'} transition-all duration-300`}>
            <h2 className={`text-xl font-bold ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              AI-powered Image Generation
            </h2>
            <p className={`text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Generate images from text prompts
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Search */}
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                placeholder="Search messages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`pl-10 pr-4 py-2 rounded-xl border backdrop-blur-sm transition-all duration-200 ${
                  darkMode 
                    ? 'bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                    : 'bg-white/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                }`}
              />
            </div>
            
            {/* View Mode Toggle */}
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-purple-500 text-white'
                    : darkMode
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-purple-500 text-white'
                    : darkMode
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {isGenerating && <SkeletonLoader />}
        
        {filteredMessages.length === 0 && !isGenerating ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Sparkles className={`h-12 w-12 mx-auto mb-4 ${
                darkMode ? 'text-gray-600' : 'text-gray-400'
              }`} />
              <h3 className={`text-lg font-medium mb-2 ${
                darkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {searchTerm ? 'No messages found' : 'Start your creative journey'}
              </h3>
              <p className={`text-sm ${
                darkMode ? 'text-gray-500' : 'text-gray-500'
              }`}>
                {searchTerm 
                  ? 'Try adjusting your search terms'
                  : 'Type a message below to generate your first image'
                }
              </p>
            </div>
          </div>
        ) : (
          filteredMessages.map((message, index) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex items-start space-x-3 max-w-4xl ${
                message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.type === 'user'
                    ? darkMode ? 'bg-purple-600' : 'bg-purple-500'
                    : darkMode ? 'bg-gray-700' : 'bg-gray-200'
                }`}>
                  {message.type === 'user' ? (
                    <User className="h-4 w-4 text-white" />
                  ) : (
                    <Bot className={`h-4 w-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
                  )}
                </div>

                {/* Message Content */}
                <div className={`flex-1 ${message.type === 'user' ? 'text-right' : ''}`}>
                  <div className={`inline-block p-4 rounded-2xl backdrop-blur-sm relative group ${
                    message.type === 'user'
                      ? 'bg-purple-600 text-white'
                      : darkMode
                        ? 'bg-gray-800/50 border border-gray-700 text-white'
                        : 'bg-white/50 border border-gray-200 text-gray-900'
                  }`}>
                    {editingMessage === message.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={editPrompt}
                          onChange={(e) => setEditPrompt(e.target.value)}
                          className={`w-full p-2 rounded-lg border resize-none ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          rows={2}
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={handleSaveEdit}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors"
                          >
                            Regenerate
                          </button>
                          <button
                            onClick={() => setEditingMessage(null)}
                            className="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm hover:bg-gray-600 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm leading-relaxed">{message.content}</p>
                        
                        {/* Edit button for user messages */}
                        {message.type === 'user' && (
                          <button
                            onClick={() => handleEdit(message.id, message.content)}
                            className="absolute -right-2 -top-2 p-1.5 bg-gray-600 hover:bg-gray-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        )}
                      </>
                    )}
                  </div>

                  {/* Generated Image */}
                  {message.generation && (
                    <div className={`mt-4 ${message.type === 'user' ? 'flex justify-end' : ''}`}>
                      <div className={`relative group cursor-pointer backdrop-blur-sm rounded-xl border overflow-hidden ${
                        darkMode 
                          ? 'bg-gray-800/30 border-gray-700/50 hover:border-gray-600/50' 
                          : 'bg-white/30 border-gray-200/50 hover:border-gray-300/50'
                      }`}>
                        <img
                          src={message.generation.url}
                          alt={message.generation.prompt}
                          className="w-full max-w-lg h-auto rounded-xl cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
                          onClick={() => setSelectedImage(message.generation!)}
                        />
                        
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl flex items-center justify-center space-x-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(message.generation!);
                            }}
                            className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(
                                message.generation!.url,
                                `ai-image-${message.generation!.id}.png`
                              );
                            }}
                            className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                          >
                            <Download className="h-5 w-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShare(message.generation!.url, message.generation!.prompt);
                            }}
                            className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                          >
                            <Share2 className="h-5 w-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirm(message.generation!.id);
                            }}
                            className="p-3 bg-red-500/20 backdrop-blur-sm rounded-full text-white hover:bg-red-500/30 transition-colors"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Image Info */}
                        <div className={`absolute bottom-3 left-3 right-3 p-3 rounded-lg backdrop-blur-sm ${
                          darkMode ? 'bg-black/50' : 'bg-white/50'
                        }`}>
                          <div className={`flex items-center justify-between text-sm ${
                            darkMode ? 'text-white' : 'text-gray-900'
                          }`}>
                            <span className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{new Date(message.generation.createdAt).toLocaleDateString()}</span>
                            </span>
                            <span className="capitalize">{message.generation.style}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Timestamp */}
                  <div className={`mt-2 text-xs ${
                    darkMode ? 'text-gray-500' : 'text-gray-400'
                  } ${message.type === 'user' ? 'text-right' : ''}`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Area */}
      <div className={`p-4 border-t backdrop-blur-xl ${
        darkMode 
          ? 'bg-gray-900/95 border-gray-800/50' 
          : 'bg-white/95 border-gray-200/50'
      }`}>
        <div className="max-w-4xl mx-auto">
          <div className={`flex items-end space-x-3 p-3 rounded-2xl backdrop-blur-sm border ${
            darkMode 
              ? 'bg-gray-800/50 border-gray-700/50' 
              : 'bg-white/50 border-gray-300/50'
          }`}>
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe the image you want to generate..."
                className={`w-full resize-none border-none outline-none bg-transparent text-sm leading-relaxed max-h-32 ${
                  darkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
                }`}
                rows={1}
                disabled={isGenerating}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className={`p-2 rounded-xl transition-all duration-200 ${
                !prompt.trim() || isGenerating
                  ? darkMode 
                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 hover:scale-105'
              }`}
            >
              {isGenerating ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
          
          {/* Generation Status */}
          {isGenerating && (
            <div className={`mt-2 text-center text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              <div className="flex items-center justify-center space-x-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Generating your image...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedImage.url}
                alt={selectedImage.prompt}
                className="w-full h-auto"
              />
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors"
              >
                <EyeOff className="h-5 w-5" />
              </button>
              
              {/* Image Info */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <h3 className="text-white font-medium mb-2">{selectedImage.prompt}</h3>
                <div className="flex items-center justify-between text-sm text-gray-300">
                  <span>{selectedImage.width}x{selectedImage.height}</span>
                  <span className="capitalize">{selectedImage.style}</span>
                  <span>{new Date(selectedImage.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative max-w-md w-full p-6 rounded-2xl backdrop-blur-xl border ${
                darkMode 
                  ? 'bg-gray-800/90 border-gray-700/50' 
                  : 'bg-white/90 border-gray-200/50'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  Delete Image
                </h3>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className={`p-1 rounded-lg transition-colors ${
                    darkMode 
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700/50' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
                  }`}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <p className={`text-sm mb-6 ${
                darkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Are you sure you want to delete this generated image? This action cannot be undone.
              </p>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className={`flex-1 px-4 py-2 rounded-xl border transition-colors ${
                    darkMode 
                      ? 'border-gray-600 text-gray-300 hover:bg-gray-700/50' 
                      : 'border-gray-300 text-gray-700 hover:bg-gray-100/50'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wand2, Download, Share2, RefreshCw, Settings, Eye, Sparkles, 
  TrendingUp, Clock, Lightbulb, Grid, List 
} from 'lucide-react';
import { generateImage } from '../services/api';
import { Generation, StyleOption } from '../types';
import toast from 'react-hot-toast';

interface ImageGeneratorProps {
  onGenerate: (generation: Generation) => void;
  generations: Generation[];
  darkMode: boolean;
}

type StyleCategory = 'trending' | 'photographic' | 'artistic' | 'digital' | 'cinematic' | 'fantasy' | 'architecture' | 'fashion' | 'nature' | 'abstract';

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ 
  onGenerate, 
  generations,
  darkMode 
}) => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('flux-realism');
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [seed, setSeed] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<StyleCategory>('trending');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Load prompt history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('promptHistory');
    if (savedHistory) {
      setPromptHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save prompt to history
  const savePromptToHistory = (newPrompt: string) => {
    if (newPrompt.trim() && !promptHistory.includes(newPrompt)) {
      const updatedHistory = [newPrompt, ...promptHistory.slice(0, 9)]; // Keep last 10
      setPromptHistory(updatedHistory);
      localStorage.setItem('promptHistory', JSON.stringify(updatedHistory));
    }
  };

  const promptSuggestions = [
    "A futuristic city with neon lights at night, cyberpunk style",
    "Majestic mountain landscape at golden hour, photorealistic",
    "Abstract geometric patterns in vibrant colors",
    "Portrait of a wise old wizard with magical aura",
    "Serene Japanese garden with cherry blossoms",
    "Steampunk airship floating above Victorian city",
    "Underwater coral reef with tropical fish",
    "Modern minimalist architecture with glass and steel",
    "Fantasy dragon soaring through cloudy skies",
    "Vintage car on empty desert highway at sunset"
  ];

  const styleCategories: Record<StyleCategory, StyleOption[]> = {
    trending: [
      { id: 'flux-realism', name: 'Flux Realism', description: 'Ultra-realistic AI photography', category: 'trending' },
      { id: 'midjourney-v6', name: 'Midjourney Style', description: 'Popular AI art aesthetic', category: 'trending' },
      { id: 'stable-diffusion-xl', name: 'SDXL Quality', description: 'High-quality detailed images', category: 'trending' },
      { id: 'dalle-3', name: 'DALL-E 3 Style', description: 'Creative and coherent compositions', category: 'trending' },
      { id: 'leonardo-ai', name: 'Leonardo AI', description: 'Artistic and refined style', category: 'trending' },
      { id: 'firefly', name: 'Adobe Firefly', description: 'Commercial-ready quality', category: 'trending' },
      { id: 'playground-v2', name: 'Playground V2', description: 'Vibrant and detailed', category: 'trending' },
      { id: 'kandinsky', name: 'Kandinsky', description: 'Artistic interpretation', category: 'trending' },
    ],
    photographic: [
      { id: 'photorealistic', name: 'Photorealistic', description: 'Ultra-realistic photography', category: 'photographic' },
      { id: 'portrait', name: 'Portrait', description: 'Professional portrait style', category: 'photographic' },
      { id: 'landscape', name: 'Landscape', description: 'Natural landscape photography', category: 'photographic' },
      { id: 'macro', name: 'Macro', description: 'Close-up detailed shots', category: 'photographic' },
      { id: 'street', name: 'Street', description: 'Urban street photography', category: 'photographic' },
      { id: 'vintage', name: 'Vintage', description: 'Retro film photography', category: 'photographic' },
      { id: 'black-white', name: 'Black & White', description: 'Monochrome photography', category: 'photographic' },
      { id: 'golden-hour', name: 'Golden Hour', description: 'Warm sunset lighting', category: 'photographic' },
      { id: 'blue-hour', name: 'Blue Hour', description: 'Twilight atmospheric shots', category: 'photographic' },
      { id: 'long-exposure', name: 'Long Exposure', description: 'Motion blur effects', category: 'photographic' },
    ],
    artistic: [
      { id: 'oil-painting', name: 'Oil Painting', description: 'Classical oil painting style', category: 'artistic' },
      { id: 'watercolor', name: 'Watercolor', description: 'Soft watercolor painting', category: 'artistic' },
      { id: 'acrylic', name: 'Acrylic', description: 'Bold acrylic painting', category: 'artistic' },
      { id: 'sketch', name: 'Sketch', description: 'Pencil sketch artwork', category: 'artistic' },
      { id: 'charcoal', name: 'Charcoal', description: 'Dramatic charcoal drawing', category: 'artistic' },
      { id: 'pastel', name: 'Pastel', description: 'Soft pastel colors', category: 'artistic' },
      { id: 'impressionist', name: 'Impressionist', description: 'Impressionist painting style', category: 'artistic' },
      { id: 'expressionist', name: 'Expressionist', description: 'Emotional expressionist art', category: 'artistic' },
      { id: 'cubist', name: 'Cubist', description: 'Geometric cubist style', category: 'artistic' },
      { id: 'pop-art', name: 'Pop Art', description: 'Bold pop art style', category: 'artistic' },
      { id: 'art-nouveau', name: 'Art Nouveau', description: 'Elegant art nouveau style', category: 'artistic' },
      { id: 'art-deco', name: 'Art Deco', description: 'Geometric art deco design', category: 'artistic' },
    ],
    digital: [
      { id: 'digital-art', name: 'Digital Art', description: 'Modern digital artwork', category: 'digital' },
      { id: 'cyberpunk', name: 'Cyberpunk', description: 'Futuristic neon aesthetic', category: 'digital' },
      { id: 'synthwave', name: 'Synthwave', description: 'Retro-futuristic neon style', category: 'digital' },
      { id: 'vaporwave', name: 'Vaporwave', description: 'Nostalgic 80s aesthetic', category: 'digital' },
      { id: 'anime', name: 'Anime', description: 'Japanese anime style', category: 'digital' },
      { id: 'manga', name: 'Manga', description: 'Japanese manga style', category: 'digital' },
      { id: '3d-render', name: '3D Render', description: 'Photorealistic 3D rendering', category: 'digital' },
      { id: 'low-poly', name: 'Low Poly', description: 'Geometric low-poly style', category: 'digital' },
      { id: 'pixel-art', name: 'Pixel Art', description: 'Retro pixel art style', category: 'digital' },
      { id: 'vector', name: 'Vector', description: 'Clean vector illustration', category: 'digital' },
      { id: 'isometric', name: 'Isometric', description: '3D isometric perspective', category: 'digital' },
      { id: 'minimalist', name: 'Minimalist', description: 'Clean minimal design', category: 'digital' },
    ],
    cinematic: [
      { id: 'cinematic', name: 'Cinematic', description: 'Movie-like cinematography', category: 'cinematic' },
      { id: 'noir', name: 'Film Noir', description: 'Classic noir atmosphere', category: 'cinematic' },
      { id: 'sci-fi', name: 'Sci-Fi', description: 'Science fiction aesthetic', category: 'cinematic' },
      { id: 'thriller', name: 'Thriller', description: 'Suspenseful thriller mood', category: 'cinematic' },
      { id: 'western', name: 'Western', description: 'Classic western film style', category: 'cinematic' },
      { id: 'action', name: 'Action', description: 'Dynamic action sequences', category: 'cinematic' },
      { id: 'drama', name: 'Drama', description: 'Emotional dramatic lighting', category: 'cinematic' },
      { id: 'comedy', name: 'Comedy', description: 'Bright comedic style', category: 'cinematic' },
      { id: 'horror', name: 'Horror', description: 'Dark horror atmosphere', category: 'cinematic' },
      { id: 'romance', name: 'Romance', description: 'Soft romantic cinematography', category: 'cinematic' },
    ],
    fantasy: [
      { id: 'fantasy', name: 'Fantasy', description: 'Magical fantasy world', category: 'fantasy' },
      { id: 'medieval', name: 'Medieval', description: 'Medieval fantasy setting', category: 'fantasy' },
      { id: 'steampunk', name: 'Steampunk', description: 'Victorian steampunk aesthetic', category: 'fantasy' },
      { id: 'gothic', name: 'Gothic', description: 'Dark gothic atmosphere', category: 'fantasy' },
      { id: 'fairy-tale', name: 'Fairy Tale', description: 'Whimsical fairy tale style', category: 'fantasy' },
      { id: 'mythology', name: 'Mythology', description: 'Ancient mythological themes', category: 'fantasy' },
      { id: 'dark-fantasy', name: 'Dark Fantasy', description: 'Gritty dark fantasy world', category: 'fantasy' },
      { id: 'high-fantasy', name: 'High Fantasy', description: 'Epic high fantasy realm', category: 'fantasy' },
      { id: 'urban-fantasy', name: 'Urban Fantasy', description: 'Modern magical setting', category: 'fantasy' },
      { id: 'cosmic', name: 'Cosmic', description: 'Space and cosmic themes', category: 'fantasy' },
    ],
    architecture: [
      { id: 'modern', name: 'Modern', description: 'Contemporary architecture', category: 'architecture' },
      { id: 'brutalist', name: 'Brutalist', description: 'Concrete brutalist design', category: 'architecture' },
      { id: 'minimalist-arch', name: 'Minimalist', description: 'Clean minimal architecture', category: 'architecture' },
      { id: 'futuristic', name: 'Futuristic', description: 'Sci-fi architecture', category: 'architecture' },
      { id: 'classical', name: 'Classical', description: 'Classical architectural style', category: 'architecture' },
      { id: 'baroque', name: 'Baroque', description: 'Ornate baroque architecture', category: 'architecture' },
      { id: 'industrial', name: 'Industrial', description: 'Industrial design aesthetic', category: 'architecture' },
      { id: 'organic', name: 'Organic', description: 'Nature-inspired architecture', category: 'architecture' },
      { id: 'parametric', name: 'Parametric', description: 'Complex parametric design', category: 'architecture' },
      { id: 'sustainable', name: 'Sustainable', description: 'Eco-friendly green design', category: 'architecture' },
    ],
    fashion: [
      { id: 'haute-couture', name: 'Haute Couture', description: 'High fashion elegance', category: 'fashion' },
      { id: 'streetwear', name: 'Streetwear', description: 'Urban street fashion', category: 'fashion' },
      { id: 'vintage-fashion', name: 'Vintage', description: 'Retro fashion styles', category: 'fashion' },
      { id: 'avant-garde', name: 'Avant-garde', description: 'Experimental fashion', category: 'fashion' },
      { id: 'minimalist-fashion', name: 'Minimalist', description: 'Clean minimal fashion', category: 'fashion' },
      { id: 'bohemian', name: 'Bohemian', description: 'Free-spirited boho style', category: 'fashion' },
      { id: 'gothic-fashion', name: 'Gothic', description: 'Dark gothic fashion', category: 'fashion' },
      { id: 'punk', name: 'Punk', description: 'Rebellious punk style', category: 'fashion' },
      { id: 'formal', name: 'Formal', description: 'Elegant formal wear', category: 'fashion' },
      { id: 'casual', name: 'Casual', description: 'Comfortable casual style', category: 'fashion' },
    ],
    nature: [
      { id: 'botanical', name: 'Botanical', description: 'Detailed plant studies', category: 'nature' },
      { id: 'wildlife', name: 'Wildlife', description: 'Animal photography style', category: 'nature' },
      { id: 'seascape', name: 'Seascape', description: 'Ocean and coastal scenes', category: 'nature' },
      { id: 'mountain', name: 'Mountain', description: 'Majestic mountain landscapes', category: 'nature' },
      { id: 'forest', name: 'Forest', description: 'Dense woodland scenes', category: 'nature' },
      { id: 'desert', name: 'Desert', description: 'Arid desert landscapes', category: 'nature' },
      { id: 'tropical', name: 'Tropical', description: 'Lush tropical environments', category: 'nature' },
      { id: 'arctic', name: 'Arctic', description: 'Cold polar landscapes', category: 'nature' },
      { id: 'underwater', name: 'Underwater', description: 'Aquatic underwater scenes', category: 'nature' },
      { id: 'seasonal', name: 'Seasonal', description: 'Seasonal nature changes', category: 'nature' },
    ],
    abstract: [
      { id: 'geometric', name: 'Geometric', description: 'Geometric abstract patterns', category: 'abstract' },
      { id: 'fluid', name: 'Fluid', description: 'Flowing organic shapes', category: 'abstract' },
      { id: 'fractal', name: 'Fractal', description: 'Mathematical fractal patterns', category: 'abstract' },
      { id: 'color-field', name: 'Color Field', description: 'Large areas of color', category: 'abstract' },
      { id: 'texture', name: 'Texture', description: 'Rich textural surfaces', category: 'abstract' },
      { id: 'gradient', name: 'Gradient', description: 'Smooth color transitions', category: 'abstract' },
      { id: 'splatter', name: 'Splatter', description: 'Dynamic paint splatters', category: 'abstract' },
      { id: 'marble', name: 'Marble', description: 'Marble-like patterns', category: 'abstract' },
      { id: 'smoke', name: 'Smoke', description: 'Ethereal smoke effects', category: 'abstract' },
      { id: 'crystalline', name: 'Crystalline', description: 'Crystal-like structures', category: 'abstract' },
    ],
  };

  const aspectRatios = [
    { name: '1:1', width: 1024, height: 1024, icon: '⬜' },
    { name: '16:9', width: 1024, height: 576, icon: '📺' },
    { name: '9:16', width: 576, height: 1024, icon: '📱' },
    { name: '4:3', width: 1024, height: 768, icon: '🖥️' },
    { name: '3:4', width: 768, height: 1024, icon: '📄' },
    { name: '21:9', width: 1024, height: 438, icon: '🎬' },
  ];

  const handleCategoryChange = (category: StyleCategory) => {
    setSelectedCategory(category);
    const firstStyle = styleCategories[category][0];
    setStyle(firstStyle.id);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    savePromptToHistory(prompt);
    
    try {
      const generation = await generateImage({
        prompt,
        style,
        width,
        height,
        seed: seed ? parseInt(seed) : undefined,
      });
      
      onGenerate(generation);
      toast.success('Image generated successfully!');
    } catch (error) {
      toast.error('Failed to generate image');
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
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

  const handleShare = async (url: string) => {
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

  const currentStyles = styleCategories[selectedCategory];

  // Skeleton loader component
  const SkeletonLoader = () => (
    <div className={`w-full aspect-square rounded-xl overflow-hidden ${
      darkMode ? 'bg-gray-800/50' : 'bg-gray-200/50'
    }`}>
      <div className="animate-shimmer w-full h-full"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Controls - Takes 1 column */}
        <div className="xl:col-span-1 space-y-6">
          <div className={`backdrop-blur-md rounded-2xl p-6 border transition-all duration-300 ${
            darkMode 
              ? 'bg-gray-800/30 border-gray-700/50' 
              : 'bg-white/30 border-gray-200/50'
          }`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center space-x-2 ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              <Sparkles className="h-6 w-6 text-purple-500" />
              <span>Create Image</span>
            </h2>

            {/* Prompt Input with Suggestions */}
            <div className="space-y-4">
              <div className="relative">
                <label className={`block text-sm font-medium mb-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Describe what you want to create
                </label>
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="A futuristic city with neon lights at night, cyberpunk style, highly detailed..."
                    className={`w-full px-4 py-3 rounded-xl border transition-all duration-200 resize-none backdrop-blur-sm ${
                      darkMode 
                        ? 'bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                        : 'bg-white/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                    }`}
                    rows={3}
                  />
                  <button
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className={`absolute top-3 right-3 p-1 rounded-lg transition-colors ${
                      darkMode 
                        ? 'text-gray-400 hover:text-white hover:bg-gray-600/50' 
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                    }`}
                  >
                    <Lightbulb className="h-4 w-4" />
                  </button>
                </div>

                {/* Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`absolute z-10 w-full mt-2 rounded-xl border backdrop-blur-md shadow-lg max-h-64 overflow-y-auto ${
                        darkMode 
                          ? 'bg-gray-800/90 border-gray-700/50' 
                          : 'bg-white/90 border-gray-200/50'
                      }`}
                    >
                      {promptHistory.length > 0 && (
                        <div className="p-3 border-b border-gray-600/30">
                          <div className={`text-xs font-medium mb-2 flex items-center space-x-1 ${
                            darkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            <Clock className="h-3 w-3" />
                            <span>Recent Prompts</span>
                          </div>
                          {promptHistory.slice(0, 3).map((historyPrompt, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                setPrompt(historyPrompt);
                                setShowSuggestions(false);
                              }}
                              className={`w-full text-left p-2 rounded-lg text-sm transition-colors ${
                                darkMode 
                                  ? 'hover:bg-gray-700/50 text-gray-300' 
                                  : 'hover:bg-gray-100/50 text-gray-700'
                              }`}
                            >
                              {historyPrompt.length > 50 ? `${historyPrompt.slice(0, 50)}...` : historyPrompt}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      <div className="p-3">
                        <div className={`text-xs font-medium mb-2 flex items-center space-x-1 ${
                          darkMode ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          <Lightbulb className="h-3 w-3" />
                          <span>Suggestions</span>
                        </div>
                        {promptSuggestions.slice(0, 5).map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              setPrompt(suggestion);
                              setShowSuggestions(false);
                            }}
                            className={`w-full text-left p-2 rounded-lg text-sm transition-colors ${
                              darkMode 
                                ? 'hover:bg-gray-700/50 text-gray-300' 
                                : 'hover:bg-gray-100/50 text-gray-700'
                            }`}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Style Categories */}
              <div>
                <label className={`block text-sm font-medium mb-2 flex items-center space-x-2 ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <span>Style Category</span>
                  {selectedCategory === 'trending' && <TrendingUp className="h-4 w-4 text-orange-400" />}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value as StyleCategory)}
                  className={`w-full px-4 py-2 rounded-xl border transition-all duration-200 backdrop-blur-sm ${
                    darkMode 
                      ? 'bg-gray-700/50 border-gray-600/50 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                      : 'bg-white/50 border-gray-300/50 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                  }`}
                >
                  <option value="trending">🔥 Trending AI Styles</option>
                  <option value="photographic">📸 Photographic</option>
                  <option value="artistic">🎨 Artistic</option>
                  <option value="digital">💻 Digital Art</option>
                  <option value="cinematic">🎬 Cinematic</option>
                  <option value="fantasy">🧙 Fantasy</option>
                  <option value="architecture">🏗️ Architecture</option>
                  <option value="fashion">👗 Fashion</option>
                  <option value="nature">🌿 Nature</option>
                  <option value="abstract">🌀 Abstract</option>
                </select>

                {/* Style Selection */}
                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto mt-4 pr-2">
                  {currentStyles.map((styleOption) => (
                    <button
                      key={styleOption.id}
                      onClick={() => setStyle(styleOption.id)}
                      className={`p-3 rounded-xl border-2 transition-all duration-200 text-left backdrop-blur-sm ${
                        style === styleOption.id
                          ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                          : darkMode
                            ? 'border-gray-600/50 bg-gray-700/30 text-gray-300 hover:border-gray-500/50'
                            : 'border-gray-300/50 bg-white/30 text-gray-700 hover:border-gray-400/50'
                      }`}
                    >
                      <div className="font-medium text-sm">{styleOption.name}</div>
                      <div className={`text-xs ${
                        style === styleOption.id ? 'text-purple-400' : darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {styleOption.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced Settings */}
              <div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className={`flex items-center space-x-2 transition-colors ${
                    darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Advanced Settings</span>
                  <motion.div
                    animate={{ rotate: showAdvanced ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </motion.div>
                </button>
                
                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 space-y-4 overflow-hidden"
                    >
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          darkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Aspect Ratio
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {aspectRatios.map((ratio) => (
                            <button
                              key={ratio.name}
                              onClick={() => {
                                setWidth(ratio.width);
                                setHeight(ratio.height);
                              }}
                              className={`p-3 rounded-xl border-2 transition-all duration-200 backdrop-blur-sm ${
                                width === ratio.width && height === ratio.height
                                  ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                                  : darkMode
                                    ? 'border-gray-600/50 bg-gray-700/30 text-gray-300 hover:border-gray-500/50'
                                    : 'border-gray-300/50 bg-white/30 text-gray-700 hover:border-gray-400/50'
                              }`}
                            >
                              <div className="text-lg mb-1">{ratio.icon}</div>
                              <div className="text-xs">{ratio.name}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${
                            darkMode ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            Width
                          </label>
                          <input
                            type="number"
                            value={width}
                            onChange={(e) => setWidth(parseInt(e.target.value))}
                            min="256"
                            max="2048"
                            step="64"
                            className={`w-full px-3 py-2 rounded-xl border transition-all duration-200 backdrop-blur-sm ${
                              darkMode 
                                ? 'bg-gray-700/50 border-gray-600/50 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                                : 'bg-white/50 border-gray-300/50 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                            }`}
                          />
                        </div>
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${
                            darkMode ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            Height
                          </label>
                          <input
                            type="number"
                            value={height}
                            onChange={(e) => setHeight(parseInt(e.target.value))}
                            min="256"
                            max="2048"
                            step="64"
                            className={`w-full px-3 py-2 rounded-xl border transition-all duration-200 backdrop-blur-sm ${
                              darkMode 
                                ? 'bg-gray-700/50 border-gray-600/50 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                                : 'bg-white/50 border-gray-300/50 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                            }`}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          darkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Seed (optional)
                        </label>
                        <input
                          type="number"
                          value={seed}
                          onChange={(e) => setSeed(e.target.value)}
                          placeholder="Random seed for reproducibility"
                          className={`w-full px-4 py-2 rounded-xl border transition-all duration-200 backdrop-blur-sm ${
                            darkMode 
                              ? 'bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent' 
                              : 'bg-white/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent'
                          }`}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    <span>Generate Image</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Gallery - Takes 2 columns */}
        <div className="xl:col-span-2 space-y-6">
          <div className={`backdrop-blur-md rounded-2xl p-6 border transition-all duration-300 ${
            darkMode 
              ? 'bg-gray-800/30 border-gray-700/50' 
              : 'bg-white/30 border-gray-200/50'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-xl font-bold flex items-center space-x-2 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                <Eye className="h-5 w-5" />
                <span>Generated Images</span>
              </h3>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-purple-500 text-white'
                      : darkMode
                        ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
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
                        ? 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            {isGenerating ? (
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
                {[...Array(viewMode === 'grid' ? 6 : 3)].map((_, i) => (
                  <SkeletonLoader key={i} />
                ))}
              </div>
            ) : generations.length === 0 ? (
              <div className={`text-center py-12 rounded-xl ${
                darkMode ? 'bg-gray-700/30' : 'bg-gray-100/30'
              }`}>
                <Wand2 className={`h-12 w-12 mx-auto mb-4 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                  Your generated images will appear here
                </p>
                <p className={`text-sm mt-2 ${
                  darkMode ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  Enter a prompt and click generate to start creating
                </p>
              </div>
            ) : (
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' 
                : 'space-y-4'
              }>
                {generations.map((generation, index) => (
                  <motion.div
                    key={generation.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`backdrop-blur-sm rounded-xl border transition-all duration-200 group overflow-hidden ${
                      darkMode 
                        ? 'bg-gray-800/30 border-gray-700/50 hover:border-gray-600/50' 
                        : 'bg-white/30 border-gray-200/50 hover:border-gray-300/50'
                    } ${viewMode === 'list' ? 'flex space-x-4 p-4' : 'p-4'}`}
                  >
                    <div className={`relative ${viewMode === 'list' ? 'w-32 h-32 flex-shrink-0' : ''}`}>
                      <img
                        src={generation.url}
                        alt={generation.prompt}
                        className={`w-full rounded-lg object-cover ${
                          viewMode === 'list' ? 'h-full' : 'aspect-square'
                        }`}
                        style={viewMode === 'grid' ? { aspectRatio: `${generation.width}/${generation.height}` } : {}}
                      />
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleDownload(
                            generation.url,
                            `ai-image-${generation.id}.png`
                          )}
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleShare(generation.url)}
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className={`space-y-2 ${viewMode === 'list' ? 'flex-1' : 'mt-4'}`}>
                      <p className={`text-sm font-medium line-clamp-2 ${
                        darkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {generation.prompt}
                      </p>
                      
                      <div className={`flex items-center justify-between text-xs ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        <span className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(generation.createdAt).toLocaleDateString()}</span>
                        </span>
                        <span className={`px-2 py-1 rounded capitalize ${
                          darkMode ? 'bg-gray-700/50' : 'bg-gray-200/50'
                        }`}>
                          {currentStyles.find(s => s.id === generation.style)?.name || generation.style}
                        </span>
                      </div>
                      
                      {viewMode === 'list' && (
                        <div className={`text-xs ${
                          darkMode ? 'text-gray-500' : 'text-gray-500'
                        }`}>
                          <span>{generation.width}x{generation.height}</span>
                          {generation.seed && <span> • Seed: {generation.seed}</span>}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Settings, Sun, Moon, ChevronLeft, ChevronRight,
  Palette, Sliders, ChevronDown
} from 'lucide-react';
import { StyleCategory } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  selectedStyle: string;
  onStyleChange: (style: string) => void;
  selectedCategory: StyleCategory;
  onCategoryChange: (category: StyleCategory) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onToggle, 
  darkMode, 
  onToggleTheme,
  selectedStyle,
  onStyleChange,
  selectedCategory,
  onCategoryChange
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const styleCategories: Record<StyleCategory, Array<{id: string, name: string, description: string}>> = {
    trending: [
      { id: 'flux-realism', name: 'Flux Realism', description: 'Ultra-realistic AI photography' },
      { id: 'midjourney-v6', name: 'Midjourney Style', description: 'Popular AI art aesthetic' },
      { id: 'stable-diffusion-xl', name: 'SDXL Quality', description: 'High-quality detailed images' },
      { id: 'dalle-3', name: 'DALL-E 3 Style', description: 'Creative compositions' },
      { id: 'leonardo-ai', name: 'Leonardo AI', description: 'Artistic and refined style' },
      { id: 'adobe-firefly', name: 'Adobe Firefly', description: 'Commercial-ready quality' },
      { id: 'playground-v2', name: 'Playground V2', description: 'Vibrant and detailed' },
    ],
    photographic: [
      { id: 'photorealistic', name: 'Photorealistic', description: 'Ultra-realistic photography' },
      { id: 'portrait', name: 'Portrait', description: 'Professional portrait style' },
      { id: 'landscape', name: 'Landscape', description: 'Natural landscape photography' },
      { id: 'street', name: 'Street', description: 'Urban street photography' },
      { id: 'macro', name: 'Macro', description: 'Close-up detailed shots' },
      { id: 'vintage', name: 'Vintage', description: 'Retro film photography' },
      { id: 'black-white', name: 'Black & White', description: 'Monochrome photography' },
    ],
    artistic: [
      { id: 'oil-painting', name: 'Oil Painting', description: 'Classical oil painting style' },
      { id: 'watercolor', name: 'Watercolor', description: 'Soft watercolor painting' },
      { id: 'sketch', name: 'Sketch', description: 'Pencil sketch artwork' },
      { id: 'impressionist', name: 'Impressionist', description: 'Impressionist painting style' },
      { id: 'expressionist', name: 'Expressionist', description: 'Emotional expressionist art' },
      { id: 'cubist', name: 'Cubist', description: 'Geometric cubist style' },
      { id: 'pop-art', name: 'Pop Art', description: 'Bold pop art style' },
    ],
    digital: [
      { id: 'digital-art', name: 'Digital Art', description: 'Modern digital artwork' },
      { id: 'cyberpunk', name: 'Cyberpunk', description: 'Futuristic neon aesthetic' },
      { id: 'anime', name: 'Anime', description: 'Japanese anime style' },
      { id: '3d-render', name: '3D Render', description: 'Photorealistic 3D rendering' },
      { id: 'synthwave', name: 'Synthwave', description: 'Retro-futuristic neon style' },
      { id: 'pixel-art', name: 'Pixel Art', description: 'Retro pixel art style' },
      { id: 'vector', name: 'Vector', description: 'Clean vector illustration' },
    ],
    cinematic: [
      { id: 'cinematic', name: 'Cinematic', description: 'Movie-like cinematography' },
      { id: 'noir', name: 'Film Noir', description: 'Classic noir atmosphere' },
      { id: 'sci-fi', name: 'Sci-Fi', description: 'Science fiction aesthetic' },
      { id: 'horror', name: 'Horror', description: 'Dark horror atmosphere' },
      { id: 'western', name: 'Western', description: 'Classic western film style' },
      { id: 'action', name: 'Action', description: 'Dynamic action sequences' },
      { id: 'drama', name: 'Drama', description: 'Emotional dramatic lighting' },
    ],
    fantasy: [
      { id: 'fantasy', name: 'Fantasy', description: 'Magical fantasy world' },
      { id: 'medieval', name: 'Medieval', description: 'Medieval fantasy setting' },
      { id: 'steampunk', name: 'Steampunk', description: 'Victorian steampunk aesthetic' },
      { id: 'gothic', name: 'Gothic', description: 'Dark gothic atmosphere' },
      { id: 'fairy-tale', name: 'Fairy Tale', description: 'Whimsical fairy tale style' },
      { id: 'mythology', name: 'Mythology', description: 'Ancient mythological themes' },
      { id: 'cosmic', name: 'Cosmic', description: 'Space and cosmic themes' },
    ],
    architecture: [
      { id: 'modern', name: 'Modern', description: 'Contemporary architecture' },
      { id: 'brutalist', name: 'Brutalist', description: 'Concrete brutalist design' },
      { id: 'minimalist-arch', name: 'Minimalist', description: 'Clean minimal architecture' },
      { id: 'futuristic', name: 'Futuristic', description: 'Sci-fi architecture' },
      { id: 'classical', name: 'Classical', description: 'Classical architectural style' },
      { id: 'industrial', name: 'Industrial', description: 'Industrial design aesthetic' },
      { id: 'organic', name: 'Organic', description: 'Nature-inspired architecture' },
    ],
    fashion: [
      { id: 'haute-couture', name: 'Haute Couture', description: 'High fashion elegance' },
      { id: 'streetwear', name: 'Streetwear', description: 'Urban street fashion' },
      { id: 'vintage-fashion', name: 'Vintage', description: 'Retro fashion styles' },
      { id: 'avant-garde', name: 'Avant-garde', description: 'Experimental fashion' },
      { id: 'minimalist-fashion', name: 'Minimalist', description: 'Clean minimal fashion' },
      { id: 'bohemian', name: 'Bohemian', description: 'Free-spirited boho style' },
      { id: 'gothic-fashion', name: 'Gothic', description: 'Dark gothic fashion' },
    ],
    nature: [
      { id: 'botanical', name: 'Botanical', description: 'Detailed plant studies' },
      { id: 'wildlife', name: 'Wildlife', description: 'Animal photography style' },
      { id: 'seascape', name: 'Seascape', description: 'Ocean and coastal scenes' },
      { id: 'mountain', name: 'Mountain', description: 'Majestic mountain landscapes' },
      { id: 'forest', name: 'Forest', description: 'Dense woodland scenes' },
      { id: 'tropical', name: 'Tropical', description: 'Lush tropical environments' },
      { id: 'underwater', name: 'Underwater', description: 'Aquatic underwater scenes' },
    ],
    abstract: [
      { id: 'geometric', name: 'Geometric', description: 'Geometric abstract patterns' },
      { id: 'fluid', name: 'Fluid', description: 'Flowing organic shapes' },
      { id: 'fractal', name: 'Fractal', description: 'Mathematical fractal patterns' },
      { id: 'color-field', name: 'Color Field', description: 'Large areas of color' },
      { id: 'texture', name: 'Texture', description: 'Rich textural surfaces' },
      { id: 'gradient', name: 'Gradient', description: 'Smooth color transitions' },
      { id: 'marble', name: 'Marble', description: 'Marble-like patterns' },
    ],
  };

  const aspectRatios = [
    { name: '1:1', width: 1024, height: 1024, icon: '⬜' },
    { name: '16:9', width: 1024, height: 576, icon: '📺' },
    { name: '9:16', width: 576, height: 1024, icon: '📱' },
    { name: '4:3', width: 1024, height: 768, icon: '🖥️' },
  ];

  const currentStyles = styleCategories[selectedCategory];

  return (
    <>
      {/* Sidebar */}
      <motion.div 
        initial={false}
        animate={{ width: isOpen ? 320 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="flex-shrink-0 overflow-hidden"
      >
        <div className={`w-80 h-full flex flex-col backdrop-blur-xl border-r transition-all duration-300 ${
          darkMode 
            ? 'bg-gray-900/95 border-gray-800/50' 
            : 'bg-white/95 border-gray-200/50'
        }`}>
          {/* Header */}
          <div className={`p-4 border-b backdrop-blur-sm ${
            darkMode ? 'border-gray-800/50' : 'border-gray-200/50'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`p-2.5 rounded-xl ${
                  darkMode ? 'bg-purple-500/20' : 'bg-purple-100'
                }`}>
                  <Sparkles className={`h-5 w-5 ${
                    darkMode ? 'text-purple-400' : 'text-purple-600'
                  }`} />
                </div>
                <div>
                  <h1 className={`text-lg font-bold ${
                    darkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    AI Studio
                  </h1>
                  <p className={`text-xs ${
                    darkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    Image Generation
                  </p>
                </div>
              </div>
              <button
                onClick={onToggleTheme}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  darkMode
                    ? 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Style Category */}
            <div>
              <label className={`block text-sm font-semibold mb-3 flex items-center space-x-2 ${
                darkMode ? 'text-gray-200' : 'text-gray-800'
              }`}>
                <Palette className="h-4 w-4" />
                <span>Style Category</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value as StyleCategory)}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 backdrop-blur-sm ${
                  darkMode 
                    ? 'bg-gray-800/50 border-gray-700/50 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500/50' 
                    : 'bg-white/50 border-gray-300/50 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-purple-500/50'
                }`}
              >
                <option value="trending">🔥 Trending</option>
                <option value="photographic">📸 Photography</option>
                <option value="artistic">🎨 Artistic</option>
                <option value="digital">💻 Digital Art</option>
                <option value="cinematic">🎬 Cinematic</option>
                <option value="fantasy">🧙 Fantasy</option>
                <option value="architecture">🏗️ Architecture</option>
                <option value="fashion">👗 Fashion</option>
                <option value="nature">🌿 Nature</option>
                <option value="abstract">🌀 Abstract</option>
              </select>
            </div>

            {/* Style Selection */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                darkMode ? 'text-gray-200' : 'text-gray-800'
              }`}>
                Style
              </label>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {currentStyles.map((styleOption) => (
                  <motion.button
                    key={styleOption.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onStyleChange(styleOption.id)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 backdrop-blur-sm ${
                      selectedStyle === styleOption.id
                        ? 'border-purple-500/50 bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/20'
                        : darkMode
                          ? 'border-gray-700/50 bg-gray-800/30 text-gray-300 hover:border-gray-600/50 hover:bg-gray-700/30'
                          : 'border-gray-300/50 bg-white/30 text-gray-700 hover:border-gray-400/50 hover:bg-white/50'
                    }`}
                  >
                    <div className="font-semibold text-sm mb-1">{styleOption.name}</div>
                    <div className={`text-xs leading-relaxed ${
                      selectedStyle === styleOption.id ? 'text-purple-400' : darkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {styleOption.description}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Advanced Settings */}
            <div>
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className={`flex items-center space-x-2 text-sm font-semibold transition-colors ${
                  darkMode ? 'text-gray-200 hover:text-white' : 'text-gray-700 hover:text-gray-900'
                }`}
              >
                <Sliders className="h-4 w-4" />
                <span>Advanced Settings</span>
                <motion.div
                  animate={{ rotate: showAdvanced ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="h-4 w-4" />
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
                    {/* Aspect Ratio */}
                    <div>
                      <label className={`block text-xs font-semibold mb-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Aspect Ratio
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {aspectRatios.map((ratio) => (
                          <motion.button
                            key={ratio.name}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`p-3 rounded-lg border-2 text-center transition-all duration-200 backdrop-blur-sm ${
                              darkMode
                                ? 'border-gray-700/50 bg-gray-800/30 text-gray-300 hover:border-gray-600/50'
                                : 'border-gray-300/50 bg-white/30 text-gray-700 hover:border-gray-400/50'
                            }`}
                          >
                            <div className="text-lg mb-1">{ratio.icon}</div>
                            <div className="text-xs font-medium">{ratio.name}</div>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onToggle}
        className={`fixed top-4 left-4 z-50 p-3 rounded-xl backdrop-blur-xl border transition-all duration-200 shadow-lg ${
          darkMode
            ? 'bg-gray-800/80 border-gray-700/50 text-gray-300 hover:text-white hover:bg-gray-700/80'
            : 'bg-white/80 border-gray-200/50 text-gray-600 hover:text-gray-900 hover:bg-white/90'
        }`}
      >
        {isOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
      </motion.button>
    </>
  );
};
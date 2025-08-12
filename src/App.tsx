import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { Generation, StyleCategory } from './types';

function App() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState('flux-realism');
  const [selectedCategory, setSelectedCategory] = useState<StyleCategory>('trending');
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [seed, setSeed] = useState('');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setDarkMode(savedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleCategoryChange = (category: StyleCategory) => {
    setSelectedCategory(category);
    // Auto-select first style of the category
    const styleCategories: Record<StyleCategory, string[]> = {
      trending: ['flux-realism'],
      photographic: ['photorealistic'],
      artistic: ['oil-painting'],
      digital: ['digital-art'],
      cinematic: ['cinematic'],
      fantasy: ['fantasy'],
      architecture: ['modern'],
      fashion: ['haute-couture'],
      nature: ['botanical'],
      abstract: ['geometric'],
    };
    setSelectedStyle(styleCategories[category][0]);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className={`h-screen flex transition-all duration-300 ${
      darkMode 
        ? 'bg-gray-900' 
        : 'bg-gray-50'
    }`}>
      <Toaster
        position="top-right"
        toastOptions={{
          className: darkMode 
            ? 'bg-gray-800/90 backdrop-blur-sm text-white border border-gray-700' 
            : 'bg-white/90 backdrop-blur-sm text-gray-900 border border-gray-200',
          duration: 4000,
        }}
      />
      
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        selectedStyle={selectedStyle}
        onStyleChange={setSelectedStyle}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
      />
      
      {/* Main Chat Area */}
      <ChatArea 
        generations={generations}
        setGenerations={setGenerations}
        darkMode={darkMode}
        sidebarOpen={sidebarOpen}
        selectedStyle={selectedStyle}
        width={width}
        height={height}
        seed={seed}
      />
    </div>
  );
}

export default App;
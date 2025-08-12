import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Create directories for storing generated content
const generationsDir = path.join(__dirname, 'generations');
const imagesDir = path.join(generationsDir, 'images');
const videosDir = path.join(generationsDir, 'videos');
const uploadsDir = path.join(__dirname, 'uploads');

[generationsDir, imagesDir, videosDir, uploadsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});


// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));
app.use('/generations', express.static(generationsDir));

// In-memory storage for user generations (in production, use a database)
const generationHistory = [];

// Helper function to download and save image
const downloadAndSaveImage = async (url, filename) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch image');
    
    const buffer = await response.arrayBuffer();
    const filePath = path.join(imagesDir, filename);
    fs.writeFileSync(filePath, Buffer.from(buffer));
    
    return `/generations/images/${filename}`;
  } catch (error) {
    console.error('Error downloading image:', error);
    return url; // Fallback to original URL
  }
};

// Helper function to download and save video
const downloadAndSaveVideo = async (url, filename) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch video');
    
    const buffer = await response.arrayBuffer();
    const filePath = path.join(videosDir, filename);
    fs.writeFileSync(filePath, Buffer.from(buffer));
    
    return `/generations/videos/${filename}`;
  } catch (error) {
    console.error('Error downloading video:', error);
    return url; // Fallback to original URL
  }
};

// Upload reference image endpoint
app.post('/api/upload-reference', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Analyze image endpoint
app.post('/api/analyze-image', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    // Use OpenAI Vision API to analyze the image
    const response = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Describe this image in detail for AI image generation. Focus on visual elements, style, composition, lighting, colors, and mood. Keep it concise but descriptive."
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_tokens: 300
    });

    const description = response.choices[0].message.content;
    res.json({ description });
  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

// Image generation endpoint
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, style = 'photorealistic', width = 1024, height = 1024, seed, referenceImage } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Enhanced prompt with style
    let enhancedPrompt = prompt;
    if (style && style !== 'photorealistic') {
      enhancedPrompt = `${prompt}, ${style} style`;
    }

    // Generate image using Pollinations AI
    const encodedPrompt = encodeURIComponent(enhancedPrompt);
    const aiUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed || Math.floor(Math.random() * 10000)}&model=flux&enhance=true`;
    
    console.log(`Generating image for prompt: "${prompt}" with style: "${style}"`);
    
    const generation = {
      id: uuidv4(),
      type: 'image',
      prompt,
      style,
      width,
      height,
      seed: seed || Math.floor(Math.random() * 10000),
      url: aiUrl,
      createdAt: new Date().toISOString(),
      status: 'completed',
      referenceImage
    };

    // Download and save the image locally
    const filename = `${generation.id}.png`;
    const localPath = await downloadAndSaveImage(aiUrl, filename);
    generation.localPath = localPath;
    generation.url = `http://localhost:${PORT}${localPath}`;

    generationHistory.push(generation);
    
    res.json({ 
      success: true, 
      data: generation 
    });
    
  } catch (error) {
    console.error('Image generation error:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

// Video generation endpoint
app.post('/api/generate-video', async (req, res) => {
  try {
    const { prompt, duration = 5, style = 'cinematic', referenceImage } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    console.log(`Generating video for prompt: "${prompt}" with style: "${style}"`);

    // Enhanced video generation with better prompts based on style
    let enhancedPrompt = prompt;
    const styleEnhancements = {
      'cinematic': 'cinematic lighting, professional camera work, dramatic composition',
      'anime': 'anime style animation, vibrant colors, smooth motion',
      'documentary': 'realistic documentary style, natural lighting, steady camera',
      'sci-fi': 'futuristic sci-fi aesthetic, advanced technology, atmospheric lighting',
      'fantasy': 'magical fantasy world, ethereal atmosphere, mystical elements',
      'horror': 'dark horror atmosphere, suspenseful mood, dramatic shadows',
      'slow-motion': 'ultra slow motion, dramatic timing, fluid movement',
      'time-lapse': 'time-lapse photography, accelerated motion, dynamic changes',
      'cyberpunk': 'cyberpunk aesthetic, neon lights, futuristic cityscape',
      'vintage': 'vintage film style, retro aesthetic, classic cinematography'
    };

    if (styleEnhancements[style]) {
      enhancedPrompt = `${prompt}, ${styleEnhancements[style]}`;
    }

    // For now, we'll use a placeholder video generation
    // In production, you would integrate with actual video generation APIs
    const videoUrls = [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
    ];
    
    const randomVideoUrl = videoUrls[Math.floor(Math.random() * videoUrls.length)];
    
    const generation = {
      id: uuidv4(),
      type: 'video',
      prompt,
      style,
      duration,
      url: randomVideoUrl,
      createdAt: new Date().toISOString(),
      status: 'completed',
      referenceImage
    };

    // Download and save the video locally
    const filename = `${generation.id}.mp4`;
    const localPath = await downloadAndSaveVideo(randomVideoUrl, filename);
    generation.localPath = localPath;
    generation.url = `http://localhost:${PORT}${localPath}`;

    generationHistory.push(generation);
    
    res.json({ 
      success: true, 
      data: generation 
    });
    
  } catch (error) {
    console.error('Video generation error:', error);
    res.status(500).json({ error: 'Failed to generate video' });
  }
});

// Get generation history
app.get('/api/generations', (req, res) => {
  const sortedHistory = generationHistory.sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );
  
  res.json({ 
    success: true, 
    data: sortedHistory 
  });
});

// Delete generation
app.delete('/api/generations/:id', (req, res) => {
  const { id } = req.params;
  const index = generationHistory.findIndex(gen => gen.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Generation not found' });
  }
  
  const generation = generationHistory[index];
  
  // Delete local files
  if (generation.localPath) {
    const fullPath = path.join(__dirname, generation.localPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
  
  generationHistory.splice(index, 1);
  res.json({ success: true });
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
  }
  
  console.error('Server error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Generations stored in: ${generationsDir}`);
  console.log(`Uploads stored in: ${uploadsDir}`);
});
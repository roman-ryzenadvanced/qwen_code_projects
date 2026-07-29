const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Storage configuration for multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// In-memory database (for demo purposes)
let videos = [
  {
    id: '1',
    title: 'Introduction to Programming',
    description: 'Learn the basics of programming in this comprehensive tutorial.',
    thumbnail: '/uploads/sample-thumbnail.jpg',
    videoUrl: '/uploads/sample-video.mp4',
    views: 1250,
    likes: 89,
    uploadDate: new Date().toISOString(),
    channel: 'Code Academy',
    duration: '15:30'
  },
  {
    id: '2',
    title: 'Advanced Web Development',
    description: 'Deep dive into modern web development techniques.',
    thumbnail: '/uploads/sample-thumbnail.jpg',
    videoUrl: '/uploads/sample-video.mp4',
    views: 890,
    likes: 67,
    uploadDate: new Date().toISOString(),
    channel: 'Web Masters',
    duration: '22:45'
  },
  {
    id: '3',
    title: 'Machine Learning Basics',
    description: 'Understanding the fundamentals of ML and AI.',
    thumbnail: '/uploads/sample-thumbnail.jpg',
    videoUrl: '/uploads/sample-video.mp4',
    views: 2340,
    likes: 156,
    uploadDate: new Date().toISOString(),
    channel: 'AI Hub',
    duration: '18:20'
  }
];

// API Routes

// Get all videos
app.get('/api/videos', (req, res) => {
  res.json(videos);
});

// Get single video
app.get('/api/videos/:id', (req, res) => {
  const video = videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }
  video.views++;
  res.json(video);
});

// Upload video
app.post('/api/videos', upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), (req, res) => {
  const { title, description, channel } = req.body;
  
  if (!title || !req.files.video) {
    return res.status(400).json({ error: 'Title and video file are required' });
  }

  const newVideo = {
    id: uuidv4(),
    title,
    description: description || '',
    thumbnail: req.files.thumbnail ? `/uploads/${req.files.thumbnail[0].filename}` : '/uploads/sample-thumbnail.jpg',
    videoUrl: `/uploads/${req.files.video[0].filename}`,
    views: 0,
    likes: 0,
    uploadDate: new Date().toISOString(),
    channel: channel || 'Anonymous',
    duration: '0:00'
  };

  videos.unshift(newVideo);
  res.status(201).json(newVideo);
});

// Like video
app.post('/api/videos/:id/like', (req, res) => {
  const video = videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }
  video.likes++;
  res.json(video);
});

// Search videos
app.get('/api/search', (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.json([]);
  }
  
  const results = videos.filter(video => 
    video.title.toLowerCase().includes(q.toLowerCase()) ||
    video.description.toLowerCase().includes(q.toLowerCase()) ||
    video.channel.toLowerCase().includes(q.toLowerCase())
  );
  
  res.json(results);
});

// Start server
app.listen(PORT, () => {
  console.log(`YouTube Clone Native Server running on http://localhost:${PORT}`);
});

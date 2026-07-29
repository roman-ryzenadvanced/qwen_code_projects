// API Base URL
const API_URL = 'http://localhost:3000/api';

// Current video being played
let currentVideo = null;

// Load videos on page load
document.addEventListener('DOMContentLoaded', () => {
    loadVideos();
});

// Load all videos
async function loadVideos() {
    try {
        const response = await fetch(`${API_URL}/videos`);
        const videos = await response.json();
        renderVideos(videos);
    } catch (error) {
        console.error('Error loading videos:', error);
        showError('Failed to load videos');
    }
}

// Render videos to the grid
function renderVideos(videos) {
    const grid = document.getElementById('videoGrid');
    grid.innerHTML = '';
    
    if (videos.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No videos found. Be the first to upload!</p>';
        return;
    }
    
    videos.forEach(video => {
        const card = createVideoCard(video);
        grid.appendChild(card);
    });
}

// Create a video card element
function createVideoCard(video) {
    const card = document.createElement('div');
    card.className = 'video-card';
    card.onclick = () => playVideo(video);
    
    const thumbnailHtml = video.thumbnail && video.thumbnail !== '/uploads/sample-thumbnail.jpg'
        ? `<img src="${video.thumbnail}" alt="${video.title}">`
        : '<div class="thumbnail-placeholder">▶</div>';
    
    card.innerHTML = `
        <div class="thumbnail">
            ${thumbnailHtml}
            <span class="duration">${video.duration}</span>
        </div>
        <div class="video-info">
            <div class="channel-avatar">👤</div>
            <div class="video-details">
                <h3 class="video-title">${escapeHtml(video.title)}</h3>
                <p class="channel-name">${escapeHtml(video.channel)}</p>
                <p class="video-stats">${formatViews(video.views)} views • ${formatDate(video.uploadDate)}</p>
            </div>
        </div>
    `;
    
    return card;
}

// Play video in modal
function playVideo(video) {
    currentVideo = video;
    const modal = document.getElementById('videoPlayerModal');
    const player = document.getElementById('videoPlayer');
    
    player.src = video.videoUrl;
    document.getElementById('playerTitle').textContent = video.title;
    document.getElementById('playerViews').textContent = formatViews(video.views);
    document.getElementById('playerDate').textContent = formatDate(video.uploadDate);
    document.getElementById('playerLikes').textContent = video.likes;
    document.getElementById('playerChannel').textContent = video.channel;
    document.getElementById('playerDescription').textContent = video.description;
    
    modal.classList.add('active');
    player.play();
}

// Hide video player
function hideVideoPlayer() {
    const modal = document.getElementById('videoPlayerModal');
    const player = document.getElementById('videoPlayer');
    player.pause();
    player.src = '';
    modal.classList.remove('active');
    currentVideo = null;
}

// Like video
async function likeVideo() {
    if (!currentVideo) return;
    
    try {
        const response = await fetch(`${API_URL}/videos/${currentVideo.id}/like`, {
            method: 'POST'
        });
        const updatedVideo = await response.json();
        currentVideo = updatedVideo;
        document.getElementById('playerLikes').textContent = updatedVideo.likes;
    } catch (error) {
        console.error('Error liking video:', error);
        showError('Failed to like video');
    }
}

// Show upload modal
function showUploadModal() {
    document.getElementById('uploadModal').classList.add('active');
}

// Hide upload modal
function hideUploadModal() {
    document.getElementById('uploadModal').classList.remove('active');
    document.getElementById('uploadForm').reset();
}

// Handle upload form submission
document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const submitBtn = e.target.querySelector('.submit-btn');
    
    submitBtn.disabled = true;
    submitBtn.textContent = 'Uploading...';
    
    try {
        const response = await fetch(`${API_URL}/videos`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Upload failed');
        }
        
        const newVideo = await response.json();
        hideUploadModal();
        loadVideos(); // Reload video list
        showSuccess('Video uploaded successfully!');
    } catch (error) {
        console.error('Error uploading video:', error);
        showError(error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Upload Video';
    }
});

// Handle search
document.getElementById('searchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const query = document.getElementById('searchInput').value.trim();
    if (!query) {
        loadVideos();
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}`);
        const results = await response.json();
        renderVideos(results);
    } catch (error) {
        console.error('Error searching:', error);
        showError('Search failed');
    }
});

// Utility Functions

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format view count
function formatViews(views) {
    if (views >= 1000000) {
        return (views / 1000000).toFixed(1) + 'M';
    } else if (views >= 1000) {
        return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'today';
    } else if (diffDays === 1) {
        return 'yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `${months} month${months > 1 ? 's' : ''} ago`;
    } else {
        const years = Math.floor(diffDays / 365);
        return `${years} year${years > 1 ? 's' : ''} ago`;
    }
}

// Show error message
function showError(message) {
    alert('Error: ' + message);
}

// Show success message
function showSuccess(message) {
    alert('Success: ' + message);
}

// Close modals when clicking outside
window.onclick = (event) => {
    const uploadModal = document.getElementById('uploadModal');
    const playerModal = document.getElementById('videoPlayerModal');
    
    if (event.target === uploadModal) {
        hideUploadModal();
    }
    if (event.target === playerModal) {
        hideVideoPlayer();
    }
};

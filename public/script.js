// Global state
let queue = [];
let currentTrackIndex = 0;
let isShuffled = false;
let searchTimeout;
let audioPlayer = null;

// Utils
const shuffleArray = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
};

// Search
const searchTracks = async (query) => {
  if (!query.trim()) return;
  const resultsDiv = document.getElementById('results');
  resultsDiv.innerHTML = '<div id="loading-search">Searching...</div>';
  
  try {
    const response = await fetch(`/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error(await response.text());
    const data = await response.json();
    
    resultsDiv.innerHTML = '';
    queue = data.tracks?.items || [];
    currentTrackIndex = 0;
    
    if (queue.length === 0) {
      resultsDiv.innerHTML = '<p>No results found.</p>';
      return;
    }

    queue.forEach(track => {
      const trackDiv = document.createElement('div');
      trackDiv.classList.add('result-item');
      
      const trackInfo = document.createElement('p');
      trackInfo.textContent = `${track.name} by ${track.artists.map(a => a.name).join(', ')}`;
      trackDiv.appendChild(trackInfo);
      
      if (track.album?.images?.[0]) {
        const coverImg = document.createElement('img');
        coverImg.src = track.album.images[0].url;
        trackDiv.appendChild(coverImg);
      }
      
      trackDiv.addEventListener('click', () => {
        fetchLyrics(track);
        playTrack(track);
      });
      
      resultsDiv.appendChild(trackDiv);
    });
  } catch (error) {
    resultsDiv.innerHTML = `<p>Error: ${error.message}</p>`;
    console.error('Search error:', error);
  }
};

// Play track
const playTrack = (track) => {
  audioPlayer = document.getElementById('audioPlayer');
  const playerDiv = document.getElementById('player');
  const resultsDiv = document.getElementById('results');
  const trackInfoDiv = document.getElementById('trackInfo');
  const coverArt = document.getElementById('coverArt');
  const loadingDiv = document.getElementById('loading');

  if (track.preview_url) {
    loadingDiv.style.display = 'block';
    audioPlayer.src = track.preview_url;
    audioPlayer.play().catch(e => {
      console.error('Play error:', e);
      loadingDiv.style.display = 'none';
    });

    trackInfoDiv.textContent = `${track.name} by ${track.artists.map(a => a.name).join(', ')}`;
    coverArt.src = track.album?.images[0]?.url || '';
    coverArt.onerror = () => coverArt.src = '';

    playerDiv.style.display = 'flex';
    resultsDiv.style.display = 'none';
  } else {
    alert('No preview available.');
    loadingDiv.style.display = 'none';
  }

  audioPlayer.onended = playNextTrack;
  audioPlayer.onplay = () => loadingDiv.style.display = 'none';
};

// Navigation
const playNextTrack = () => {
  currentTrackIndex = (currentTrackIndex + 1) % queue.length;
  playTrack(queue[currentTrackIndex]);
};

const playPreviousTrack = () => {
  currentTrackIndex = (currentTrackIndex - 1 + queue.length) % queue.length;
  playTrack(queue[currentTrackIndex]);
};

// Lyrics
const fetchLyrics = async (track) => {
  try {
    const response = await fetch(`/lyrics?track=${encodeURIComponent(track.name)}&artist=${encodeURIComponent(track.artists[0]?.name || '')}`);
    const data = await response.json();
    document.getElementById('lyrics').textContent = data.lyrics || 'Lyrics not available.';
  } catch (error) {
    console.error('Lyrics error:', error);
    document.getElementById('lyrics').textContent = 'Lyrics not available.';
  }
};

// Shuffle toggle
document.getElementById('shuffleButton').addEventListener('click', () => {
  isShuffled = !isShuffled;
  if (queue.length > 0) {
    queue = isShuffled ? shuffleArray(queue) : shuffleArray(queue); // Toggle shuffle
    if (currentTrackIndex < queue.length) {
      playTrack(queue[currentTrackIndex]);
    }
  }
});

// Controls
document.getElementById('searchButton').addEventListener('click', () => {
  searchTracks(document.getElementById('searchInput').value);
});

document.getElementById('searchInput').addEventListener('input', debounce((e) => {
  searchTracks(e.target.value);
}, 500));

document.getElementById('nextButton').addEventListener('click', playNextTrack);
document.getElementById('previousButton').addEventListener('click', playPreviousTrack);

document.getElementById('goBack').addEventListener('click', () => {
  document.getElementById('player').style.display = 'none';
  document.getElementById('results').style.display = 'flex';
  document.getElementById('search').style.display = 'block';
  document.getElementById('searchInput').value = '';
  if (audioPlayer) {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (document.getElementById('player').style.display !== 'none') {
    switch (e.code) {
      case 'Space':
        e.preventDefault();
        if (audioPlayer.paused) audioPlayer.play();
        else audioPlayer.pause();
        break;
      case 'ArrowRight':
        playNextTrack();
        break;
      case 'ArrowLeft':
        playPreviousTrack();
        break;
    }
  } else if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    e.preventDefault();
    document.getElementById('searchButton').click();
  }
});

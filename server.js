const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const axios = require('axios');
const querystring = require('querystring');
require('dotenv').config();
const path = require('path');

const app = express();
const port = process.env.PORT || 8888;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

const client_id = process.env.CLIENT_ID;
const client_secret = process.env.CLIENT_SECRET;

let access_token = '';

const getAccessToken = async () => {
  const response = await axios.post('https://accounts.spotify.com/api/token', querystring.stringify({
    grant_type: 'client_credentials'
  }), {
    headers: {
      'Authorization': 'Basic ' + (Buffer.from(client_id + ':' + client_secret).toString('base64')),
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
  access_token = response.data.access_token;
};

// Fetch access token initially and then refresh it every hour
getAccessToken();
setInterval(getAccessToken, 3600 * 1000);

app.use(helmet());
app.use(cors());
app.use(limiter);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/search', [
  body('q').isLength({ min: 1, max: 100 }).withMessage('Query must be 1-100 chars'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const query = req.query.q;
    const response = await axios.get(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track`, {
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Accept': 'application/json'
      }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Error fetching search results' });
  }
});

app.get('/lyrics', async (req, res) => {
  try {
    const track = req.query.track;
    const artist = req.query.artist;
    // Free lyrics API stub (lyrics.ovh)
    const response = await axios.get(`https://api.lyrics.ovh/v1/${artist}/${track}`);
    res.json({ lyrics: response.data.lyrics || 'Lyrics not found.' });
  } catch (error) {
    console.error('Lyrics error:', error.message);
    res.status(500).json({ error: 'Lyrics not available' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
  console.log(`Health check: http://localhost:${port}/health`);
});

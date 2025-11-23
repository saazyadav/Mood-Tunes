const mongoose = require('mongoose');

// Define the schema (the blueprint)
const songSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  file: { type: String, default: 'music/default.mp3' } // Default file if none provided
});

// Create the model
const Song = mongoose.model('Song', songSchema);

// Export it so server.js can use it
module.exports = Song;
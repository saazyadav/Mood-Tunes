const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

// Models
const Song = require('./models/Song');
const User = require('./models/User');

const app = express();
const PORT = 3000;

// =======================================================
// 1. MIDDLEWARE AND CONFIG
// =======================================================

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// =======================================================
// 2. CONNECT TO MONGODB ATLAS
// =======================================================

// IMPORTANT: Replace <db_username> and <db_password> with your actual user credentials
mongoose
mongoose.connect("mongodb+srv://saazyadav7319:Xuv3000@cluster0.elnvfnb.mongodb.net/moodtunes?retryWrites=true&w=majority&appName=Cluster0")
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => console.log('❌ MongoDB Connection Error:', err.message));


// =======================================================
// 3. AUTH ROUTES (SIGNUP / LOGIN)
// =======================================================

// GET: Login Page (Landing)
app.get('/', (req, res) => {
  res.render('signin', { page: 'auth', error: null, message: null });
});

// GET: Signup Page
app.get('/signup', (req, res) => {
  res.render('signup', { page: 'auth', error: null });
});

// POST: Signup - Save User in MongoDB Atlas
app.post('/signup', async (req, res) => {
  const { name, email, password, confirm_password } = req.body;

  try {
    // Password match check
    if (password !== confirm_password) {
      return res.render('signup', {
        page: 'auth',
        error: 'Passwords do not match!'
      });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.render('signup', {
        page: 'auth',
        error: 'Email is already registered! Please log in.'
      });
    }

    // Create user
    const user = new User({ name, email, password });
    await user.save();

    return res.render('signin', {
      page: 'auth',
      error: null,
      message: 'Account created successfully! Please log in.'
    });

  } catch (err) {
    console.error(err);
    res.render('signup', {
      page: 'auth',
      error: 'Signup failed due to server error.'
    });
  }
});

// GET: /login (if user types manually)
app.get('/login', (req, res) => {
  res.render('signin', { page: 'auth', error: null, message: null });
});

// POST: Login - Verify from MongoDB
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check user
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('signin', {
        page: 'auth',
        error: 'No account found with that email.',
        message: null
      });
    }

    // Validate password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('signin', {
        page: 'auth',
        error: 'Incorrect password.',
        message: null
      });
    }

    // SUCCESS
    return res.redirect('/home');

  } catch (err) {
    console.log(err);
    return res.render('signin', {
      page: 'auth',
      error: 'Login failed due to server error.',
      message: null
    });
  }
});


// =======================================================
// 4. MAIN PAGE ROUTES
// =======================================================

app.get('/home', (req, res) => {
  res.render('home', { page: 'home' });
});

app.get('/library', (req, res) => {
  res.render('library', { page: 'library' });
});

app.get('/moods', (req, res) => {
  res.render('moods', { page: 'moods' });
});

app.get('/radio', (req, res) => {
  res.render('radio', { page: 'radio' });
});

app.get('/downloaded', (req, res) => {
  res.render('downloaded', { page: 'downloaded' });
});


// =======================================================
// 5. LIKED SONGS ROUTES (MongoDB Songs Collection)
// =======================================================

app.get('/liked', async (req, res) => {
  try {
    const songs = await Song.find({});
    res.render('liked', { page: 'liked', songs });
  } catch (err) {
    res.status(500).send('Error loading liked songs');
  }
});

app.post('/liked/add', async (req, res) => {
  const { title, artist } = req.body;
  try {
    await new Song({ title, artist, file: 'music/default.mp3' }).save();
    res.redirect('/liked');
  } catch {
    res.status(500).send('Error adding song');
  }
});

app.get('/liked/edit/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    res.render('edit-song', { page: 'liked', song });
  } catch {
    res.status(404).send('Song not found');
  }
});

app.post('/liked/update/:id', async (req, res) => {
  try {
    const { title, artist } = req.body;
    await Song.findByIdAndUpdate(req.params.id, { title, artist });
    res.redirect('/liked');
  } catch {
    res.status(500).send('Error updating song');
  }
});

app.post('/liked/delete/:id', async (req, res) => {
  try {
    await Song.findByIdAndDelete(req.params.id);
    res.redirect('/liked');
  } catch {
    res.status(500).send('Error deleting song');
  }
});

// =======================================================
// 6. START SERVER
// =======================================================

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

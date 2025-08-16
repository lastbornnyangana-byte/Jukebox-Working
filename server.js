const http = require('http');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const mm = require('music-metadata'); // For reading MP3 tags
const chokidar = require('chokidar'); // Our new file watcher

// --- Main Server Logic (no changes here) ---
const server = http.createServer((req, res) => {
    // ... (This entire section remains the same as before) ...
    console.log(`Request for ${req.method} ${req.url}`);
    if (req.url === '/api/songs' && req.method === 'GET') {
        console.log("Fetching songs from database...");
        db.all("SELECT * FROM songs ORDER BY votes DESC, title ASC", [], (err, rows) => {
            if (err) {
                console.error("Database error on SELECT:", err.message);
                return res.writeHead(500).end('Server error');
            }
            console.log(`Fetched ${rows.length} songs successfully.`);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(rows));
        });
    } else if (req.url.startsWith('/api/vote/') && req.method === 'POST') {
        const id = req.url.split('/')[3];
        console.log(`Registering vote for song ID: ${id}`);
        db.run('UPDATE songs SET votes = votes + 1 WHERE id = ?', [id], function(err) {
            if (err) {
                console.error("Database error on UPDATE:", err.message);
                return res.writeHead(500).end('Server error');
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Vote successful!' }));
        });
    } else { 
        let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
        fs.readFile(filePath, (error, content) => {
            if (error) return res.writeHead(404).end('Error: File not found');
            res.writeHead(200).end(content);
        });
    }
});

// --- File Watching and Database Logic ---

const musicFolderPath = path.join(__dirname, 'music');

// A function to add one song to the database
async function addSongToDb(filepath) {
    try {
        const metadata = await mm.parseFile(path.join(musicFolderPath, filepath));
        const artist = metadata.common.artist || 'Unknown Artist';
        const title = metadata.common.title || filepath.replace('.mp3', '');
        
        const sql = `INSERT OR IGNORE INTO songs (artist, title, filepath) VALUES (?, ?, ?)`;
        db.run(sql, [artist, title, filepath], (err) => {
            if (err) return console.error("DB Insert Error:", err.message);
            console.log(`✅ Automatically added to database: ${artist} - ${title}`);
        });
    } catch (error) {
        console.error(`Could not read metadata for ${filepath}:`, error.message);
    }
}

// --- Database Connection and Server Start ---
const db = new sqlite3.Database('./jukebox.db', (err) => {
    if (err) {
        return console.error("Failed to open database:", err.message);
    }
    console.log('✅ Connected to the jukebox database.');
    
    // Start the server
    const port = 3000;
    server.listen(port, () => {
        console.log(`🚀 Server is running! Open http://localhost:${port} in your browser.`);
        
        // NEW: Start watching the music folder
        console.log(`👀 Watching for new songs in: ${musicFolderPath}`);
        const watcher = chokidar.watch(musicFolderPath, {
            ignored: /^\./, // ignore dotfiles
            persistent: true,
            ignoreInitial: true, // Don't fire 'add' for existing files, only new ones
        });
        
        // When a new file is added, run our function
        watcher.on('add', (filepath) => {
            // We get the full path, so we just need the filename
            const filename = path.basename(filepath);
            console.log(`📂 New file detected: ${filename}`);
            if (path.extname(filename).toLowerCase() === '.mp3') {
                addSongToDb(filename);
            }
        });
    });
});
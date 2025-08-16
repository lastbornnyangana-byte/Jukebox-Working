const fs = require('fs/promises');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const mm = require('music-metadata');

const musicFolderPath = path.join(__dirname, 'music');
const dbPath = path.join(__dirname, 'jukebox.db');
const db = new sqlite3.Database(dbPath);

async function updateLibrary() {
    console.log('--- Starting Library Update ---');

    // Step 1: Create the table with the correct structure
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS songs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            artist TEXT NOT NULL,
            title TEXT NOT NULL,
            filepath TEXT NOT NULL UNIQUE,
            votes INTEGER DEFAULT 0
        )`, async (err) => {
            if (err) return console.error("Error creating table:", err.message);
            console.log('Table is ready.');

            // Step 2: Scan the music folder
            try {
                console.log(`Scanning folder: ${musicFolderPath}`);
                const files = await fs.readdir(musicFolderPath);
                const insertSql = `INSERT OR IGNORE INTO songs (artist, title, filepath) VALUES (?, ?, ?)`;
                const insertStatement = db.prepare(insertSql);

                for (const file of files) {
                    if (path.extname(file).toLowerCase() === '.mp3') {
                        const filePath = path.join(musicFolderPath, file);
                        try {
                            const metadata = await mm.parseFile(filePath);
                            const artist = metadata.common.artist || 'Unknown Artist';
                            const title = metadata.common.title || file.replace('.mp3', '');

                            insertStatement.run(artist, title, file);
                            console.log(`+ Added: ${artist} - ${title}`);
                        } catch (error) {
                            console.error(`Could not read metadata for ${file}:`, error.message);
                        }
                    }
                }

                insertStatement.finalize((err) => {
                    if (err) return console.error("Error finalizing inserts:", err.message);
                    console.log('--- Library Update Finished ---');
                    db.close();
                });

            } catch (error) {
                console.error('Error scanning music folder:', error.message);
                db.close();
            }
        });
    });
}

updateLibrary();
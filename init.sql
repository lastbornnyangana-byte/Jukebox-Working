-- Recreate the songs table for the Jukebox project

DROP TABLE IF EXISTS songs;

CREATE TABLE songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    artist TEXT NOT NULL,
    title TEXT NOT NULL,
    filepath TEXT NOT NULL,
    votes INTEGER DEFAULT 0
);

-- Insert some sample songs
INSERT INTO songs (artist, title, filepath, votes) VALUES
('Bob Marley', 'Three Little Birds', 'songs/three_little_birds.mp3', 0),
('Brenda Fassie', 'Weekend Special', 'songs/weekend_special.mp3', 0),
('Johnny Clegg', 'Scatterlings of Africa', 'songs/scatterlings.mp3', 0),
('Miriam Makeba', 'Pata Pata', 'songs/pata_pata.mp3', 0),
('TKZee', 'Shibobo', 'songs/shibobo.mp3', 0);

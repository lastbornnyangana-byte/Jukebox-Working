console.log("Jukebox script loaded!");

const audioPlayer = new Audio();
document.body.appendChild(audioPlayer);
const nowPlayingElement = document.getElementById('current-song');
const songListElement = document.getElementById('song-list');
const queueListElement = document.getElementById('queue-list'); 
const playPauseBtn = document.getElementById('play-pause-btn');
const skipBtn = document.getElementById('skip-btn');

let songQueue = [];

function updateQueueDisplay() {
    queueListElement.innerHTML = '';
    songQueue.forEach(song => {
        const queueItem = document.createElement('li');
        queueItem.innerText = `${song.artist} - ${song.title}`;
        queueListElement.appendChild(queueItem);
    });
}

function playNextInQueue() {
    updateQueueDisplay();
    if (songQueue.length > 0) {
        const nextSong = songQueue.shift();
        nowPlayingElement.innerText = `${nextSong.artist} - ${nextSong.title}`;
        audioPlayer.src = `/music/${nextSong.filepath}`;
        audioPlayer.play();
        playPauseBtn.innerText = 'Pause';
    } else {
        nowPlayingElement.innerText = '---';
        playPauseBtn.innerText = 'Play';
    }
}

audioPlayer.addEventListener('ended', () => playNextInQueue());
playPauseBtn.addEventListener('click', () => {
    if (audioPlayer.paused) {
        audioPlayer.play();
        if(audioPlayer.src) playPauseBtn.innerText = 'Pause';
    } else {
        audioPlayer.pause();
        playPauseBtn.innerText = 'Play';
    }
});
skipBtn.addEventListener('click', () => playNextInQueue());

function voteForSong(songId) {
    fetch(`/api/vote/${songId}`, { method: 'POST' })
        .then(response => response.json())
        .then(data => {
            console.log(data.message);
            fetchAndDisplaySongs(); 
        });
}

function displaySongs(songs) {
    songListElement.innerHTML = '<h2>Request a Song:</h2>'; 

    songs.forEach(song => {
        const songItem = document.createElement('div');
        songItem.className = 'song-item';
        const songDetails = document.createElement('div');
        songDetails.className = 'song-details';
        const voteButton = document.createElement('button');
        voteButton.className = 'vote-button';
        voteButton.innerText = 'Vote';
        voteButton.addEventListener('click', () => voteForSong(song.id));
        const voteCount = document.createElement('span');
        voteCount.className = 'vote-count';
        voteCount.innerText = `Votes: ${song.votes}`;
        const songTitle = document.createElement('p');
        songTitle.className = 'song-title';
        songTitle.innerText = `${song.artist} - ${song.title}`;
        const requestButton = document.createElement('button');
        requestButton.className = 'request-button';
        requestButton.innerText = 'Request';
        requestButton.addEventListener('click', () => {
            songQueue.push(song);
            updateQueueDisplay();
            if (audioPlayer.paused) {
                playNextInQueue();
            }
        });
        
        songDetails.appendChild(voteButton);
        songDetails.appendChild(voteCount);
        songDetails.appendChild(songTitle);
        songItem.appendChild(songDetails);
        songItem.appendChild(requestButton);
        songListElement.appendChild(songItem);
    });
}

function fetchAndDisplaySongs() {
    fetch('/api/songs')
        .then(response => response.json())
        .then(data => {
            displaySongs(data);
        });
}

fetchAndDisplaySongs();
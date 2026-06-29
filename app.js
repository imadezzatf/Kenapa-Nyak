// Database lagu lokal langsung pakai aset audio publik (langsung bunyi gratis)
const SONG_DATABASE = {
    "acoustic": { title: "Acoustic Chill", url: "https://commondatastorage.googleapis.com/codeskulptor-demos/DDR_assets/Sevish_-__nbsp_.mp3" },
    "ukulele": { title: "Ukulele Groove", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
    "jazz": { title: "Jazzy Vibes", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
};

const MAX_SIZE = 5;

class CircularQueue {
    constructor(size) {
        this.size = size;
        this.queue = new Array(size).fill(null);
        this.front = -1;
        this.rear = -1;
    }
    isFull() { return (this.rear + 1) % this.size === this.front; }
    isEmpty() { return this.front === -1; }
    enqueue(tableNum) {
        if (this.isFull()) return false;
        if (this.isEmpty()) this.front = 0;
        this.rear = (this.rear + 1) % this.size;
        this.queue[this.rear] = tableNum;
        return true;
    }
    dequeue() {
        if (this.isEmpty()) return null;
        const data = this.queue[this.front];
        this.queue[this.front] = null;
        if (this.front === this.rear) {
            this.front = -1; this.rear = -1;
        } else {
            this.front = (this.front + 1) % this.size;
        }
        return data;
    }
}

const songQueue = new CircularQueue(MAX_SIZE);
const tableSongs = {};

// DOM Elements
const requestForm = document.getElementById('requestForm');
const noMejaInput = document.getElementById('noMeja');
const pilihanLaguSelect = document.getElementById('pilihanLagu');
const formMessage = document.getElementById('formMessage');
const currentTitle = document.getElementById('currentTitle');
const currentMeja = document.getElementById('currentMeja');
const btnNext = document.getElementById('btnNext');
const queuePtr = document.getElementById('queuePtr');
const queueGrid = document.getElementById('queueGrid');
const audioElement = document.getElementById('audioElement');

requestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const tableNum = parseInt(noMejaInput.value);
    const songKey = pilihanLaguSelect.value;
    const songData = SONG_DATABASE[songKey];

    if (!tableSongs[tableNum]) tableSongs[tableNum] = [];

    if (songQueue.queue.includes(tableNum)) {
        tableSongs[tableNum].push(songData);
        showMsg(`Meja ${tableNum}: Lagu dicadangkan untuk putaran berikutnya.`, 'info');
    } else {
        if (songQueue.isFull()) {
            alert('Antrean penuh, tunggu operator memproses lagu dulu!');
            return;
        }
        tableSongs[tableNum].push(songData);
        songQueue.enqueue(tableNum);
        showMsg(`Sukses masuk antrean utama!`, 'success');
    }
    pilihanLaguSelect.selectedIndex = 0;
    updateUI();
});

btnNext.addEventListener('click', () => {
    audioElement.pause(); // Stop lagu lama

    const activeTable = songQueue.dequeue();
    if (activeTable !== null) {
        const nextTrack = tableSongs[activeTable].shift();
        
        // Tampilkan info & mainkan musik asli
        currentTitle.innerText = nextTrack.title;
        currentMeja.innerText = `Dimainkan untuk Meja ${activeTable}`;
        
        audioElement.src = nextTrack.url;
        audioElement.play(); // Beneran bunyi di browser!

        // Masukkan kembali ke antrean jika meja ini masih punya sisa lagu request
        if (tableSongs[activeTable].length > 0) {
            setTimeout(() => {
                if (!songQueue.isFull()) {
                    songQueue.enqueue(activeTable);
                    updateUI();
                }
            }, 500);
        }
    }
    updateUI();
});

function updateUI() {
    queuePtr.innerText = `Front Index: ${songQueue.front} | Rear Index: ${songQueue.rear}`;
    btnNext.disabled = songQueue.isEmpty();
    queueGrid.innerHTML = '';

    for (let i = 0; i < MAX_SIZE; i++) {
        const valMeja = songQueue.queue[i];
        const slot = document.createElement('div');
        slot.className = 'slot';

        if (valMeja !== null) {
            slot.classList.add('filled');
            slot.innerHTML = `<div class="m-id">M-${valMeja}</div><div class="s-count">${tableSongs[valMeja].length} Lagu</div>`;
        } else {
            slot.innerHTML = `<div class="m-id" style="opacity:0.1">-</div>`;
        }
        slot.innerHTML += `<div class="idx">[${i}]</div>`;

        if (!songQueue.isEmpty()) {
            if (i === songQueue.front) { slot.classList.add('is-front'); slot.innerHTML += `<span class="badge-ptr f">Front</span>`; }
            if (i === songQueue.rear) { slot.classList.add('is-rear'); slot.innerHTML += `<span class="badge-ptr r">Rear</span>`; }
        }
        queueGrid.appendChild(slot);
    }
}

function showMsg(text, type) {
    formMessage.innerText = text;
    formMessage.className = `status-msg ${type}`;
}

updateUI();
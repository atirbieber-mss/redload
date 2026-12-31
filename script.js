
const $ = (s) => document.querySelector(s);

const form = $('#downloadForm');
const input = $('#mediaUrl');
const detected = $('#detected');
const result = $('#resultBox');
const submit = $('#submitBtn');

const historyList = $('#historyList');
const clearHistory = $('#clearHistory');

const API_URL = 'https://api.nexadev.my.id/api/aio';

const platformRules = [
  { name: 'TikTok', hosts: ['tiktok.com'], icon: '♪' },
  { name: 'Instagram', hosts: ['instagram.com'], icon: '◎' },
  { name: 'YouTube', hosts: ['youtube.com', 'youtu.be'], icon: '▶' },
  { name: 'Facebook', hosts: ['facebook.com', 'fb.watch'], icon: 'f' },
  { name: 'X', hosts: ['x.com', 'twitter.com'], icon: '𝕏' }
];

// DETEKSI PLATFORM
function detectPlatform(value) {
  try {
    if (!value.trim()) return null;

    const url = new URL(
      /^https?:\/\//i.test(value) ? value : 'https://' + value
    );

    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');

    return platformRules.find(platform =>
      platform.hosts.some(host =>
        hostname === host || hostname.endsWith('.' + host)
      )
    ) || null;
  } catch {
    return null;
  }
}

// UPDATE DETEKSI
function updateDetection() {
  const platform = detectPlatform(input.value);

  if (platform) {
    detected.innerHTML =
      `<span class="detect-dot"></span> ${platform.icon} ${platform.name} terdeteksi`;
    detected.classList.add('is-detected');
  } else {
    detected.innerHTML =
      '<span class="detect-dot"></span> Belum terdeteksi';
    detected.classList.remove('is-detected');
  }
}

input.addEventListener('input', updateDetection);
input.addEventListener('change', updateDetection);
input.addEventListener('paste', () => {
  setTimeout(updateDetection, 100);
});

// PENYIMPANAN RIWAYAT
const STORAGE_KEY = 'redload_history';

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// TAMPILKAN RIWAYAT
function renderHistory() {
  const history = getHistory();

  historyList.replaceChildren();

  if (history.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-history';

    const icon = document.createElement('span');
    icon.textContent = '◷';

    const message = document.createElement('p');
    message.textContent =
      'Belum ada aktivitas. Tautan yang kamu periksa akan muncul di sini.';

    empty.append(icon, message);
    historyList.appendChild(empty);
    return;
  }

  history.forEach(item => {
    const card = document.createElement('div');
    card.className = 'history-item';

    const info = document.createElement('div');
    info.className = 'history-info';

    const name = document.createElement('b');
    name.textContent = `${item.icon} ${item.platform}`;

    const url = document.createElement('p');
    url.textContent = item.url;

    const date = document.createElement('small');
    date.textContent = item.date;

    info.append(name, url, date);
    card.appendChild(info);

    historyList.appendChild(card);
  });
}

// TAMBAHKAN RIWAYAT
function addHistory(url, platform) {
  const history = getHistory();

  history.unshift({
    url: url,
    platform: platform ? platform.name : 'Tidak dikenal',
    icon: platform ? platform.icon : '↗',
    date: new Date().toLocaleString('id-ID')
  });

  saveHistory(history.slice(0, 30));
  renderHistory();
}

// TOMBOL PERIKSA TAUTAN
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const url = input.value.trim();
  const platform = detectPlatform(url);

  if (!platform) {
    alert('Platform tidak dikenali. Periksa kembali URL kamu.');
    return;
  }

  addHistory(url, platform);

  $('#resultTitle').textContent = 'Tautan berhasil diperiksa';
  $('#resultMessage').textContent =
    `${platform.name} terdeteksi. Riwayat pemeriksaan berhasil disimpan.`;

  result.style.display = 'flex';
});

// HAPUS RIWAYAT
clearHistory.addEventListener('click', () => {
  if (getHistory().length === 0) return;

  if (confirm('Yakin ingin menghapus semua riwayat?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderHistory();
  }
});

// TOMBOL TEMPEL
const pasteBtn = $('#pasteBtn');

if (pasteBtn) {
  pasteBtn.addEventListener('click', async () => {
    try {
      input.value = await navigator.clipboard.readText();
      updateDetection();
    } catch {
      alert('Clipboard tidak dapat diakses. Silakan tempel secara manual.');
    }
  });
}

// JALANKAN SAAT HALAMAN DIBUKA
updateDetection();
renderHistory();
console.log('REDLOAD JAVASCRIPT AKTIF');

console.log('History List:', document.querySelector('#historyList'));
console.log('Clear History:', document.querySelector('#clearHistory'));
console.log('Download Form:', document.querySelector('#downloadForm'));

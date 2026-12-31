
const $ = (s) => document.querySelector(s);

const form = $('#downloadForm');
const input = $('#mediaUrl');
const detected = $('#detected');
const result = $('#resultBox');
const submit = $('#submitBtn');
const historyList = $('#historyList');
const clearHistory = $('#clearHistory');
const pasteBtn = $('#pasteBtn');

const API_URL = 'https://api.nexadev.my.id/api/aio';
const STORAGE_KEY = 'redload_history';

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

// RIWAYAT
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

function addHistory(url, platform) {
  const history = getHistory();

  history.unshift({
    url,
    platform: platform.name,
    icon: platform.icon,
    date: new Date().toLocaleString('id-ID')
  });

  saveHistory(history.slice(0, 30));
  renderHistory();
}

// TAMPILKAN HASIL DOWNLOAD
let downloadResults = document.createElement('div');
downloadResults.className = 'result-downloads';
result.appendChild(downloadResults);


function showDownloads(downloads) {
  downloadResults.replaceChildren();

  if (!Array.isArray(downloads) || downloads.length === 0) {
    downloadResults.textContent =
      'Tidak ada pilihan media yang tersedia.';
    return;
  }

  const heading = document.createElement('h3');
  heading.textContent = 'Pilihan media';
  downloadResults.appendChild(heading);

  downloads.forEach(item => {
    if (!item.url) return;

    let safeUrl;

    try {
      safeUrl = new URL(item.url);
      if (safeUrl.protocol !== 'https:') return;
    } catch {
      return;
    }

    const type = (item.type || '').toLowerCase();
    const isAudio = type.includes('audio');
    const isHD = type.includes('hd');

    const card = document.createElement('div');
    card.className = 'download-card';

    const icon = document.createElement('div');
    icon.className = 'download-card-icon';
    icon.textContent = isAudio ? '♫' : '▶';

    const info = document.createElement('div');
    info.className = 'download-card-info';

    const title = document.createElement('b');
    title.textContent = isAudio ? 'Audio' : isHD ? 'Video HD' : 'Video';

    const description = document.createElement('small');
    description.textContent = item.type;

    const link = document.createElement('a');
    link.className = 'download-link';
    link.href = safeUrl.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '↓ Download';

    info.append(title, description);
    card.append(icon, info, link);
    downloadResults.appendChild(card);
  });
}
q

// PERIKSA DAN PROSES TAUTAN
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = input.value.trim();
  const platform = detectPlatform(url);

  if (!platform) {
    alert('Platform tidak dikenali. Periksa kembali URL kamu.');
    return;
  }

  try {
    submit.disabled = true;
    submit.querySelector('span').textContent = 'Memproses...';

    result.style.display = 'flex';
    $('#resultTitle').textContent = 'Sedang memeriksa tautan';
    $('#resultMessage').textContent =
      'Mohon tunggu, REDLOAD sedang menghubungi layanan API.';

    downloadResults.replaceChildren();

    const apiUrl = new URL(API_URL);
    apiUrl.searchParams.set('url', url);

    const response = await fetch(apiUrl.toString());
    console.log('API RESPONSE:', response.status);
    if (!response.ok) {
      throw new Error(`Server memberikan kode ${response.status}`);
    }

    const data = await response.json();
    console.log('API DATA:', data);
    if (!data.status || !Array.isArray(data.downloads)) {
      throw new Error('API tidak berhasil memproses tautan ini.');
    }

    addHistory(url, platform);

    $('#resultTitle').textContent = 'Media berhasil diproses';
    $('#resultMessage').textContent =
      data.title || `${platform.name} berhasil diproses.`;

    showDownloads(data.downloads);

  } catch (error) {
    $('#resultTitle').textContent = 'Pemrosesan gagal';
    $('#resultMessage').textContent =
      error.message.includes('Failed to fetch')
        ? 'Tidak dapat menghubungi API. Periksa koneksi atau izin CORS dari penyedia API.'
        : error.message;

    downloadResults.replaceChildren();

  } finally {
    submit.disabled = false;
    submit.querySelector('span').textContent = 'Periksa tautan';
  }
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

// SAAT HALAMAN DIBUKA
updateDetection();
renderHistory();

console.log('REDLOAD JAVASCRIPT AKTIF');

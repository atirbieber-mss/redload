
const $ = (s) => document.querySelector(s);

const form = $('#downloadForm');
const input = $('#mediaUrl');
const detected = $('#detected');
const result = $('#resultBox');
const submit = $('#submitBtn');

const API_URL = 'https://api.nexadev.my.id/api/aio';

const platformRules = [
  {name:'TikTok',hosts:['tiktok.com','vm.tiktok.com','vt.tiktok.com'],icon:'♪'},
  {name:'Instagram',hosts:['instagram.com'],icon:'◎'},
  {name:'YouTube',hosts:['youtube.com','youtu.be'],icon:'▶'},
  {name:'Facebook',hosts:['facebook.com','fb.watch'],icon:'f'},
  {name:'X',hosts:['x.com','twitter.com'],icon:'𝕏'}
];

function getPlatform(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return platformRules.find(p =>
      p.hosts.some(h => host === h || host.endsWith('.' + h))
    ) || null;
  } catch {
    return null;
  }
}

function showResult(title, message) {
  $('#resultTitle').textContent = title;
  $('#resultMessage').textContent = message;
  result.classList.add('show');

  const old = $('#apiResults');
  if (old) old.remove();
}

function updatePlatform() {
  const p = getPlatform(input.value.trim());

  detected.innerHTML = p
    ? `<span class="detect-dot"></span> ${p.name}`
    : '<span class="detect-dot"></span> Belum terdeteksi';
}

input.addEventListener('input', updatePlatform);

$('#pasteBtn').addEventListener('click', async () => {
  try {
    input.value = await navigator.clipboard.readText();
    updatePlatform();
    input.focus();
  } catch {
    input.focus();
    showResult(
      'Izin clipboard diperlukan',
      'Tempel tautan secara manual menggunakan menu Paste.'
    );
  }
});

function getHistory() {
  try {
    return JSON.parse(
      localStorage.getItem('redload-history') || '[]'
    );
  } catch {
    return [];
  }
}

function saveHistory(url, platform) {
  const items = [
    {
      url,
      platform: platform?.name || 'Tidak dikenal',
      time: Date.now()
    },
    ...getHistory()
  ].slice(0, 8);

  localStorage.setItem(
    'redload-history',
    JSON.stringify(items)
  );

  renderHistory();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

function renderHistory() {
  const list = $('#historyList');
  const items = getHistory();

  if (!list) return;

  if (!items.length) {
    list.innerHTML = `
      <div class="empty-history">
        <span>◷</span>
        <p>Belum ada aktivitas. Tautan yang kamu periksa akan muncul di sini.</p>
      </div>`;
    return;
  }

  list.innerHTML = items.map(item => `
    <div class="history-item">
      <div class="history-badge">↗</div>
      <div class="history-info">
        <b>${escapeHtml(item.platform)}</b>
        <small>${escapeHtml(item.url)}</small>
      </div>
      <span class="history-time">
        ${new Date(item.time).toLocaleDateString('id-ID')}
      </span>
    </div>
  `).join('');
}

// MENAMPILKAN HASIL API
function renderApiData(data) {
  const old = $('#apiResults');
  if (old) old.remove();

  const container = document.createElement('div');
  container.id = 'apiResults';

  const title = document.createElement('h3');
  title.textContent = data.title || 'Media berhasil ditemukan';
  container.appendChild(title);

  if (data.thumbnail) {
    const img = document.createElement('img');
    img.src = data.thumbnail;
    img.alt = 'Thumbnail media';
    img.loading = 'lazy';

    img.style.width = '100%';
    img.style.maxWidth = '420px';
    img.style.borderRadius = '14px';
    img.style.margin = '15px 0';

    container.appendChild(img);
  }

  if (data.description) {
    const desc = document.createElement('p');
    desc.textContent = data.description;
    container.appendChild(desc);
  }

  const heading = document.createElement('h3');
  heading.textContent = 'Pilihan Download';
  container.appendChild(heading);

  if (Array.isArray(data.downloads)) {
    data.downloads.forEach(item => {
      if (!item.url) return;

      const link = document.createElement('a');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '↓ ' + item.type;

      link.style.display = 'block';
      link.style.padding = '14px';
      link.style.margin = '10px 0';
      link.style.borderRadius = '10px';
      link.style.textDecoration = 'none';

      container.appendChild(link);
    });
  }

  if (!data.downloads?.length) {
    const message = document.createElement('p');
    message.textContent = 'Tidak ada pilihan download tersedia.';
    container.appendChild(message);
  }

  result.appendChild(container);
  result.classList.add('show');
}

// PROSES DOWNLOAD
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const url = input.value.trim();

  let parsed;

  try {
    parsed = new URL(url);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error();
    }
  } catch {
    showResult(
      'URL tidak valid',
      'Masukkan tautan lengkap yang diawali https:// atau http://.'
    );
    return;
  }

  const platform = getPlatform(url);

  if (!platform) {
    showResult(
      'Platform belum dikenali',
      'Periksa kembali tautan media kamu.'
    );
    return;
  }

  saveHistory(url, platform);

  submit.disabled = true;

  const buttonText = submit.querySelector('span');
  const originalText = buttonText.textContent;

  buttonText.textContent = 'Memproses...';

  showResult(
    'Menghubungkan ke REDLOAD',
    'Sedang mengambil informasi media. Mohon tunggu...'
  );

  try {
    const apiUrl = `${API_URL}?url=${encodeURIComponent(url)}`;

    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`Server API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.status || !Array.isArray(data.downloads)) {
      throw new Error(data.error || 'Media tidak berhasil diproses.');
    }

    $('#resultTitle').textContent = 'Media berhasil ditemukan!';
    $('#resultMessage').textContent =
      'Pilih format media yang tersedia di bawah ini.';

    renderApiData(data);

  } catch (error) {
    showResult(
      'Gagal memproses tautan',
      error.message.includes('Failed to fetch')
        ? 'Koneksi API gagal. Periksa koneksi internet atau izin CORS dari server API.'
        : error.message
    );

    console.error('REDLOAD API:', error);

  } finally {
    submit.disabled = false;
    buttonText.textContent = originalText;
  }
});

// HAPUS RIWAYAT
$('#clearHistory').addEventListener('click', () => {
  localStorage.removeItem('redload-history');
  renderHistory();
});

// MENU NAVIGASI
$('#menuToggle').addEventListener('click', () => {
  $('.topbar').classList.toggle('nav-open');
});

document.querySelectorAll('.nav-link').forEach(a => {
  a.addEventListener('click', () => {
    $('.topbar').classList.remove('nav-open');
  });
});

renderHistory();
updatePlatform();

const $ = (s) => document.querySelector(s);

const form = $('#downloadForm');
const input = $('#mediaUrl');
const detected = $('#detected');
const result = $('#resultBox');
const submit = $('#submitBtn');

const API_URL = 'https://api.nexadev.my.id/api/aio';

const platformRules = [
  {
    name: 'TikTok',
    hosts: ['tiktok.com'],
    icon: '♪'
  },
  {
    name: 'Instagram',
    hosts: ['instagram.com'],
    icon: '◎'
  },
  {
    name: 'YouTube',
    hosts: ['youtube.com', 'youtu.be'],
    icon: '▶'
  },
  {
    name: 'Facebook',
    hosts: ['facebook.com', 'fb.watch'],
    icon: 'f'
  },
  {
    name: 'X',
    hosts: ['x.com', 'twitter.com'],
    icon: '𝕏'
  }
];

function detectPlatform(value) {
  try {
    if (!value.trim()) return null;

    const url = new URL(
      /^https?:\/\//i.test(value)
        ? value
        : 'https://' + value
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

updateDetection();

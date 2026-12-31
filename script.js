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
    hosts: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    icon: '♪'
  },
  {
    name: 'Instagram',
    hosts: ['instagram.com'],
    icon: '◎'
  },
  {
    name: 'YouTube',
    hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'],
    icon: '▶'
  },
  {
    name: 'Facebook',
    hosts: ['facebook.com', 'fb.watch', 'm.facebook.com'],
    icon: 'f'
  },
  {
    name: 'X',
    hosts: ['x.com', 'twitter.com'],
    icon: '𝕏'
  }
];

// Fungsi deteksi platform
function detectPlatform(value) {
  try {
    const url = new URL(
      value.match(/^https?:\/\//i) ? value : 'https://' + value
    );

    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');

    return platformRules.find(platform =>
      platform.hosts.some(host =>
        hostname === host || hostname.endsWith('.' + host)
      )
    );
  } catch {
    return null;
  }
}

// Deteksi saat URL diketik
input.addEventListener('input', () => {
  const platform = detectPlatform(input.value.trim());

  if (platform) {
    detected.textContent = `${platform.icon} ${platform.name} terdeteksi`;
    detected.style.display = 'block';
  } else {
    detected.textContent = '';
    detected.style.display = 'none';
  }
});

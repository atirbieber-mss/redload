const $ = (s) => document.querySelector(s);
const form = $('#downloadForm'), input = $('#mediaUrl'), detected = $('#detected');
const result = $('#resultBox'), submit = $('#submitBtn');
const platformRules = [
  {name:'TikTok', hosts:['tiktok.com','www.tiktok.com','vm.tiktok.com','vt.tiktok.com'], icon:'♪'},
  {name:'Instagram', hosts:['instagram.com','www.instagram.com'], icon:'◎'},
  {name:'YouTube', hosts:['youtube.com','www.youtube.com','youtu.be','m.youtube.com'], icon:'▶'},
  {name:'Facebook', hosts:['facebook.com','www.facebook.com','fb.watch','m.facebook.com'], icon:'f'},
  {name:'X', hosts:['x.com','www.x.com','twitter.com','www.twitter.com'], icon:'𝕏'}
];
function getPlatform(value){
  try { const host = new URL(value).hostname.toLowerCase(); return platformRules.find(p => p.hosts.includes(host) || p.hosts.some(h => host.endsWith('.'+h))) || null; }
  catch { return null; }
}
function showResult(title, message){ $('#resultTitle').textContent=title; $('#resultMessage').textContent=message; result.classList.add('show'); }
function updatePlatform(){
  const p=getPlatform(input.value.trim());
  detected.innerHTML=p?`<span class="detect-dot"></span> ${p.name}`:'<span class="detect-dot"></span> Belum terdeteksi';
}
input.addEventListener('input', updatePlatform);
$('#pasteBtn').addEventListener('click', async()=>{
  try { input.value=await navigator.clipboard.readText(); updatePlatform(); input.focus(); }
  catch { input.focus(); showResult('Izin clipboard diperlukan','Tempel tautan secara manual menggunakan menu Paste pada perangkatmu.'); }
});
function getHistory(){try{return JSON.parse(localStorage.getItem('redload-history')||'[]')}catch{return[]}}
function saveHistory(url,platform){
  const items=[{url,platform:platform?.name||'Tidak dikenal',time:Date.now()},...getHistory()].slice(0,8);
  localStorage.setItem('redload-history',JSON.stringify(items)); renderHistory();
}
function renderHistory(){
  const list=$('#historyList'), items=getHistory();
  if(!items.length){list.innerHTML='<div class="empty-history"><span>◷</span><p>Belum ada aktivitas. Tautan yang kamu periksa akan muncul di sini.</p></div>';return}
  list.innerHTML=items.map(item=>`<div class="history-item"><div class="history-badge">↗</div><div class="history-info"><b>${escapeHtml(item.platform)}</b><small>${escapeHtml(item.url)}</small></div><span class="history-time">${new Date(item.time).toLocaleDateString('id-ID')}</span></div>`).join('');
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
form.addEventListener('submit',async e=>{
  e.preventDefault(); const url=input.value.trim(); let parsed;
  try{parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw Error()}catch{showResult('URL tidak valid','Masukkan tautan lengkap yang diawali https:// atau http://.');return}
  const platform=getPlatform(url);
  if(!platform){showResult('Platform belum dikenali','Domain ini belum ada dalam daftar deteksi REDLOAD. Periksa kembali tautannya.');return}
  saveHistory(url,platform);
  submit.disabled=true; submit.querySelector('span').textContent='Memeriksa tautan...';
  showResult('Tautan terdeteksi',`${platform.name} dikenali. Pemeriksaan format berhasil, tetapi pengunduhan belum aktif karena API pemrosesan belum dikonfigurasi.`);
  // GitHub Pages is static hosting; it cannot run Netlify Functions.
  // Link detection works, but real media processing needs a separate authorized API.
  finally{submit.disabled=false;submit.querySelector('span').textContent='Periksa tautan'}
});
$('#clearHistory').addEventListener('click',()=>{localStorage.removeItem('redload-history');renderHistory()});
$('#menuToggle').addEventListener('click',()=>$('.topbar').classList.toggle('nav-open'));
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>$('.topbar').classList.remove('nav-open')));
renderHistory();
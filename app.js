// Share & Care — interactions front-end (aucun serveur : données locales au navigateur)
const page = document.body.dataset.page || '';
document.querySelectorAll('nav a').forEach(a => { if (a.dataset.nav === page) a.classList.add('active'); });

// Effet 3D tilt sur les cartes
document.querySelectorAll('.tilt').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-4px)`;
  });
  el.addEventListener('mouseleave', () => el.style.transform = '');
});

// Compteurs animés + barre de progression
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.querySelectorAll('[data-count]').forEach(el => {
    const target = +el.dataset.count; let v = 0;
    const t = setInterval(() => { v += Math.max(1, target / 40); if (v >= target) { v = target; clearInterval(t); } el.textContent = Math.round(v); }, 30);
  });
  e.target.querySelectorAll('.progress i').forEach(i => i.style.width = i.dataset.w + '%');
  io.unobserve(e.target);
}), { threshold: .3 });
document.querySelectorAll('.stats,.goalbox').forEach(el => io.observe(el));

// Filtres organisations
document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('on')); btn.classList.add('on');
  const f = btn.dataset.filter;
  document.querySelectorAll('[data-type]').forEach(c => c.style.display = (f === 'tous' || c.dataset.type === f) ? '' : 'none');
}));

// Simulateur de don : total de vêtements
const qtyInputs = document.querySelectorAll('.qty');
function updateDon() {
  let total = 0; qtyInputs.forEach(i => total += (+i.value || 0));
  const out = document.getElementById('donTotal'); if (out) out.textContent = total;
  const bar = document.getElementById('donBar'); if (bar) bar.style.width = Math.min(100, total / 200 * 100) + '%';
}
qtyInputs.forEach(i => i.addEventListener('input', updateDon)); updateDon();

// Formulaires : enregistrement local + code de suivi
document.querySelectorAll('form.local-form').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const code = 'SC-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const key = 'sharecare_demands';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  list.push({ code, kind: form.dataset.kind, date: new Date().toISOString(), data });
  localStorage.setItem(key, JSON.stringify(list));
  const box = form.querySelector('.success');
  if (box) { box.innerHTML = `Merci ! Ta demande est enregistrée. Ton code de suivi : <b>${code}</b><br><span class="note">Démo du projet étudiant : la demande reste dans ce navigateur (aucun serveur).</span>`; box.classList.add('show'); }
  form.reset(); updateDon(); renderDemands();
}));

function renderDemands() {
  const el = document.getElementById('myDemands'); if (!el) return;
  const list = JSON.parse(localStorage.getItem('sharecare_demands') || '[]');
  el.innerHTML = list.length ? list.map(d => `<div class="need"><span><b>${d.code}</b> · ${d.kind}</span><span class="tag">${new Date(d.date).toLocaleDateString('fr-FR')}</span></div>`).join('')
    : '<p class="note">Aucune demande enregistrée dans ce navigateur pour le moment.</p>';
}
renderDemands();

// Partager le lien du site
const shareBtn = document.getElementById('shareBtn');
if (shareBtn) shareBtn.addEventListener('click', async () => {
  const url = location.href;
  if (navigator.share) { try { await navigator.share({ title: 'Share & Care', text: 'Donnez avec le cœur, partagez le bonheur', url }); } catch (e) {} }
  else { await navigator.clipboard.writeText(url); shareBtn.textContent = 'Lien copié ✓'; }
});

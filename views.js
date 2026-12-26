// The view counter at the top of the front page. It fills in once and stays still.
fetch('/api/views').then(r => r.ok ? r.json() : null).then(d => {
  const p = document.getElementById('viewcount'); if (!p || !d || !d.views) return;
  p.querySelector('b').textContent = d.views.toLocaleString('en-US');
  p.querySelector('span').textContent = 'page views and counting';
}).catch(() => {});

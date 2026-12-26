// Every lesson is open to everyone. This only remembers people who chose to leave their email (the form on the front page), and sends the sign-up.
(() => {
  let kept = null; // in case the browser won't save anything
  const read = () => { try { return JSON.parse(localStorage.getItem('member')) || kept; } catch (e) { return kept; } };
  const keep = m => { kept = m; try { m ? localStorage.setItem('member', JSON.stringify(m)) : localStorage.removeItem('member'); } catch (e) {} };
  const join = async ({ email, name, website }) => {
    let from = ''; try { from = sessionStorage.getItem('from') || ''; } catch (e) {}
    from = new URLSearchParams(location.search).get('from') || from;
    let r = null; try { r = await fetch('/api/list', { method: 'POST', body: JSON.stringify({ act: 'join', email, name, from, website }) }); } catch (e) {}
    if (!r || !r.ok) return r && r.status === 400 ? 'email' : 'down';
    keep({ email, name, day: new Date().toDateString() });
    if (window.countIt) window.countIt('signup', '/');
    return 'ok';
  };
  window.member = { read, keep, join };
})();

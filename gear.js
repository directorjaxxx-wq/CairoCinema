// Gear links on the Tutorials page. Paste the Amazon Associates tag between the quotes (it looks like name-20).
// While it is empty, the links and the ad note stay hidden.
const TAG = '';
if (TAG) {
  document.getElementById('gearnote').hidden = false;
  document.querySelectorAll('.gear').forEach(p => {
    p.querySelector('a').href = 'https://www.amazon.com/s?k=' + encodeURIComponent(p.dataset.find) + '&tag=' + TAG;
    p.hidden = false;
  });
}

// When a lesson ends, offer the next one and go there after a few seconds. The order matches YouTube.
(() => {
  const order = [["how-to-use-proxies-in-davinci-resolve", "How to use proxies in DaVinci Resolve"], ["what-is-a-key-light", "What is a key light?"], ["what-is-a-fill-light", "What is a fill light?"], ["what-is-a-backlight", "What is a backlight in film?"], ["how-to-set-up-three-point-lighting", "How to set up three point lighting"], ["how-to-use-a-bounce-board", "How to use a bounce board"], ["when-is-golden-hour", "When is golden hour for filming?"], ["what-is-the-rule-of-thirds", "What is the rule of thirds in film?"], ["how-to-split-a-clip-in-davinci-resolve", "How to split a clip in DaVinci Resolve"], ["why-do-they-clap-the-board-in-movies", "Why do they clap the board in movies?"], ["how-to-get-a-blurry-background", "How to get a blurry background in video"], ["why-quiet-moments-matter-in-sound-design", "Why do quiet moments matter in sound design?"], ["what-is-the-180-degree-rule", "What is the 180 degree rule?"], ["what-shutter-speed-for-24-fps", "What shutter speed should you use for 24 fps?"], ["how-to-ripple-delete-in-davinci-resolve", "How to ripple delete in DaVinci Resolve"], ["what-does-a-gaffer-do", "What does a gaffer do on a film set?"], ["how-to-do-a-dolly-zoom", "How to do a dolly zoom"], ["how-to-raise-the-stakes-in-a-scene", "How to raise the stakes in a scene"], ["free-video-editing-software-davinci-resolve", "Is DaVinci Resolve free?"], ["high-angle-vs-low-angle-shot", "High angle vs low angle shots"], ["what-is-a-j-cut", "What is a J cut?"], ["how-to-pace-a-movie", "How to pace a movie"], ["slider-vs-dolly", "Slider vs dolly: what is the difference?"], ["how-to-edit-faster-with-jkl-keys", "How to edit faster with the J, K and L keys"], ["what-is-b-roll", "What is B roll?"], ["why-do-films-light-the-face", "Why do films light the face?"], ["how-to-add-a-cross-dissolve-in-davinci-resolve", "How to add a cross dissolve in DaVinci Resolve"], ["how-to-cut-on-action", "How to cut on action"], ["what-makes-a-good-movie-trailer", "What makes a good movie trailer?"], ["what-is-room-tone", "What is room tone?"], ["how-to-submit-a-film-to-festivals", "How to submit a film to festivals"]];
  const here = location.pathname.replace(/\.html$/, '').split('/').pop();
  const i = order.findIndex(l => l[0] === here), video = document.querySelector('.lesson video');
  if (i < 0 || !video) return;
  const [slug, title] = order[(i + 1) % order.length], url = '/lessons/' + slug + '?play=1';
  const box = document.createElement('div');
  box.className = 'upnext';
  box.innerHTML = '<p>Up next</p><a class="button"></a><button type="button">Stay here</button>';
  const link = box.querySelector('a');
  link.href = url; link.textContent = title;
  const side = document.createElement('div');
  video.replaceWith(side); side.append(video, box);
  let timer;
  const stop = () => { clearInterval(timer); };
  video.addEventListener('ended', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    let left = 6; box.classList.add('on');
    box.querySelector('p').textContent = 'Up next in ' + left;
    stop();
    timer = setInterval(() => { left -= 1; box.querySelector('p').textContent = 'Up next in ' + left; if (left <= 0) { stop(); location.href = url; } }, 1000);
  });
  video.addEventListener('play', () => { stop(); box.querySelector('p').textContent = 'Up next'; });
  box.querySelector('button').addEventListener('click', () => { stop(); box.querySelector('p').textContent = 'Up next'; });
  if (new URLSearchParams(location.search).get('play')) video.play().catch(() => {});
})();

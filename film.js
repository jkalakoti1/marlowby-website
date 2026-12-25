// The film: Box 001 rendered as a sequence of still frames, drawn to a canvas.
// Frames 0-33 play once when the page opens (Marlo flies in). After that, each scroll, swipe
// or arrow key plays one whole scene and rests on it, so the picture never stops halfway.
(() => {
  'use strict';

  const COUNT = 208;
  const PARTS = 7; // each set is packed as media/film/wide-0.js to wide-6.js: opening, every 8th frame, then the rest
  const OPEN = 33; // the opening frame, where the headline sits
  const FPS = 30;
  // Which caption is showing from which frame. null = let the picture speak.
  const CUES = [[0, 0], [44, null], [50, 1], [78, null], [97, 2], [106, null], [112, 3], [127, null], [130, 4], [145, null], [148, 5], [163, null], [166, 6], [181, null], [184, 7], [192, null], [197, 8]];
  // The frame each scene rests on
  const SCENES = [33, 64, 101, 119, 138, 156, 174, 188, 207];
  const LAST = SCENES.length - 1;
  // Chapters on the player: name, first frame, and the scene the button jumps to
  const CHAPTERS = [['Meet the box', 33, 0], ['Lift the lid', 72, 2], ['What is inside', 108, 3], ['The whole city', 196, 8]];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function mountFilm(section, { reduceMotion = false } = {}) {
    const canvas = section.querySelector('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const caps = Array.from(section.querySelectorAll('.cap'));
    const player = section.querySelector('.player');
    const playBtn = section.querySelector('#film-play');
    const dots = section.querySelector('#film-dots');

    let set = ''; // 'wide' or 'tall'
    let frames = []; // encoded pictures (base64), unpacked only when the playhead gets near
    let decoded = new Map(); // ready-to-draw pictures near the playhead
    let busy = new Set();
    let drawn = -1;
    let want = reduceMotion ? OPEN : 0;
    let run = 0; // increases when the frame set changes, so late arrivals are ignored

    /* Loading: each part is a script that calls Marlowby.reel(), which also works from a folder */
    const unpack = (b64) => {
      const raw = atob(b64);
      const a = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) a[i] = raw.charCodeAt(i);
      return new Blob([a], { type: 'image/webp' });
    };
    window.Marlowby.reel = (name, part) => {
      if (name !== set) return;
      Object.keys(part).forEach((i) => { frames[i] = part[i]; });
      prepare(want);
    };
    function load() {
      run += 1;
      const mine = run;
      frames = new Array(COUNT);
      section.classList.remove('is-drawn'); // show the poster until this set's frames arrive
      decoded.forEach((b) => b.close && b.close());
      decoded = new Map();
      busy = new Set();
      drawn = -1;
      let next = 0;
      const pull = () => {
        if (mine !== run || next >= (reduceMotion ? 1 : PARTS)) return;
        const s = document.createElement('script');
        s.src = `./media/film/${set}-${next}.js`;
        next += 1;
        s.onload = s.onerror = () => { s.remove(); pull(); };
        document.head.append(s);
      };
      pull();
      setTimeout(pull, 300); // a second lane once the opening is on its way
    }

    const decode = (b64) => window.createImageBitmap
      ? createImageBitmap(unpack(b64))
      : new Promise((res, rej) => {
          const im = new Image();
          im.onload = () => { URL.revokeObjectURL(im.src); res(im); };
          im.onerror = rej;
          im.src = URL.createObjectURL(unpack(b64));
        });

    /* Keep the frames around the playhead decoded, nearest first, so drawing never waits */
    const AHEAD = 11;
    function prepare(center) {
      decoded.forEach((b, i) => {
        if (Math.abs(i - center) > AHEAD + 5 && i !== drawn) {
          if (b.close) b.close();
          decoded.delete(i);
        }
      });
      for (let d = 0; d <= AHEAD; d += 1) {
        (d ? [center + d, center - d] : [center]).forEach((i) => {
          if (i < 0 || i >= COUNT || !frames[i] || decoded.has(i) || busy.has(i) || busy.size > 8) return;
          busy.add(i);
          const mine = run;
          decode(frames[i]).then((b) => {
            if (mine !== run) { if (b.close) b.close(); return; }
            busy.delete(i);
            decoded.set(i, b);
            if (Math.abs(i - want) <= Math.abs(drawn - want) || drawn < 0) paint();
            prepare(want);
          }, () => { if (mine === run) { busy.delete(i); frames[i] = undefined; } });
        });
      }
      // Nothing at this spot yet: use the closest frame that has arrived
      if (!frames[center] && !decoded.size) {
        for (let d = 1; d < COUNT; d += 1) {
          const i = [center - d, center + d].find((n) => frames[n]);
          if (i !== undefined) {
            if (!busy.has(i)) {
              busy.add(i);
              const mine = run;
              decode(frames[i]).then((b) => { if (mine === run) { busy.delete(i); decoded.set(i, b); paint(); } }, () => busy.delete(i));
            }
            break;
          }
        }
      }
    }

    function nearest(i) {
      let best = null;
      decoded.forEach((pic, n) => { if (!best || Math.abs(n - i) < Math.abs(best[0] - i)) best = [n, pic]; });
      return best;
    }

    function paint() {
      const hit = nearest(want);
      if (!hit || hit[0] === drawn) return;
      const [i, pic] = hit;
      const cw = canvas.width, ch = canvas.height;
      const pw = pic.naturalWidth || pic.width, ph = pic.naturalHeight || pic.height;
      const s = Math.max(cw / pw, ch / ph);
      const fy = set === 'wide' ? 0.86 : 0.5; // when cropping top and bottom, keep the box
      ctx.drawImage(pic, (cw - pw * s) / 2, (ch - ph * s) * fy, pw * s, ph * s);
      drawn = i;
      section.classList.add('is-drawn'); // the canvas now covers the poster
    }

    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextSet = w / h < 0.86 ? 'tall' : 'wide';
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#bdd0f6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawn = -1;
      if (nextSet !== set) {
        set = nextSet;
        load();
      } else paint();
    }

    /* Captions and chapter dots */
    let cue = 0;
    function copy(frame) {
      let on = 0;
      CUES.forEach(([from, c]) => { if (frame >= from) on = c; });
      if (on !== cue) {
        cue = on;
        const order = CUES.filter((c) => c[1] !== null && frame >= c[0]).length - 1;
        caps.forEach((el, i) => {
          el.classList.toggle('is-on', i === on);
          el.classList.toggle('is-past', i < (on ?? order + 1));
        });
      }
      CHAPTERS.forEach(([, from], i) => {
        const end = CHAPTERS[i + 1]?.[1] ?? COUNT - 1;
        const b = dots.children[i];
        b.classList.toggle('is-on', (frame >= from || !i) && (frame < end || i === CHAPTERS.length - 1));
        b.style.setProperty('--p', clamp((frame - from) / (end - from), 0, 1).toFixed(3));
      });
    }

    dots.innerHTML = CHAPTERS.map(([name]) => `<button type="button" aria-label="${name}"><i></i></button>`).join('');
    size();
    let resizeTimer;
    let lastW = innerWidth;
    addEventListener('resize', () => {
      // Phones resize when the address bar slides away; only react to real changes
      if (innerWidth === lastW && Math.abs(canvas.clientHeight - canvas.height / Math.min(devicePixelRatio || 1, 2)) < 120) return;
      lastW = innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(size, 120);
    });

    if (reduceMotion) {
      section.classList.add('is-still', 'is-landed');
      copy(OPEN);
      return;
    }

    const range = () => Math.max(1, section.offsetHeight - innerHeight);
    const top = () => section.getBoundingClientRect().top + scrollY;
    const end = () => top() + range();
    const yFor = (pos) => top() + (pos / LAST) * range();
    const posAt = () => clamp((scrollY - top()) / range(), 0, 1) * LAST;
    const frameFor = (pos) => {
      const i = Math.min(LAST - 1, Math.floor(pos));
      return SCENES[i] + (pos - i) * (SCENES[i + 1] - SCENES[i]);
    };
    const jump = (y) => scrollTo({ top: y, behavior: 'instant' });

    let pos = posAt(); // where the film is, in scenes: 2 = resting on scene 2, 2.5 = between 2 and 3
    let scene = Math.round(pos); // the scene it is resting on or heading for
    let move = null; // the scene change under way
    let held = false; // arrived from below: stay on the last scene until that scroll runs out
    let touching = false;
    let moved = false;

    /* Opening: Marlo flies in, unless the visitor is already scrolling */
    let intro = pos < 0.02 ? 0 : OPEN;
    if (intro === OPEN) section.classList.add('is-landed');
    let introStart = 0;
    let head = intro === OPEN ? frameFor(pos) : 0;
    let last = 0;
    let visible = true;
    let queued = 0;

    function go(to, then) {
      scene = clamp(to, 0, LAST);
      intro = OPEN;
      held = false;
      queued = 0;
      section.classList.add('is-landed');
      const frames = Math.abs(frameFor(scene) - frameFor(pos));
      move = { from: pos, to: scene, start: performance.now(), ms: clamp(200 + frames * 12, 260, 850), t: 0, then };
    }

    function tick(now) {
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (intro < OPEN) {
        // Slow connection: skip the fly-in and show the headline straight away
        if (scrollY - top() > 4 || (!introStart && now > 1800)) intro = OPEN;
        else {
          if (!introStart && decoded.size > 8) introStart = now;
          if (introStart) intro = Math.min(OPEN, ((now - introStart) / 1000) * FPS);
        }
        head = intro;
        if (intro > 17) section.classList.add('is-landed');
      } else {
        if (move) {
          const m = move;
          m.t = clamp((now - m.start) / m.ms, 0, 1);
          const e = m.t < 0.5 ? 2 * m.t * m.t : 1 - 2 * (1 - m.t) * (1 - m.t);
          pos = m.from + (m.to - m.from) * e;
          jump(yFor(pos));
          if (m.t === 1) {
            move = null;
            if (m.then) m.then();
            else if (queued) go(scene + queued);
          }
        } else if (!held) pos = posAt();
        if (pos > 0.05 && !moved) { moved = true; section.classList.add('has-moved'); } // the scroll hint has done its job
        const goal = frameFor(pos);
        head += (goal - head) * (1 - Math.exp(-dt * 26));
        if (Math.abs(goal - head) < 0.05) head = goal;
      }
      const f = Math.round(head);
      if (f !== want || drawn !== f) {
        want = f;
        paint();
        prepare(f);
      }
      copy(intro < OPEN ? 0 : head);
      requestAnimationFrame(tick);
    }
    new IntersectionObserver((e) => {
      const was = visible;
      visible = e[e.length - 1].isIntersecting;
      if (visible && !was) requestAnimationFrame(tick);
      if (!visible) { stop(); move = null; }
    }).observe(section);
    requestAnimationFrame(tick);

    /* Anything else that moves the page (scrollbar, momentum, Tab) also ends on a whole scene */
    let settleTimer;
    let lastY = scrollY;
    function settle() {
      if (move || touching) return;
      const y = scrollY;
      if (held) {
        held = false;
        if (y <= top() + 2) scene = 0; // went all the way to the top
        else if (y < end()) { scene = LAST; jump(end()); }
        pos = scene;
        return;
      }
      if (y >= end() - 1) { scene = LAST; return; }
      const near = Math.round(posAt());
      if (Math.abs(y - yFor(near)) > 1.5) go(near);
      else scene = near;
    }
    addEventListener('scroll', () => {
      const y = scrollY;
      if (!move && lastY > end() + 1 && y < end() - 1) { held = true; scene = LAST; pos = LAST; }
      lastY = y;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 170);
    }, { passive: true });
    addEventListener('resize', () => { if (!move && !held && scrollY < end() - 1 && scene < LAST) jump(yFor(scene)); });

    const busyElsewhere = (t) => getComputedStyle(document.body).overflowY === 'hidden' || (t.closest && t.closest('[role="dialog"], .mobile-menu'));

    /* Past the first or last scene the page scrolls normally */
    const leaves = (dir) => !move && (dir > 0 ? scene === LAST : scene === 0);

    /* Wheel and trackpad. One flick sends events for a second or more as it slows down,
       so only a new push counts as a new scroll. */
    const STEP_PX = 10;
    let wheelAt = 0, wheelDir = 0, low = 0, prev = 0, steady = 0, sum = 0, armed = false, leaving = false, fired = false;
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || busyElsewhere(e.target)) return;
      const now = performance.now();
      const size = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 600 : 1);
      const dir = Math.sign(e.deltaY);
      // A gap only means a new scroll if the push is not still fading (a busy computer can delay events)
      const gap = now - wheelAt;
      const pause = dir !== wheelDir || gap > 450 || (gap > 150 && size > prev * 1.2);
      steady = !pause && size > 30 && size >= prev ? steady + 1 : 0;
      // After a flick has played its scene, its slowing tail never counts: only a clear new push or a turning mouse wheel
      const push = pause || steady >= 4 || (fired ? !move && size > low * 2.5 + 30 : size > low * 1.8 + 12);
      low = push ? size : Math.min(low, size);
      if (pause) { sum = 0; armed = false; leaving = false; fired = false; }
      if (push && (!move || move.t > 0.6)) { armed = true; steady = 0; }
      sum += size;
      wheelAt = now; wheelDir = dir; prev = size;

      const y = scrollY;
      if (y > end() + 1) {
        // Coming back up: land on the last scene and wait for the next scroll
        if (dir < 0 && y - size < end() && e.cancelable) {
          e.preventDefault();
          scene = LAST; pos = LAST; armed = false; fired = true; sum = 0; // the rest of this flick is used up
          jump(end());
        }
        return;
      }
      if (leaves(dir) && (dir < 0 || leaving || armed)) { leaving = true; return; }
      if (e.cancelable) e.preventDefault();
      if (held || !armed || sum < (playing ? 60 : STEP_PX)) return;
      armed = false;
      fired = true;
      sum = 0;
      stop();
      if (move) queued = dir;
      else go(scene + dir);
    }, { passive: false });

    /* Touch: one swipe, one scene */
    let touchY = 0, swipe = '';
    addEventListener('touchstart', (e) => {
      touching = true;
      touchY = e.touches[0].clientY;
      swipe = e.touches.length > 1 || scrollY > end() + 1 || busyElsewhere(e.target) ? 'page' : '';
    }, { passive: true });
    addEventListener('touchmove', (e) => {
      if (swipe === 'page') return;
      const d = touchY - e.touches[0].clientY;
      if (!swipe && d && leaves(Math.sign(d))) { swipe = 'page'; return; }
      if (e.cancelable) e.preventDefault();
      if (swipe || Math.abs(d) < 24) return;
      swipe = 'done';
      stop();
      if (move) queued = Math.sign(d);
      else go(scene + Math.sign(d));
    }, { passive: false });
    const lift = (e) => {
      if (e.touches.length) return;
      touching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 170);
    };
    addEventListener('touchend', lift, { passive: true });
    addEventListener('touchcancel', lift, { passive: true });

    /* Keys */
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { stop(); return; }
      const t = e.target;
      if (e.altKey || e.ctrlKey || e.metaKey || scrollY > end() + 1 || busyElsewhere(t)) return;
      if (t.closest && t.closest('input, textarea, select')) return;
      if (e.key === ' ' && t.closest && t.closest('button, a')) return;
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1
        : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0;
      if (!dir || leaves(dir)) return;
      e.preventDefault();
      stop();
      if (!move) go(scene + dir);
    });

    /* Play: runs scene by scene, with a moment to read each one. Pausing lets the scene finish. */
    let playing = false;
    let playTimer;
    function stop() {
      if (!playing) return;
      playing = false;
      clearTimeout(playTimer);
      if (move) move.then = null;
      player.classList.remove('is-playing');
      playBtn.setAttribute('aria-label', 'Play the film');
    }
    function next() {
      if (!playing) return;
      if (scene >= LAST) { stop(); return; }
      go(scene + 1, () => { playTimer = setTimeout(next, 750); });
    }
    function play() {
      playing = true;
      player.classList.add('is-playing');
      playBtn.setAttribute('aria-label', 'Pause the film');
      if (scene >= LAST) go(0, () => { playTimer = setTimeout(next, 500); });
      else if (move) move.then = () => { playTimer = setTimeout(next, 500); };
      else next();
    }
    playBtn.addEventListener('click', () => (playing ? stop() : play()));
    Array.from(dots.children).forEach((b, i) => b.addEventListener('click', () => { stop(); go(CHAPTERS[i][2]); }));
  }

  window.Marlowby = Object.assign(window.Marlowby || {}, { mountFilm });
})();

/*
  Course site — renders Markdown files in the browser.

  - course.md is the home page. The links to .md files in it (in order)
    become the lesson list in the top bar.
  - Each lesson is a .md file, usually in /lessons.
  - Extra syntax on top of normal Markdown:
      ![Caption](https://youtu.be/VIDEO_ID)   -> embedded video (YouTube, Vimeo, .mp4/.webm)
      ```quiz ... ```                         -> multiple-choice question
      > [!TIP] ...                            -> callout box (NOTE, TIP, IMPORTANT, WARNING)
*/
(() => {
  const HOME = 'course.md';
  const STORE_KEY = 'course-progress:' + location.pathname;

  const $ = (sel) => document.querySelector(sel);
  const els = {
    content: $('.content'),
    end: $('.lesson-end'),
    nav: $('.lessons'),
    list: $('.lesson-list'),
    courseTitle: $('.course-title'),
    progress: $('.progress'),
    progressBar: $('.progress-bar span'),
    progressText: $('.progress-text'),
    main: $('#main'),
  };

  const course = { title: '', lessons: [] }; // lessons: [{ path, route, title }]
  let firstLoad = true;
  let observer = null;

  /* ---------- Progress (saved in this browser only) ---------- */

  const progress = {
    get() {
      try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY)) || []); }
      catch { return new Set(); }
    },
    add(route) {
      const done = this.get();
      if (done.has(route)) return;
      done.add(route);
      try { localStorage.setItem(STORE_KEY, JSON.stringify([...done])); } catch { /* storage unavailable */ }
      renderNav();
    },
  };

  /* ---------- Paths ---------- */

  const isRelative = (url) => !/^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(url);
  const dirOf = (path) => path.slice(0, path.lastIndexOf('/') + 1);
  const resolve = (fromFile, url) => {
    const u = new URL(url, 'https://site.invalid/' + dirOf(fromFile));
    return decodeURIComponent(u.pathname.slice(1)) + u.search + u.hash;
  };
  const toRoute = (mdPath) => mdPath.replace(/\.md$/i, '');
  const currentRoute = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));

  async function fetchText(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    return res.text();
  }

  /* ---------- Markdown -> page ---------- */

  function render(md, filePath) {
    const tpl = document.createElement('template');
    tpl.innerHTML = marked.parse(md);
    const root = tpl.content;

    root.querySelectorAll('pre > code.language-quiz').forEach((code) => {
      code.parentElement.replaceWith(buildQuiz(code.textContent));
    });

    root.querySelectorAll('img').forEach((img) => {
      let src = img.getAttribute('src') || '';
      if (isRelative(src)) src = resolve(filePath, src);
      const video = buildVideo(src, img.getAttribute('alt') || '');
      if (!video) { img.setAttribute('src', src); img.loading = 'lazy'; return; }
      const p = img.parentElement;
      const alone = p && p.tagName === 'P' && p.childNodes.length === 1;
      (alone ? p : img).replaceWith(video);
    });

    root.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (isRelative(href)) {
        const target = resolve(filePath, href);
        a.setAttribute('href', /\.md(#.*)?$/i.test(target) ? '#/' + toRoute(target.replace(/#.*$/, '')) : target);
      } else if (/^https?:/i.test(href)) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
    });

    root.querySelectorAll('blockquote').forEach((bq) => {
      const p = bq.firstElementChild;
      if (!p || p.tagName !== 'P') return;
      const m = p.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
      if (!m) return;
      const kind = m[1].toLowerCase();
      p.innerHTML = p.innerHTML.slice(m[0].length);
      if (!p.textContent.trim() && !p.querySelector('img')) p.remove();
      bq.classList.add('callout', 'callout-' + kind);
      const label = document.createElement('p');
      label.className = 'callout-label';
      label.textContent = kind[0].toUpperCase() + kind.slice(1);
      bq.prepend(label);
    });

    return root;
  }

  function buildVideo(src, caption) {
    let embed = null;
    let m;
    if ((m = src.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) {
      const t = src.match(/[?&](?:t|start)=(\d+)/);
      embed = `https://www.youtube-nocookie.com/embed/${m[1]}${t ? '?start=' + t[1] : ''}`;
    } else if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
      embed = `https://player.vimeo.com/video/${m[1]}`;
    } else if (!/\.(mp4|webm|ogv|ogg|mov|m4v)([?#].*)?$/i.test(src)) {
      return null;
    }

    const fig = document.createElement('figure');
    fig.className = 'video';
    const frame = document.createElement('div');
    frame.className = 'video-frame';
    if (embed) {
      const iframe = document.createElement('iframe');
      iframe.src = embed;
      iframe.title = caption || 'Video';
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.append(iframe);
    } else {
      const video = document.createElement('video');
      video.src = src;
      video.controls = true;
      video.preload = 'metadata';
      frame.append(video);
    }
    fig.append(frame);
    if (caption) {
      const cap = document.createElement('figcaption');
      cap.textContent = caption;
      fig.append(cap);
    }
    return fig;
  }

  /* ---------- Quizzes ----------
     Each answer is marked as soon as it's clicked.
     One right answer: the question ends on the first click.
     Several right answers: keep picking until all of them are found. */

  function parseQuiz(text) {
    const question = [];
    const options = [];
    const explanation = [];
    for (const line of text.split('\n')) {
      const opt = line.match(/^\s*[-*]\s*\[([ xX])\]\s*(.*)$/);
      if (opt) options.push({ text: opt[2], correct: opt[1] !== ' ' });
      else if (/^\s*>/.test(line)) explanation.push(line.replace(/^\s*>\s?/, ''));
      else if (!options.length) question.push(line);
    }
    const answers = options.filter((o) => o.correct).length;
    return {
      question: question.join('\n').trim().replace(/^(Q|Question)\s*[:.]\s*/i, ''),
      options,
      explanation: explanation.join('\n').trim(),
      answers,
      multiple: answers > 1,
    };
  }

  function buildQuiz(text) {
    const quiz = parseQuiz(text);
    const box = document.createElement('section');
    box.className = 'quiz' + (quiz.multiple ? ' quiz-multiple' : '');
    box.setAttribute('aria-label', 'Question');

    if (!quiz.answers) {
      box.innerHTML = '<p class="quiz-error">This question has no right answer yet. Mark one with <code>- [x] Right answer</code>.</p>';
      return box;
    }

    box.innerHTML = `
      <div class="quiz-head">
        <div class="quiz-question">${marked.parse(quiz.question)}</div>
        ${quiz.multiple ? '<p class="quiz-hint"></p>' : ''}
      </div>
      <ul class="quiz-options"></ul>
      <div class="quiz-feedback" aria-live="polite"></div>`;

    const list = box.querySelector('.quiz-options');
    const feedback = box.querySelector('.quiz-feedback');
    const hint = box.querySelector('.quiz-hint');
    let found = 0;
    let misses = 0;

    const updateHint = () => {
      if (hint) hint.textContent = `Choose all that apply. ${found} of ${quiz.answers} found.`;
    };

    const buttons = quiz.options.map((opt) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-option';
      b.innerHTML = '<span class="quiz-mark" aria-hidden="true"></span><span class="quiz-text"></span><span class="quiz-result"></span>';
      b.querySelector('.quiz-text').innerHTML = marked.parseInline(opt.text);
      b.addEventListener('click', () => pick(b, opt));
      li.append(b);
      list.append(li);
      return b;
    });

    function setResult(b, cls, label) {
      b.classList.add(cls);
      b.querySelector('.quiz-result').textContent = label;
      b.setAttribute('aria-disabled', 'true');
    }

    function pick(b, opt) {
      if (box.classList.contains('is-done') || b.getAttribute('aria-disabled') === 'true') return;
      if (opt.correct) { found++; setResult(b, 'is-right', 'Correct'); }
      else { misses++; setResult(b, 'is-wrong', 'Incorrect'); }

      if (quiz.multiple && found < quiz.answers) { updateHint(); return; }
      finish();
    }

    function finish() {
      box.classList.add('is-done', misses ? 'missed-it' : 'got-it');
      buttons.forEach((b, i) => {
        if (b.getAttribute('aria-disabled') === 'true') return;
        if (quiz.options[i].correct) setResult(b, 'is-answer', 'Right answer');
        else b.setAttribute('aria-disabled', 'true');
      });
      updateHint();

      let verdict;
      if (!quiz.multiple) verdict = misses ? 'Not quite. The right answer is highlighted.' : 'Correct.';
      else if (!misses) verdict = `Correct. You found all ${quiz.answers} without a wrong pick.`;
      else verdict = `You found all ${quiz.answers}, with ${misses} wrong pick${misses > 1 ? 's' : ''} along the way.`;

      feedback.innerHTML = `<p class="quiz-verdict">${verdict}</p>` +
        (quiz.explanation ? `<div class="quiz-explain">${marked.parse(quiz.explanation)}</div>` : '') +
        (misses ? '<button type="button" class="quiz-retry">Try again</button>' : '');
      const retry = feedback.querySelector('.quiz-retry');
      if (retry) retry.addEventListener('click', reset);
    }

    function reset() {
      found = 0;
      misses = 0;
      box.classList.remove('is-done', 'got-it', 'missed-it');
      buttons.forEach((b) => {
        b.classList.remove('is-right', 'is-wrong', 'is-answer');
        b.querySelector('.quiz-result').textContent = '';
        b.removeAttribute('aria-disabled');
      });
      feedback.innerHTML = '';
      updateHint();
      buttons[0].focus();
    }

    updateHint();
    return box;
  }

  /* ---------- Course outline ---------- */

  async function loadCourse() {
    const md = await fetchText(HOME);
    const tpl = document.createElement('template');
    tpl.innerHTML = marked.parse(md);
    const h1 = tpl.content.querySelector('h1');
    course.title = h1 ? h1.textContent.trim() : 'Course';
    const seen = new Set();
    tpl.content.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!isRelative(href) || !/\.md$/i.test(href)) return;
      const path = resolve(HOME, href);
      if (seen.has(path) || path === HOME) return;
      seen.add(path);
      course.lessons.push({ path, route: toRoute(path), title: a.textContent.trim() });
    });
    els.courseTitle.textContent = course.title;
  }

  function renderNav() {
    const done = progress.get();
    const here = currentRoute();
    els.list.innerHTML = '';
    let active = null;
    course.lessons.forEach((lesson, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#/' + lesson.route;
      a.innerHTML = `<span class="lesson-num" aria-hidden="true">${i + 1}</span><span class="lesson-name"></span>`;
      a.querySelector('.lesson-name').textContent = lesson.title;
      if (done.has(lesson.route)) {
        li.classList.add('is-done');
        a.insertAdjacentHTML('beforeend', '<span class="visually-hidden"> (completed)</span>');
      }
      if (lesson.route === here) { a.setAttribute('aria-current', 'page'); active = a; }
      li.append(a);
      els.list.append(li);
    });

    // On narrow screens the lesson list scrolls sideways; keep the current lesson in view.
    if (active) {
      const nav = els.nav;
      nav.scrollLeft = Math.max(0, active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2);
    }

    const total = course.lessons.length;
    const count = course.lessons.filter((l) => done.has(l.route)).length;
    els.progress.hidden = total === 0;
    els.progressBar.style.width = total ? (count / total) * 100 + '%' : '0';
    els.progressText.textContent = `${count} of ${total} complete`;
  }

  /* ---------- Routing ---------- */

  async function show() {
    const route = currentRoute();
    const path = route ? route + '.md' : HOME;
    const index = course.lessons.findIndex((l) => l.route === route);
    if (observer) observer.disconnect();

    let md;
    try {
      md = await fetchText(path);
    } catch (err) {
      showError(path, err);
      return;
    }

    const frag = render(md, path);
    const h1 = frag.querySelector('h1');
    if (h1) h1.innerHTML = `<span class="hl">${h1.innerHTML}</span>`;
    if (index >= 0 && h1) {
      const kicker = document.createElement('p');
      kicker.className = 'kicker';
      kicker.textContent = `Lesson ${index + 1} of ${course.lessons.length}`;
      h1.before(kicker);
    }

    els.content.replaceChildren(frag);
    els.content.classList.toggle('is-home', !route);
    document.title = (route && h1 ? h1.textContent + ' – ' : '') + course.title;
    renderNav();

    if (!firstLoad) {
      window.scrollTo(0, 0);
      els.main.focus({ preventScroll: true });
    }
    firstLoad = false;

    // A lesson counts as complete once the reader reaches the bottom of it.
    if (index >= 0 && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          progress.add(route);
          observer.disconnect();
        }
      });
      observer.observe(els.end);
    }
  }

  function showError(path, err) {
    const local = location.protocol === 'file:';
    els.content.innerHTML = `
      <h1>This page couldn’t be loaded</h1>
      <p>The file <code>${path.replace(/</g, '&lt;')}</code> wasn’t found or couldn’t be read (${String(err.message).replace(/</g, '&lt;')}).</p>
      ${local
        ? '<p>You opened the site straight from a folder, and browsers block that. In the site folder, run <code>python3 -m http.server</code> and open <a href="http://localhost:8000">localhost:8000</a>.</p>'
        : '<p>Check that the file exists and that the link in <code>course.md</code> matches its name exactly, including capital letters.</p>'}
      <p><a href="#/">Go to the course overview</a></p>`;
    renderNav();
  }

  window.addEventListener('hashchange', show);

  loadCourse()
    .catch((err) => { course.title = 'Course'; showError(HOME, err); throw err; })
    .then(show)
    .catch(() => {});
})();

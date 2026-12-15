/* The parts of the theme's jQuery bundle (main.min.js) that this site uses, in plain JavaScript:
   2 KB instead of 45 KB, and no forced page layout before the first paint.
   - the top menu moves pages that do not fit into the "More pages" list
   - the Follow button opens the profile links on small screens
   - the page keeps room at the bottom for the footer
   Popups, smooth scrolling and video resizing were only used by the theme's sample pages. */
(function () {
  // content width, as jQuery's .width() gives it
  function width(el) {
    var s = getComputedStyle(el);
    return el.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) -
      parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth);
  }

  /* ----- top menu (priority plus navigation) -----
     Every page's width is measured once, while all are in the bar; then as many as fit stay and the
     rest go into the "More pages" list in one move, so a long page is laid out once, not once per item. */
  var nav = document.getElementById('site-nav');
  if (nav) {
    var btn = nav.querySelector('button');
    var shown = nav.querySelector('.visible-links');
    var more = nav.querySelector('.hidden-links');
    var items = Array.prototype.slice.call(shown.children);
    var sizes = null, btnWidth = 0, trim = 0, fit = items.length;

    var measure = function () {
      items.forEach(function (li) { shown.appendChild(li); });
      btn.classList.remove('hidden');
      btnWidth = width(btn);
      sizes = items.map(function (li) { return li.getBoundingClientRect().width; });
      // the last link in the bar has no right margin: whichever item ends up last is that much narrower
      var gap = function (li) { var a = li.querySelector('a'); return a ? parseFloat(getComputedStyle(a).marginRight) : 0; };
      trim = items.length > 1 ? gap(items[items.length - 2]) - gap(items[items.length - 1]) : 0;
      sizes[items.length - 1] += trim;
      fit = items.length;
    };

    var update = function () {
      if (!sizes) measure();
      var space = width(nav) - btnWidth - 30 + trim, used = 0, k = 0;
      while (k < items.length && used + sizes[k] <= space) used += sizes[k++];
      if (k === fit && sizes.length) { btn.classList.toggle('hidden', k === items.length); return; }
      fit = k;
      items.forEach(function (li, i) { (i < k ? shown : more).appendChild(li); });
      var all = k === items.length;
      btn.classList.toggle('hidden', all);
      if (all) { more.classList.add('hidden'); btn.classList.remove('close'); btn.setAttribute('aria-expanded', 'false'); }
      btn.setAttribute('count', items.length - k);
    };

    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      var open = more.classList.toggle('hidden') === false;
      btn.classList.toggle('close', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    // first run after the browser's own layout, so loading the page forces nothing; later on every resize
    if (window.ResizeObserver) new ResizeObserver(function () { update(); }).observe(nav);
    else update();
    window.addEventListener('resize', update);
    // menu words get wider when the web font arrives: measure again
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (sizes) { sizes = null; update(); } });
  }

  /* ----- Follow button (small screens) ----- */
  var follow = document.querySelector('.author__urls-wrapper button');
  var links = document.querySelector('.author__urls-wrapper .author__urls');
  if (follow && links) {
    follow.setAttribute('aria-expanded', 'false');
    follow.addEventListener('click', function () {
      var open = !follow.classList.contains('open');
      follow.classList.toggle('open', open);
      follow.setAttribute('aria-expanded', String(open));
      if (open) links.style.display = 'block';
      var fade = links.animate && links.animate({ opacity: open ? [0, 1] : [1, 0] }, 200);
      if (!open) { if (fade) fade.onfinish = function () { if (!follow.classList.contains('open')) links.style.display = ''; }; else links.style.display = ''; }
    });
    // wide screens always show the links (in CSS); reset the small-screen state when crossing over
    var wide = window.matchMedia('(min-width: 925px)');
    var reset = function () { follow.classList.remove('open'); follow.setAttribute('aria-expanded', 'false'); links.style.display = ''; };
    if (wide.addEventListener) wide.addEventListener('change', reset); else if (wide.addListener) wide.addListener(reset);
  }

  /* ----- room for the footer (it sits at the very bottom, outside the page flow) ----- */
  var footer = document.querySelector('.page__footer');
  if (footer) {
    var bump = function () {
      var s = getComputedStyle(footer);
      document.body.style.marginBottom = (footer.offsetHeight + parseFloat(s.marginTop) + parseFloat(s.marginBottom)) + 'px';
    };
    if (window.ResizeObserver) new ResizeObserver(bump).observe(footer);   // measured after layout, so nothing is forced
    else { bump(); window.addEventListener('resize', bump); }
  }
})();

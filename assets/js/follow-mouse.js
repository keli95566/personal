/* Two pictures answer the mouse while it is over them, and settle back when it leaves:
   - the banner is split in depth, so moving the mouse is like leaning to look around the people
     in front of the tunnel, and the butterfly drifts towards the pointer
   - the portrait leans a little towards the pointer, with a soft light behind that side
   Mouse only. Touch screens and "reduce motion" keep the plain pictures and load nothing extra. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // calls draw(x, y) with a smoothed pointer position: -1..1 across the element, 0 at rest
  function follow(el, speed, draw) {
    var x = 0, y = 0, toX = 0, toY = 0, frame = 0, last = 0;

    function step(now) {
      var ease = 1 - Math.exp(-Math.min(now - last, 50) / speed);
      last = now;
      x += (toX - x) * ease;
      y += (toY - y) * ease;
      var settled = Math.abs(toX - x) + Math.abs(toY - y) < 0.002;
      if (settled) { x = toX; y = toY; }
      draw(x, y);
      frame = settled ? 0 : requestAnimationFrame(step);
    }
    function go(a, b) {
      toX = a; toY = b;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    }
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var box = el.getBoundingClientRect();
      go(Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width * 2 - 1)),
         Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height * 2 - 1)));
    });
    el.addEventListener('pointerleave', function () { go(0, 0); });
  }

  /* ----- banner ----- */
  // [file, sideways travel, up/down travel], in % of the picture; near things move against the mouse, far ones with it
  var DEPTH = [['tunnel', 0.7, 0.8], ['headset', -1.2, -1.0], ['agent', -1.0, -0.8], ['butterfly', 0, 0]];
  var FLY_X = -0.27, FLY_Y = -0.57;        // where the butterfly rests, -1..1

  function banner(figure) {
    var flat = figure.querySelector('img');
    var stack = document.createElement('div');
    stack.className = 'dream__layers';
    stack.setAttribute('aria-hidden', 'true');
    var layers = DEPTH.map(function (d) {
      var img = new Image();
      img.alt = '';
      img.className = 'dream__' + d[0];
      img.src = figure.getAttribute('data-layers') + d[0] + '.webp';
      stack.appendChild(img);
      return img;
    });
    // the single picture stays until every layer is ready, so nothing flickers
    Promise.all(layers.map(function (img) { return img.decode(); })).then(function () {
      figure.appendChild(stack);
      flat.style.opacity = 0;
      follow(figure, 170, function (x, y) {
        for (var i = 0; i < 3; i++) {
          layers[i].style.transform = 'translate3d(' + (x * DEPTH[i][1]).toFixed(3) + '%,' + (y * DEPTH[i][2]).toFixed(3) + '%,0)';
        }
      });
      follow(figure, 520, function (x, y) {
        var here = Math.min(1, Math.hypot(x, y) * 4);       // 0 at rest, so it flies home
        var dx = (x - FLY_X) * 3.2 * here, dy = (y - FLY_Y) * 4.5 * here;
        layers[3].style.transform = 'translate3d(' + dx.toFixed(3) + '%,' + dy.toFixed(3) + '%,0) rotate(' + (dx * 1.6).toFixed(2) + 'deg)';
      });
    }, function () {});                    // a layer is missing: keep the single picture
  }

  var figure = document.querySelector('.dream[data-layers]');
  if (figure) {
    // fetched at the first mouse movement, so the page itself loads as before
    window.addEventListener('pointermove', function () { banner(figure); }, { once: true });
  }

  /* ----- portrait ----- */
  var frame = document.querySelector('div.author__avatar');
  var portrait = frame && frame.querySelector('img');
  if (portrait) {
    follow(portrait, 150, function (x, y) {
      var rest = !x && !y;
      portrait.style.transform = rest ? '' : 'perspective(600px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg)';
      frame.style.setProperty('--x', (x * 5).toFixed(2) + 'px');
      frame.style.setProperty('--y', (y * 5).toFixed(2) + 'px');
    });
  }
})();

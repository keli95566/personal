/* Pictures with a data-clip stay still and play their short clip while the mouse is anywhere on
   their item, text included. Touch screens: tap the picture to play, tap again to stop. Keyboard: plays while the card's link has focus.
   Only one clip plays at a time, and a clip is downloaded only when it is first needed. */
(function () {
  var current = null;

  function stop(clip) {
    if (!clip) return;
    clip.classList.remove('is-playing');
    var video = clip.querySelector('video');
    if (video) video.pause();
    if (current === clip) current = null;
  }

  function play(clip) {
    if (current === clip) return;
    stop(current);
    current = clip;
    var video = clip.querySelector('video');
    if (!video) {
      video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.src = clip.querySelector('img').getAttribute('data-clip');
      // the still stays on top until there is something to show
      video.addEventListener('playing', function () {
        if (current === clip) clip.classList.add('is-playing');
      });
      clip.appendChild(video);
    }
    video.currentTime = 0;   // every clip starts on the frame used as its still
    var started = video.play();
    if (started && started.catch) started.catch(function () {});
  }

  Array.prototype.forEach.call(document.querySelectorAll('img[data-clip]'), function (img) {
    var clip = document.createElement('span');
    clip.className = 'clip';
    img.parentNode.insertBefore(clip, img);
    clip.appendChild(img);

    var card = clip.closest('.pub');
    var area = card || clip;
    area.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') play(clip); });
    area.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') stop(clip); });
    clip.addEventListener('pointerup', function (e) {
      if (e.pointerType !== 'touch') return;
      if (current === clip) stop(clip); else play(clip);
    });

    if (card) {
      card.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) play(clip); });
      card.addEventListener('focusout', function () { if (!card.matches(':hover')) stop(clip); });
    }
  });
})();

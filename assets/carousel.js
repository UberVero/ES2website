// Prev/next buttons for .carousel__track. The track scrolls natively
// (touch, trackpad, keyboard); buttons just page it by one view width.
(function () {
  document.querySelectorAll('[data-carousel-prev], [data-carousel-next]').forEach(function (btn) {
    var track = document.getElementById(btn.getAttribute('aria-controls'));
    if (!track) return;
    var dir = btn.hasAttribute('data-carousel-next') ? 1 : -1;
    btn.addEventListener('click', function () {
      track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' });
    });
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      btn.disabled = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
    }
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();

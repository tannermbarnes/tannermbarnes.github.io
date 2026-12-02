// Mobile menu toggle
document.addEventListener('DOMContentLoaded', function () {
  var bar = document.querySelector('.topbar');
  var btn = document.querySelector('.menu-toggle');
  if (!bar || !btn) return;
  btn.addEventListener('click', function () {
    var open = bar.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // Close the menu after jumping to a spot on the same page (e.g., Contact)
  bar.querySelectorAll('.links a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      bar.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
});

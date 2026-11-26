/* Hilltop Farms Forth Pty Ltd - site scripts: mobile menu, smooth scroll, enquiry form, legal modals */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Current year in the footer */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Mobile menu */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  /* Smooth scroll for in-page links */
  var anchors = document.querySelectorAll('a[href^="#"]');
  Array.prototype.forEach.call(anchors, function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      try {
        target.focus({ preventScroll: true });
      } catch (e) {
        target.focus();
      }
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '#' + id);
      }
    });
  });

  /* Enquiry form: validates in the browser only. It is not connected, so nothing is sent or stored. */
  var form = document.getElementById('enquiry-form');
  if (form) {
    var statusEl = document.getElementById('form-status');
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = [
      { id: 'name', check: function (v) { return v ? '' : 'Please enter your name.'; } },
      {
        id: 'email',
        check: function (v) {
          if (!v) return 'Please enter your email address.';
          return emailPattern.test(v) ? '' : 'Please enter a valid email address, for example name@domain.com.au.';
        }
      },
      { id: 'message', check: function (v) { return v ? '' : 'Please enter a message.'; } }
    ];

    function setError(input, message) {
      var errorEl = document.getElementById(input.id + '-error');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = !message;
      }
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    function validateField(rule) {
      var input = document.getElementById(rule.id);
      if (!input) return true;
      var message = rule.check(input.value.trim());
      setError(input, message);
      return !message;
    }

    rules.forEach(function (rule) {
      var input = document.getElementById(rule.id);
      if (!input) return;
      input.addEventListener('blur', function () {
        if (input.value.trim() || input.getAttribute('aria-invalid') === 'true') {
          validateField(rule);
        }
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(rule);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = null;

      rules.forEach(function (rule) {
        var ok = validateField(rule);
        if (!ok && !firstInvalid) firstInvalid = document.getElementById(rule.id);
      });

      if (firstInvalid) {
        statusEl.classList.add('is-error');
        statusEl.textContent = 'Please correct the fields marked above.';
        firstInvalid.focus();
        return;
      }

      statusEl.classList.remove('is-error');
      statusEl.textContent = 'Thank you. Your enquiry is filled in correctly, but this form is not connected yet, ' +
        'so your message has not been sent and nothing has been stored. ' +
        'Please check this page again for our phone number and email address.';
    });
  }

  /* Legal modals (native dialog: Esc closes it) */
  var lastOpener = null;

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-modal]'), function (button) {
    button.addEventListener('click', function () {
      var dialog = document.getElementById(button.getAttribute('data-open-modal'));
      if (!dialog) return;
      lastOpener = button;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      var closeBtn = dialog.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.focus();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dialog) {
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', function () {
      if (lastOpener) {
        lastOpener.focus();
        lastOpener = null;
      }
    });
    Array.prototype.forEach.call(dialog.querySelectorAll('[data-close-modal]'), function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });
  });

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      if (lastOpener) {
        lastOpener.focus();
        lastOpener = null;
      }
    }
  }
})();

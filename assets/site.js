/* auxila.cc homepage behaviour */
(function () {
  'use strict';

  /* ── Settings ──────────────────────────────────────────────────────
   * SIGNUP: the "Notify me" form saves emails to a Supabase table. Leave
   * url empty until the table exists (README has the SQL). While it is
   * empty, the form stays hidden.
   */
  var SIGNUP = {
    url: '',      // e.g. 'https://YOUR-PROJECT.supabase.co'
    key: '',      // the project's publishable (anon) key
    table: 'release_signups',
    release: 'AUX 003'
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── record sleeves: barcode + flip to the liner notes ─────────────── */
  $$('.barcode').forEach(function (b) {
    var s = 7;
    for (var i = 0; i < 34; i++) {
      s = (s * 9301 + 49297) % 233280;
      var bar = document.createElement('i');
      bar.style.width = (1 + Math.floor(s / 233280 * 3)) + 'px';
      b.appendChild(bar);
    }
  });
  $$('[data-flip]').forEach(function (button) {
    var release = document.getElementById(button.dataset.flip);
    var notes = release.querySelector('.back');
    button.disabled = false;
    button.addEventListener('click', function () {
      var flipped = release.classList.toggle('flip');
      button.setAttribute('aria-expanded', String(flipped));
      notes.setAttribute('aria-hidden', String(!flipped));
      button.querySelector('.flip-text').textContent = flipped ? 'Show cover' : 'Flip cover';
    });
  });

  /* ── "Notify me" ───────────────────────────────────────────────────── */
  var form = $('#notify'), note = $('#notifyMsg'), input = $('#email');
  if (form && SIGNUP.url && SIGNUP.key) {
    form.hidden = false;
    note.hidden = false;
    var defaultNote = note.textContent;
    var say = function (text, isError) { note.textContent = text; note.classList.toggle('err', !!isError); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (form.website && form.website.value) { say("You're on the list."); return; } // bots fill the hidden field
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
        say('That address looks incomplete. Check it and try again.', true);
        input.focus();
        return;
      }
      var button = form.querySelector('button');
      button.disabled = true;
      say('Saving…');
      fetch(SIGNUP.url.replace(/\/$/, '') + '/rest/v1/' + SIGNUP.table, {
        method: 'POST',
        headers: { apikey: SIGNUP.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ email: email, release: SIGNUP.release })
      }).then(function (r) {
        if (r.ok) { form.reset(); say("You're on the list. One email when " + SIGNUP.release + ' ships.'); }
        else if (r.status === 409) { form.reset(); say("You're already on the list."); }
        else { say("That didn't go through. Try again in a minute.", true); }
      }).catch(function () {
        say("That didn't go through. Check your connection and try again.", true);
      }).then(function () { button.disabled = false; });
    });
    input.addEventListener('input', function () { if (note.classList.contains('err')) say(defaultNote); });
  }
})();

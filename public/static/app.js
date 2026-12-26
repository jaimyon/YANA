// ===========================================================
// YANA — shared frontend behavior
// ===========================================================
(function () {
  'use strict';

  // ---- sticky nav shading ----
  var nav = document.getElementById('siteNav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('stuck', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- reveal on scroll ----
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('in');
    });
  }

  // ---- mobile nav toggle (simple) ----
  var toggle = document.querySelector('.navtoggle');
  var links = document.querySelector('.navlinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕' : '☰';
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      });
    });
  }

  // ---- shared footer contact form: reason pills ----
  var pillsWrap = document.getElementById('reasonPills');
  var reasonInput = document.getElementById('reasonInput');
  var messageLabel = document.getElementById('messageLabel');
  var messageField = document.getElementById('cmessage');
  var prayerShareField = document.getElementById('prayerShareField');
  var connectFine = document.getElementById('connectFine');

  var REASON_COPY = {
    question: {
      label: 'Your question',
      placeholder: "What would you like to know?",
      fine: "We'll never share your info. Usually a reply within 1–2 days.",
      showShare: false,
    },
    volunteer: {
      label: 'Where would you like to serve?',
      placeholder: 'Kids ministry, hospitality, worship team, outreach... or tell us what you love doing!',
      fine: "Our volunteer coordinator will reach out to match you with a team.",
      showShare: false,
    },
    give: {
      label: 'Anything we should know?',
      placeholder: "Questions about giving, or just let us know you're interested.",
      fine: "We'll send you simple, secure ways to give — online, in person, or by mail.",
      showShare: false,
    },
    prayer: {
      label: 'How can we pray for you?',
      placeholder: "Share as much or as little as you'd like. Our prayer team reads every request.",
      fine: 'Demo form — connect to your provider before launch.',
      showShare: true,
    },
    updates: {
      label: 'Anything else? (optional)',
      placeholder: "We'll add you to our weekly note — no spam, ever.",
      fine: "One email a week, max. Unsubscribe anytime.",
      showShare: false,
    },
  };

  function setReason(reason) {
    if (!REASON_COPY[reason]) return;
    reasonInput.value = reason;
    if (pillsWrap) {
      Array.prototype.forEach.call(pillsWrap.children, function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-reason') === reason);
      });
    }
    var copy = REASON_COPY[reason];
    if (messageLabel) messageLabel.textContent = copy.label;
    if (messageField) messageField.setAttribute('placeholder', copy.placeholder);
    if (connectFine) connectFine.textContent = copy.fine;
    if (prayerShareField) prayerShareField.style.display = copy.showShare ? 'block' : 'none';
  }

  if (pillsWrap) {
    pillsWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.reason-pill');
      if (!btn) return;
      setReason(btn.getAttribute('data-reason'));
    });
  }

  // allow deep-linking e.g. /contact?reason=volunteer or data attribute triggers
  document.querySelectorAll('[data-set-reason]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var reason = el.getAttribute('data-set-reason');
      setReason(reason);
    });
  });

  // on the contact page itself, preselect the reason pill from ?reason=... in the URL
  if (pillsWrap) {
    var urlReason = new URLSearchParams(window.location.search).get('reason');
    if (urlReason && REASON_COPY[urlReason]) {
      setReason(urlReason);
    }
  }

  // ---- shared footer contact form submit ----
  var connectForm = document.getElementById('connectForm');
  if (connectForm) {
    connectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById('connectSubmit');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      var payload = {
        name: document.getElementById('cname').value,
        email: document.getElementById('cemail').value,
        address: document.getElementById('caddress').value,
        reason: reasonInput.value,
        message: messageField.value,
        share_on_wall:
          reasonInput.value === 'prayer' &&
          document.getElementById('shareOnWall') &&
          document.getElementById('shareOnWall').checked,
      };

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; });
        })
        .then(function () {
          connectForm.style.display = 'none';
          document.getElementById('formSuccess').classList.add('show');
        })
        .catch(function () {
          connectForm.style.display = 'none';
          document.getElementById('formSuccess').classList.add('show');
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  // ---- prayer garden: add request modal/form (on prayer-garden page) ----
  var prayerForm = document.getElementById('prayerGardenForm');
  if (prayerForm) {
    prayerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = prayerForm.querySelector('button[type="submit"]');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Sharing…';
      submitBtn.disabled = true;

      var payload = {
        name: document.getElementById('pwName').value || 'Anonymous',
        message: document.getElementById('pwMessage').value,
        is_public: document.getElementById('pwPublic') ? document.getElementById('pwPublic').checked : true,
      };

      fetch('/api/prayer-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          var statusEl = document.getElementById('pwStatus');
          if (data && data.ok) {
            prayerForm.reset();
            if (statusEl) {
              statusEl.textContent = 'Thank you — your request was sent to our prayer team and will appear here once approved.';
              statusEl.style.display = 'block';
            }
          } else {
            alert('Something went wrong. Please try again.');
          }
        })
        .catch(function () {
          alert('Something went wrong. Please try again.');
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  // ---- ladies retreat page: sign-up form ----
  var retreatForm = document.getElementById('retreatSignupForm');
  if (retreatForm) {
    retreatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById('retreatSignupSubmit');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Signing up…';
      submitBtn.disabled = true;

      var payload = {
        name: document.getElementById('rsName').value,
        email: document.getElementById('rsEmail').value,
        phone: document.getElementById('rsPhone').value,
        guests: document.getElementById('rsGuests').value,
        message: document.getElementById('rsMessage').value,
      };

      fetch('/api/retreat-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; });
        })
        .then(function (data) {
          if (data && data.ok) {
            retreatForm.style.display = 'none';
            document.getElementById('retreatSignupSuccess').classList.add('show');
          } else {
            alert((data && data.error) || 'Something went wrong. Please try again.');
          }
        })
        .catch(function () {
          alert('Something went wrong. Please try again.');
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  // ---- shared footer: newsletter signup toggle + form ----
  var newsletterToggle = document.getElementById('newsletterToggle');
  var newsletterPanel = document.getElementById('newsletterPanel');
  if (newsletterToggle && newsletterPanel) {
    newsletterToggle.addEventListener('click', function () {
      var open = newsletterPanel.style.display !== 'none';
      newsletterPanel.style.display = open ? 'none' : 'block';
      newsletterToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  }

  var wantsBooklet = document.getElementById('wantsBooklet');
  var mailingAddressField = document.getElementById('mailingAddressField');
  var mailingAddressInput = document.getElementById('naddress');
  if (wantsBooklet && mailingAddressField && mailingAddressInput) {
    var syncAddressField = function () {
      var show = wantsBooklet.checked;
      mailingAddressField.style.display = show ? 'block' : 'none';
      if (show) {
        mailingAddressInput.setAttribute('required', 'required');
      } else {
        mailingAddressInput.removeAttribute('required');
      }
    };
    syncAddressField();
    wantsBooklet.addEventListener('change', syncAddressField);
  }

  var newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById('newsletterSubmit');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Signing up…';
      submitBtn.disabled = true;

      var payload = {
        name: document.getElementById('nname').value,
        email: document.getElementById('nemail').value,
        wants_newsletter: document.getElementById('wantsNewsletter').checked,
        wants_booklet: wantsBooklet ? wantsBooklet.checked : false,
        mailing_address: mailingAddressInput ? mailingAddressInput.value : '',
      };

      fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; });
        })
        .then(function (data) {
          if (data && data.ok) {
            newsletterForm.style.display = 'none';
            document.getElementById('newsletterSuccess').classList.add('show');
          } else {
            alert((data && data.error) || 'Something went wrong. Please try again.');
          }
        })
        .catch(function () {
          alert('Something went wrong. Please try again.');
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  // ---- resources page: book order form ----
  var orderForm = document.getElementById('bookOrderForm');
  if (orderForm) {
    var orderBookPick = document.getElementById('orderBookPick');
    var orderBookInput = document.getElementById('orderBookInput');
    var orderQuantity = document.getElementById('orderQuantity');
    var orderTotal = document.getElementById('orderTotal');
    var orderStatus = document.getElementById('orderStatus');
    var currentPrice = 0;

    var updateTotal = function () {
      var qty = parseInt(orderQuantity.value, 10) || 0;
      if (currentPrice > 0 && qty > 0) {
        orderTotal.style.display = '';
        orderTotal.innerHTML = 'Total: <b>$' + (currentPrice * qty).toFixed(2) + '</b>';
      } else {
        orderTotal.style.display = 'none';
      }
    };

    var selectBook = function (pill) {
      orderBookPick.querySelectorAll('.order-book-pill').forEach(function (p) {
        p.classList.toggle('active', p === pill);
      });
      orderBookInput.value = pill.getAttribute('data-book');
      currentPrice = parseFloat(pill.getAttribute('data-price')) || 0;
      updateTotal();
    };

    orderBookPick.querySelectorAll('.order-book-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        selectBook(pill);
      });
    });
    orderQuantity.addEventListener('input', updateTotal);

    // "Order this book" buttons on each book section deep-link here and
    // preselect the matching book pill.
    document.querySelectorAll('.order-link').forEach(function (link) {
      link.addEventListener('click', function () {
        var bookName = link.getAttribute('data-order-book');
        if (!bookName) return;
        var match = null;
        orderBookPick.querySelectorAll('.order-book-pill').forEach(function (pill) {
          if (pill.getAttribute('data-book') === bookName) match = pill;
        });
        if (match) selectBook(match);
      });
    });

    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!orderBookInput.value) {
        orderStatus.textContent = 'Please choose a book above.';
        return;
      }
      var submitBtn = document.getElementById('orderSubmit');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
      orderStatus.textContent = '';

      var payload = {
        book: orderBookInput.value,
        quantity: orderQuantity.value,
        name: document.getElementById('orderName').value,
        email: document.getElementById('orderEmail').value,
        address: document.getElementById('orderAddress').value,
        message: document.getElementById('orderMessage').value,
      };

      fetch('/api/book-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; });
        })
        .then(function (data) {
          if (data && data.ok) {
            orderForm.style.display = 'none';
            document.getElementById('orderSuccess').classList.add('show');
          } else {
            orderStatus.textContent = (data && data.error) || 'Something went wrong. Please try again.';
          }
        })
        .catch(function () {
          orderStatus.textContent = 'Something went wrong. Please try again.';
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  // ---- about page: leadership tabs (Founder / Board of Directors) ----
  var leaderTabs = document.getElementById('leaderTabs');
  if (leaderTabs) {
    var tabButtons = leaderTabs.querySelectorAll('.leader-tab');
    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tab');

        tabButtons.forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });

        document.querySelectorAll('.leader-panel').forEach(function (panel) {
          var isMatch = panel.id === 'leader-' + target;
          panel.style.display = isMatch ? '' : 'none';
          panel.classList.toggle('active', isMatch);
        });
      });
    });
  }
})();

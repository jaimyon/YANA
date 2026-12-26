// ===========================================================
// YANA admin — Prayer Garden moderation page
// ===========================================================
(function () {
  'use strict';

  var pendingList = document.getElementById('pendingList');
  var approvedList = document.getElementById('approvedList');
  var pendingCount = document.getElementById('pendingCount');
  var approvedCount = document.getElementById('approvedCount');
  var template = document.getElementById('adminCardTemplate');
  if (!pendingList || !approvedList) return;

  function timeAgo(dateStr) {
    var then = new Date(dateStr.replace(' ', 'T') + 'Z').getTime();
    var diffMs = Date.now() - then;
    var days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (isNaN(days)) return '';
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return days + ' days ago';
    var weeks = Math.floor(days / 7);
    if (weeks === 1) return '1 week ago';
    return weeks + ' weeks ago';
  }

  function makeButton(label, variant, onClick) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.className = 'admin-btn ' + (variant || '');
    btn.addEventListener('click', onClick);
    return btn;
  }

  function renderCard(p, mode) {
    var node = template.content.cloneNode(true);
    var card = node.querySelector('.admin-card');
    node.querySelector('.admin-card-message').textContent = '"' + p.message + '"';
    node.querySelector('.admin-card-who').textContent = '— ' + (p.name || 'Anonymous');
    node.querySelector('.admin-card-when').textContent = timeAgo(p.created_at);

    var actions = node.querySelector('.admin-card-actions');

    if (mode === 'pending') {
      actions.appendChild(
        makeButton('Approve & publish', 'admin-btn-approve', function () {
          setBusy(card, true);
          fetch('/api/admin/prayers/' + p.id + '/approve', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { load(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
      actions.appendChild(
        makeButton('Delete', 'admin-btn-delete', function () {
          if (!confirm('Delete this request permanently?')) return;
          setBusy(card, true);
          fetch('/api/admin/prayers/' + p.id, { method: 'DELETE' })
            .then(function (r) { return r.json(); })
            .then(function () { load(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
      if (!p.is_public) {
        var tag = document.createElement('span');
        tag.className = 'admin-tag';
        tag.textContent = 'Prayer team only (not for public garden)';
        card.insertBefore(tag, card.firstChild);
      }
    } else {
      actions.appendChild(
        makeButton('Unpublish', 'admin-btn-unpublish', function () {
          setBusy(card, true);
          fetch('/api/admin/prayers/' + p.id + '/unpublish', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { load(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
      actions.appendChild(
        makeButton('Delete', 'admin-btn-delete', function () {
          if (!confirm('Delete this note permanently?')) return;
          setBusy(card, true);
          fetch('/api/admin/prayers/' + p.id, { method: 'DELETE' })
            .then(function (r) { return r.json(); })
            .then(function () { load(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
    }

    return node;
  }

  function setBusy(card, busy) {
    if (!card) return;
    card.style.opacity = busy ? '.45' : '1';
    card.style.pointerEvents = busy ? 'none' : 'auto';
  }

  function load() {
    fetch('/api/admin/prayers')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var all = (data && data.prayers) || [];
        var pending = all.filter(function (p) { return p.status === 'pending'; });
        var approved = all.filter(function (p) { return p.status === 'approved'; });

        pendingCount.textContent = pending.length;
        approvedCount.textContent = approved.length;

        pendingList.innerHTML = '';
        if (pending.length === 0) {
          pendingList.innerHTML = '<p class="admin-empty">Nothing waiting on review right now.</p>';
        } else {
          pending.forEach(function (p) { pendingList.appendChild(renderCard(p, 'pending')); });
        }

        approvedList.innerHTML = '';
        if (approved.length === 0) {
          approvedList.innerHTML = '<p class="admin-empty">Nothing published yet.</p>';
        } else {
          approved.forEach(function (p) { approvedList.appendChild(renderCard(p, 'approved')); });
        }
      })
      .catch(function () {
        pendingList.innerHTML = '<p class="admin-empty">Could not load requests.</p>';
        approvedList.innerHTML = '';
      });
  }

  // ---- contact form messages ----
  var contactUnreadList = document.getElementById('contactUnreadList');
  var contactReadList = document.getElementById('contactReadList');
  var contactUnreadCount = document.getElementById('contactUnreadCount');
  var contactReadCount = document.getElementById('contactReadCount');
  var contactTemplate = document.getElementById('contactCardTemplate');

  var REASON_LABELS = {
    question: '💬 Question',
    volunteer: '🙌 Volunteer',
    give: '🧡 Support YANA',
    prayer: '🕊️ Prayer request',
    updates: '📬 Updates',
  };

  function renderContactCard(msg, mode) {
    var node = contactTemplate.content.cloneNode(true);
    var card = node.querySelector('.admin-card');
    var tag = node.querySelector('.admin-tag-reason');
    tag.textContent = REASON_LABELS[msg.reason] || msg.reason || 'Message';

    var lines = [];
    if (msg.message) lines.push(msg.message);
    if (msg.email) lines.push('Email: ' + msg.email);
    if (msg.address) lines.push('Address: ' + msg.address);
    node.querySelector('.admin-card-message').textContent = lines.join('\n');
    node.querySelector('.admin-card-message').style.whiteSpace = 'pre-line';

    node.querySelector('.admin-card-who').textContent = '— ' + (msg.name || 'Anonymous');
    node.querySelector('.admin-card-when').textContent = timeAgo(msg.created_at);

    var actions = node.querySelector('.admin-card-actions');

    if (mode === 'unread') {
      actions.appendChild(
        makeButton('Mark read', 'admin-btn-approve', function () {
          setBusy(card, true);
          fetch('/api/admin/contacts/' + msg.id + '/read', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { loadContacts(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
    } else {
      actions.appendChild(
        makeButton('Mark unread', 'admin-btn-unpublish', function () {
          setBusy(card, true);
          fetch('/api/admin/contacts/' + msg.id + '/unread', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { loadContacts(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
    }
    actions.appendChild(
      makeButton('Delete', 'admin-btn-delete', function () {
        if (!confirm('Delete this message permanently?')) return;
        setBusy(card, true);
        fetch('/api/admin/contacts/' + msg.id, { method: 'DELETE' })
          .then(function (r) { return r.json(); })
          .then(function () { loadContacts(); })
          .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
      })
    );

    return node;
  }

  function loadContacts() {
    if (!contactUnreadList || !contactReadList) return;
    fetch('/api/admin/contacts')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var all = (data && data.contacts) || [];
        var unread = all.filter(function (m) { return !m.is_read; });
        var read = all.filter(function (m) { return !!m.is_read; });

        contactUnreadCount.textContent = unread.length;
        contactReadCount.textContent = read.length;

        contactUnreadList.innerHTML = '';
        if (unread.length === 0) {
          contactUnreadList.innerHTML = '<p class="admin-empty">No unread messages.</p>';
        } else {
          unread.forEach(function (m) { contactUnreadList.appendChild(renderContactCard(m, 'unread')); });
        }

        contactReadList.innerHTML = '';
        if (read.length === 0) {
          contactReadList.innerHTML = '<p class="admin-empty">No read messages yet.</p>';
        } else {
          read.forEach(function (m) { contactReadList.appendChild(renderContactCard(m, 'read')); });
        }
      })
      .catch(function () {
        contactUnreadList.innerHTML = '<p class="admin-empty">Could not load messages.</p>';
        contactReadList.innerHTML = '';
      });
  }

  loadContacts();

  // ---- book orders ----
  var orderOpenList = document.getElementById('orderOpenList');
  var orderFulfilledList = document.getElementById('orderFulfilledList');
  var orderOpenCount = document.getElementById('orderOpenCount');
  var orderFulfilledCount = document.getElementById('orderFulfilledCount');
  var orderTemplate = document.getElementById('orderCardTemplate');

  function formatCurrency(n) {
    var num = Number(n);
    if (!isFinite(num)) num = 0;
    return '$' + num.toFixed(2);
  }

  function renderOrderCard(order, mode) {
    var node = orderTemplate.content.cloneNode(true);
    var card = node.querySelector('.admin-card');
    node.querySelector('.admin-tag-total').textContent = 'Total: ' + formatCurrency(order.total_amount);

    var items = [];
    try {
      items = JSON.parse(order.items) || [];
    } catch (e) {
      items = [];
    }

    var lines = items.map(function (it) {
      return it.quantity + ' x ' + it.book + ' (' + formatCurrency(it.price) + ' each)';
    });
    if (order.email) lines.push('Email: ' + order.email);
    if (order.address) lines.push('Mailing address: ' + order.address);
    if (order.message) lines.push('Note: ' + order.message);
    node.querySelector('.admin-card-message').textContent = lines.join('\n');
    node.querySelector('.admin-card-message').style.whiteSpace = 'pre-line';

    node.querySelector('.admin-card-who').textContent = '— ' + (order.name || 'Anonymous');
    node.querySelector('.admin-card-when').textContent = timeAgo(order.created_at);

    var actions = node.querySelector('.admin-card-actions');

    if (mode === 'open') {
      actions.appendChild(
        makeButton('Mark fulfilled', 'admin-btn-approve', function () {
          setBusy(card, true);
          fetch('/api/admin/book-orders/' + order.id + '/fulfill', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { loadOrders(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
    } else {
      actions.appendChild(
        makeButton('Mark open', 'admin-btn-unpublish', function () {
          setBusy(card, true);
          fetch('/api/admin/book-orders/' + order.id + '/unfulfill', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function () { loadOrders(); })
            .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
        })
      );
    }
    actions.appendChild(
      makeButton('Delete', 'admin-btn-delete', function () {
        if (!confirm('Delete this order permanently?')) return;
        setBusy(card, true);
        fetch('/api/admin/book-orders/' + order.id, { method: 'DELETE' })
          .then(function (r) { return r.json(); })
          .then(function () { loadOrders(); })
          .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
      })
    );

    return node;
  }

  function loadOrders() {
    if (!orderOpenList || !orderFulfilledList) return;
    fetch('/api/admin/book-orders')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var all = (data && data.orders) || [];
        var open = all.filter(function (o) { return !o.is_fulfilled; });
        var fulfilled = all.filter(function (o) { return !!o.is_fulfilled; });

        orderOpenCount.textContent = open.length;
        orderFulfilledCount.textContent = fulfilled.length;

        orderOpenList.innerHTML = '';
        if (open.length === 0) {
          orderOpenList.innerHTML = '<p class="admin-empty">No open orders.</p>';
        } else {
          open.forEach(function (o) { orderOpenList.appendChild(renderOrderCard(o, 'open')); });
        }

        orderFulfilledList.innerHTML = '';
        if (fulfilled.length === 0) {
          orderFulfilledList.innerHTML = '<p class="admin-empty">No fulfilled orders yet.</p>';
        } else {
          fulfilled.forEach(function (o) { orderFulfilledList.appendChild(renderOrderCard(o, 'fulfilled')); });
        }
      })
      .catch(function () {
        orderOpenList.innerHTML = '<p class="admin-empty">Could not load orders.</p>';
        orderFulfilledList.innerHTML = '';
      });
  }

  loadOrders();

  // ---- newsletter & booklet signups ----
  var newsletterList = document.getElementById('newsletterList');
  var bookletList = document.getElementById('bookletList');
  var newsletterCount = document.getElementById('newsletterCount');
  var bookletCount = document.getElementById('bookletCount');
  var signupTemplate = document.getElementById('signupCardTemplate');

  function renderSignupCard(s) {
    var node = signupTemplate.content.cloneNode(true);
    var card = node.querySelector('.admin-card');

    var lines = ['Email: ' + s.email];
    var wants = [];
    if (s.wants_newsletter) wants.push('Weekly newsletter');
    if (s.wants_booklet) wants.push('Monthly booklet');
    if (wants.length) lines.push(wants.join(' + '));
    if (s.mailing_address) lines.push('Mailing address: ' + s.mailing_address);
    node.querySelector('.admin-card-message').textContent = lines.join('\n');
    node.querySelector('.admin-card-message').style.whiteSpace = 'pre-line';

    node.querySelector('.admin-card-who').textContent = '— ' + (s.name || 'Anonymous');
    node.querySelector('.admin-card-when').textContent = timeAgo(s.created_at);

    var actions = node.querySelector('.admin-card-actions');
    actions.appendChild(
      makeButton('Delete', 'admin-btn-delete', function () {
        if (!confirm('Delete this signup permanently?')) return;
        setBusy(card, true);
        fetch('/api/admin/newsletter-signups/' + s.id, { method: 'DELETE' })
          .then(function (r) { return r.json(); })
          .then(function () { loadSignups(); })
          .catch(function () { setBusy(card, false); alert('Something went wrong.'); });
      })
    );

    return node;
  }

  function loadSignups() {
    if (!newsletterList || !bookletList) return;
    fetch('/api/admin/newsletter-signups')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var all = (data && data.signups) || [];
        var newsletter = all.filter(function (s) { return !!s.wants_newsletter; });
        var booklet = all.filter(function (s) { return !!s.wants_booklet; });

        newsletterCount.textContent = newsletter.length;
        bookletCount.textContent = booklet.length;

        newsletterList.innerHTML = '';
        if (newsletter.length === 0) {
          newsletterList.innerHTML = '<p class="admin-empty">No newsletter signups yet.</p>';
        } else {
          newsletter.forEach(function (s) { newsletterList.appendChild(renderSignupCard(s)); });
        }

        bookletList.innerHTML = '';
        if (booklet.length === 0) {
          bookletList.innerHTML = '<p class="admin-empty">No booklet signups yet.</p>';
        } else {
          booklet.forEach(function (s) { bookletList.appendChild(renderSignupCard(s)); });
        }
      })
      .catch(function () {
        newsletterList.innerHTML = '<p class="admin-empty">Could not load signups.</p>';
        bookletList.innerHTML = '';
      });
  }

  loadSignups();

  var addForm = document.getElementById('adminAddForm');
  if (addForm) {
    addForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = document.getElementById('adminAddStatus');
      var submitBtn = addForm.querySelector('button[type="submit"]');
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Publishing…';
      submitBtn.disabled = true;

      var payload = {
        name: document.getElementById('aName').value,
        message: document.getElementById('aMessage').value,
      };

      fetch('/api/admin/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.ok) {
            addForm.reset();
            statusEl.textContent = 'Published!';
            setTimeout(function () { statusEl.textContent = ''; }, 2500);
            load();
          } else {
            statusEl.textContent = (data && data.error) || 'Something went wrong.';
          }
        })
        .catch(function () {
          statusEl.textContent = 'Something went wrong. Please try again.';
        })
        .finally(function () {
          submitBtn.textContent = original;
          submitBtn.disabled = false;
        });
    });
  }

  load();
})();

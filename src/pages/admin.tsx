export function AdminPage() {
  return (
    <section class="admin-page">
      <div class="wrap">
        <div class="admin-head">
          <span class="kicker">YANA admin</span>
          <h1>Prayer Garden moderation</h1>
          <p class="lede">
            Review new requests submitted from the website, approve the ones to publish, or add a
            note yourself. Approved notes show up on the public{' '}
            <a href="/prayer-garden" style="color:var(--terra);text-decoration:underline">
              Prayer Garden
            </a>{' '}
            page.
          </p>
        </div>

        <div class="admin-grid">
          <div class="admin-col">
            <div class="pane" style="padding:30px 28px">
              <h2 style="font-size:1.5rem">Add a note</h2>
              <p class="fine" style="margin-top:6px">
                Published immediately — no review needed.
              </p>
              <form id="adminAddForm" style="margin-top:14px">
                <div class="field">
                  <label for="aName">Name (optional)</label>
                  <input id="aName" type="text" placeholder="First name, or leave blank for Anonymous" />
                </div>
                <div class="field">
                  <label for="aMessage">Prayer note</label>
                  <textarea id="aMessage" rows={4} required placeholder="Type the prayer request or praise report..."></textarea>
                </div>
                <button class="btn btn-solid" type="submit" style="margin-top:16px;width:100%;justify-content:center">
                  Publish note
                </button>
                <p class="fine" id="adminAddStatus"></p>
              </form>
            </div>
          </div>

          <div class="admin-col admin-col-wide">
            <div class="admin-section">
              <div class="admin-section-head">
                <h2 style="font-size:1.4rem">
                  Pending review <span class="count-pill" id="pendingCount">0</span>
                </h2>
                <p class="fine">Submitted from the website. Not visible on the Prayer Garden yet.</p>
              </div>
              <div id="pendingList" class="admin-list">
                <p class="admin-empty">Loading…</p>
              </div>
            </div>

            <div class="admin-section" style="margin-top:40px">
              <div class="admin-section-head">
                <h2 style="font-size:1.4rem">
                  Published <span class="count-pill" id="approvedCount">0</span>
                </h2>
                <p class="fine">Currently live on the Prayer Garden page.</p>
              </div>
              <div id="approvedList" class="admin-list">
                <p class="admin-empty">Loading…</p>
              </div>
            </div>
          </div>
        </div>

        {/* ======================= CONTACT FORM MESSAGES ======================= */}
        <div class="admin-head" style="margin-top:70px">
          <span class="kicker">YANA admin</span>
          <h1>Contact form messages</h1>
          <p class="lede">
            Everything submitted through the{' '}
            <a href="/contact" style="color:var(--terra);text-decoration:underline">
              Contact Us
            </a>{' '}
            form — questions, volunteer interest, giving, and update requests. Mark messages
            read as you work through them, or delete the ones you're done with.
          </p>
        </div>

        <div class="admin-section-head">
          <h2 style="font-size:1.4rem">
            Unread <span class="count-pill" id="contactUnreadCount">0</span>
          </h2>
          <p class="fine">New submissions you haven't reviewed yet.</p>
        </div>
        <div id="contactUnreadList" class="admin-list">
          <p class="admin-empty">Loading…</p>
        </div>

        <div class="admin-section" style="margin-top:40px">
          <div class="admin-section-head">
            <h2 style="font-size:1.4rem">
              Read <span class="count-pill" id="contactReadCount">0</span>
            </h2>
            <p class="fine">Messages you've already reviewed.</p>
          </div>
          <div id="contactReadList" class="admin-list">
            <p class="admin-empty">Loading…</p>
          </div>
        </div>

        {/* ======================= BOOK ORDERS ======================= */}
        <div class="admin-head" style="margin-top:70px">
          <span class="kicker">YANA admin</span>
          <h1>Book orders</h1>
          <p class="lede">
            Orders placed through the{' '}
            <a href="/resources#order-form" style="color:var(--terra);text-decoration:underline">
              Resources
            </a>{' '}
            page's "Order a book" form. Mark an order fulfilled once it's been shipped or handed
            off, or delete one once it's no longer needed.
          </p>
        </div>

        <div class="admin-section-head">
          <h2 style="font-size:1.4rem">
            Open <span class="count-pill" id="orderOpenCount">0</span>
          </h2>
          <p class="fine">Orders waiting to be fulfilled.</p>
        </div>
        <div id="orderOpenList" class="admin-list">
          <p class="admin-empty">Loading…</p>
        </div>

        <div class="admin-section" style="margin-top:40px">
          <div class="admin-section-head">
            <h2 style="font-size:1.4rem">
              Fulfilled <span class="count-pill" id="orderFulfilledCount">0</span>
            </h2>
            <p class="fine">Orders already shipped or handed off.</p>
          </div>
          <div id="orderFulfilledList" class="admin-list">
            <p class="admin-empty">Loading…</p>
          </div>
        </div>

        {/* ======================= NEWSLETTER & BOOKLET SIGNUPS ======================= */}
        <div class="admin-head" style="margin-top:70px">
          <span class="kicker">YANA admin</span>
          <h1>Newsletter &amp; booklet signups</h1>
          <p class="lede">
            Everyone who signed up through the "Sign Up For Newsletter" panel in the footer
            contact form, for the weekly email newsletter and/or the monthly messages booklet.
          </p>
        </div>

        <div class="admin-section-head">
          <h2 style="font-size:1.4rem">
            Newsletter <span class="count-pill" id="newsletterCount">0</span>
          </h2>
          <p class="fine">Signed up for the weekly email newsletter.</p>
        </div>
        <div id="newsletterList" class="admin-list">
          <p class="admin-empty">Loading…</p>
        </div>

        <div class="admin-section" style="margin-top:40px">
          <div class="admin-section-head">
            <h2 style="font-size:1.4rem">
              Monthly booklet <span class="count-pill" id="bookletCount">0</span>
            </h2>
            <p class="fine">Signed up to receive the mailed monthly messages booklet.</p>
          </div>
          <div id="bookletList" class="admin-list">
            <p class="admin-empty">Loading…</p>
          </div>
        </div>
      </div>

      <template id="adminCardTemplate">
        <div class="admin-card">
          <p class="admin-card-message"></p>
          <div class="admin-card-meta">
            <span class="admin-card-who"></span>
            <span class="admin-card-when"></span>
          </div>
          <div class="admin-card-actions"></div>
        </div>
      </template>

      <template id="contactCardTemplate">
        <div class="admin-card">
          <span class="admin-tag admin-tag-reason"></span>
          <p class="admin-card-message"></p>
          <div class="admin-card-meta">
            <span class="admin-card-who"></span>
            <span class="admin-card-when"></span>
          </div>
          <div class="admin-card-actions"></div>
        </div>
      </template>

      <template id="orderCardTemplate">
        <div class="admin-card">
          <span class="admin-tag admin-tag-total"></span>
          <p class="admin-card-message"></p>
          <div class="admin-card-meta">
            <span class="admin-card-who"></span>
            <span class="admin-card-when"></span>
          </div>
          <div class="admin-card-actions"></div>
        </div>
      </template>

      <template id="signupCardTemplate">
        <div class="admin-card">
          <p class="admin-card-message"></p>
          <div class="admin-card-meta">
            <span class="admin-card-who"></span>
            <span class="admin-card-when"></span>
          </div>
          <div class="admin-card-actions"></div>
        </div>
      </template>
    </section>
  )
}

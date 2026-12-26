import { Hono } from 'hono'
import { basicAuth } from 'hono/basic-auth'
import { Layout } from './components/layout'
import { HomePage } from './pages/home'
import { AboutPage } from './pages/about'
import { MinistriesPage } from './pages/ministries'
import { ServicesPage } from './pages/services'
import { ResourcesPage } from './pages/resources'
import { PrayerGardenPage } from './pages/prayer-garden'
import { LadiesRetreatPage } from './pages/ladies-retreat'
import { ContactPage } from './pages/contact'
import { AdminPage } from './pages/admin'
import { sendPrayerRequestEmail } from './lib/email'

type Bindings = {
  DB: D1Database
  RESEND_API_KEY?: string
  ADMIN_USERNAME?: string
  ADMIN_PASSWORD?: string
  ADMIN_EMAIL?: string
}

const app = new Hono<{ Bindings: Bindings }>()

// ======================= PAGE ROUTES =======================

app.get('/', async (c) => {
  let prayers: any[] = []
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, name, message, created_at FROM prayer_requests WHERE status = 'approved' ORDER BY created_at DESC LIMIT 5"
    ).all()
    prayers = results || []
  } catch (e) {
    prayers = []
  }
  return c.html(
    <Layout title="YANA — You Are Not Alone" path="/">
      <HomePage prayers={prayers as any} />
    </Layout>
  )
})

app.get('/about', (c) => {
  return c.html(
    <Layout
      title="About YANA — You Are Not Alone"
      description="Meet the family behind YANA — why we exist, what we believe, and why no one here has to pretend they have it figured out."
      path="/about"
    >
      <AboutPage />
    </Layout>
  )
})

app.get('/ministries', (c) => {
  return c.html(
    <Layout
      title="Ministries — YANA"
      description="Kids, youth, serve & outreach, small groups, women's and men's ministry — find where you fit at YANA."
      path="/ministries"
    >
      <MinistriesPage />
    </Layout>
  )
})

app.get('/services', (c) => {
  return c.html(
    <Layout
      title="Services — YANA"
      description="Daily email devotionals, our monthly messages booklet, the annual ladies retreat, and event speaking — the ways YANA walks with you."
      path="/services"
    >
      <ServicesPage />
    </Layout>
  )
})

app.get('/resources', (c) => {
  return c.html(
    <Layout
      title="Resources — YANA"
      description="Books and resources from YANA Ministries — A Right Relationship, Praying with God, Praise Be to God — plus other tools to help you keep growing in your faith."
      path="/resources"
    >
      <ResourcesPage />
    </Layout>
  )
})

app.get('/ladies-retreat', (c) => {
  return c.html(
    <Layout
      title="Annual Ladies Retreat — YANA"
      description="Join YANA Ministries for our Annual Ladies Retreat, September 10–12, 2027 at Camp Allen in Navasota, Texas. See photos, read testimonials, and sign up."
      path="/ladies-retreat"
    >
      <LadiesRetreatPage />
    </Layout>
  )
})

app.get('/contact', (c) => {
  return c.html(
    <Layout
      title="Contact Us — YANA"
      description="Ask a question, offer your time, support the work, or share a prayer request — reach the YANA Ministries team here."
      path="/contact"
    >
      <ContactPage />
    </Layout>
  )
})

app.get('/prayer-garden', async (c) => {
  let prayers: any[] = []
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, name, message, created_at FROM prayer_requests WHERE status = 'approved' ORDER BY created_at DESC LIMIT 60"
    ).all()
    prayers = results || []
  } catch (e) {
    prayers = []
  }
  return c.html(
    <Layout
      title="Prayer Garden — YANA"
      description="Share a prayer request with the YANA community. Our prayer team reads every request, every morning."
      path="/prayer-garden"
    >
      <PrayerGardenPage prayers={prayers as any} />
    </Layout>
  )
})

// ======================= ADMIN (password protected) =======================
// Guards both the /admin page and its /api/admin/* endpoints with HTTP Basic
// Auth. Credentials come from environment bindings (.dev.vars locally,
// `wrangler pages secret put` in production) — never hard-coded.
app.use('/admin', async (c, next) => {
  const auth = basicAuth({
    username: c.env.ADMIN_USERNAME || 'admin',
    password: c.env.ADMIN_PASSWORD || 'change-me',
    realm: 'YANA Admin',
  })
  return auth(c, next)
})
app.use('/api/admin/*', async (c, next) => {
  const auth = basicAuth({
    username: c.env.ADMIN_USERNAME || 'admin',
    password: c.env.ADMIN_PASSWORD || 'change-me',
    realm: 'YANA Admin',
  })
  return auth(c, next)
})

app.get('/admin', (c) => {
  return c.html(
    <Layout title="Admin — YANA" path="/admin">
      <AdminPage />
    </Layout>
  )
})

// ======================= ADMIN API ROUTES =======================

app.get('/api/admin/prayers', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      "SELECT id, name, message, is_public, status, created_at FROM prayer_requests ORDER BY created_at DESC LIMIT 200"
    ).all()
    return c.json({ ok: true, prayers: results || [] })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/prayers', async (c) => {
  // Manually add a note directly from the admin page — published immediately.
  try {
    const body = await c.req.json()
    const name = (body.name || '').toString().trim().slice(0, 120) || null
    const message = (body.message || '').toString().trim().slice(0, 1000)

    if (!message) {
      return c.json({ ok: false, error: 'Message is required.' }, 400)
    }

    await c.env.DB.prepare(
      "INSERT INTO prayer_requests (name, message, is_public, status) VALUES (?, ?, 1, 'approved')"
    )
      .bind(name, message)
      .run()

    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/prayers/:id/approve', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare("UPDATE prayer_requests SET status = 'approved', is_public = 1 WHERE id = ?")
      .bind(id)
      .run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/prayers/:id/unpublish', async (c) => {
  // Pull an already-approved note back off the public Prayer Garden.
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare("UPDATE prayer_requests SET status = 'pending', is_public = 0 WHERE id = ?")
      .bind(id)
      .run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.delete('/api/admin/prayers/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM prayer_requests WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.get('/api/admin/contacts', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      'SELECT id, name, email, address, reason, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 200'
    ).all()
    return c.json({ ok: true, contacts: results || [] })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/contacts/:id/read', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/contacts/:id/unread', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('UPDATE contact_messages SET is_read = 0 WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.delete('/api/admin/contacts/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM contact_messages WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.get('/api/admin/book-orders', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      'SELECT id, items, total_amount, name, email, address, message, is_fulfilled, created_at FROM book_orders ORDER BY created_at DESC LIMIT 200'
    ).all()
    return c.json({ ok: true, orders: results || [] })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/book-orders/:id/fulfill', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('UPDATE book_orders SET is_fulfilled = 1 WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/admin/book-orders/:id/unfulfill', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('UPDATE book_orders SET is_fulfilled = 0 WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.delete('/api/admin/book-orders/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM book_orders WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.get('/api/admin/newsletter-signups', async (c) => {
  try {
    const { results } = await c.env.DB.prepare(
      'SELECT id, name, email, wants_newsletter, wants_booklet, mailing_address, created_at FROM newsletter_signups ORDER BY created_at DESC LIMIT 500'
    ).all()
    return c.json({ ok: true, signups: results || [] })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.delete('/api/admin/newsletter-signups/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM newsletter_signups WHERE id = ?').bind(id).run()
    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

// ======================= PUBLIC API ROUTES =======================

app.post('/api/prayer-requests', async (c) => {
  try {
    const body = await c.req.json()
    const name = (body.name || '').toString().trim().slice(0, 120) || null
    const message = (body.message || '').toString().trim().slice(0, 1000)
    const wantsPublic = body.is_public !== false

    if (!message) {
      return c.json({ ok: false, error: 'Message is required.' }, 400)
    }

    // New requests always land as "pending" — they are emailed to the admin
    // and only appear on the public Prayer Garden once approved from /admin.
    await c.env.DB.prepare(
      "INSERT INTO prayer_requests (name, message, is_public, status) VALUES (?, ?, ?, 'pending')"
    )
      .bind(name, message, wantsPublic ? 1 : 0)
      .run()

    let emailError: string | undefined
    if (c.env.RESEND_API_KEY && c.env.ADMIN_EMAIL) {
      const result = await sendPrayerRequestEmail({
        apiKey: c.env.RESEND_API_KEY,
        toEmail: c.env.ADMIN_EMAIL,
        name,
        message,
        isPublic: wantsPublic,
      })
      if (!result.ok) emailError = result.error
    }

    return c.json({ ok: true, emailError })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.json()
    const name = (body.name || '').toString().trim().slice(0, 120) || null
    const email = (body.email || '').toString().trim().slice(0, 200) || null
    const address = (body.address || '').toString().trim().slice(0, 300) || null
    const reason = (body.reason || 'question').toString().trim().slice(0, 40)
    const message = (body.message || '').toString().trim().slice(0, 2000) || null

    await c.env.DB.prepare(
      'INSERT INTO contact_messages (name, email, address, reason, message) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(name, email, address, reason, message)
      .run()

    // If this was a prayer request and the user chose to share it on the garden,
    // also insert it there as "pending" and email the admin — same moderation
    // flow as the dedicated Prayer Garden form.
    if (reason === 'prayer' && message) {
      const wantsPublic = !!body.share_on_wall
      await c.env.DB.prepare(
        "INSERT INTO prayer_requests (name, message, is_public, status) VALUES (?, ?, ?, 'pending')"
      )
        .bind(name, message, wantsPublic ? 1 : 0)
        .run()

      if (c.env.RESEND_API_KEY && c.env.ADMIN_EMAIL) {
        await sendPrayerRequestEmail({
          apiKey: c.env.RESEND_API_KEY,
          toEmail: c.env.ADMIN_EMAIL,
          name,
          message,
          isPublic: wantsPublic,
        })
      }
    }

    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/retreat-signup', async (c) => {
  try {
    const body = await c.req.json()
    const name = (body.name || '').toString().trim().slice(0, 120)
    const email = (body.email || '').toString().trim().slice(0, 200)
    const phone = (body.phone || '').toString().trim().slice(0, 40) || null
    const guestsNum = parseInt(body.guests, 10)
    const guests = Number.isFinite(guestsNum) && guestsNum > 0 ? guestsNum : 1
    const message = (body.message || '').toString().trim().slice(0, 1000) || null

    if (!name) {
      return c.json({ ok: false, error: 'Name is required.' }, 400)
    }
    if (!email) {
      return c.json({ ok: false, error: 'Email is required.' }, 400)
    }

    await c.env.DB.prepare(
      'INSERT INTO retreat_signups (name, email, phone, guests, message) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(name, email, phone, guests, message)
      .run()

    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

// The 3 books for sale on the Resources page, with their fixed prices.
// Used server-side to validate/recompute each order's total so the stored
// total_amount can never be spoofed by a tampered client payload.
const BOOK_CATALOG: Record<string, number> = {
  'A Right Relationship: A Personalized Collection of Daily Reflections': 15,
  "Praying with God: Gaining a Deeper Understanding of the LORD's Prayer": 5,
  'Praise Be to God: 31 Days of Prayer and Praise': 5,
}

app.post('/api/book-orders', async (c) => {
  try {
    const body = await c.req.json()
    const rawItems = Array.isArray(body.items) ? body.items : []
    const name = (body.name || '').toString().trim().slice(0, 120)
    const email = (body.email || '').toString().trim().slice(0, 200)
    const address = (body.address || '').toString().trim().slice(0, 300) || null
    const message = (body.message || '').toString().trim().slice(0, 1000) || null

    const items: { book: string; quantity: number; price: number }[] = []
    for (const raw of rawItems) {
      const book = (raw?.book || '').toString().trim().slice(0, 200)
      const price = BOOK_CATALOG[book]
      if (!book || price === undefined) continue
      const quantityNum = parseInt(raw?.quantity, 10)
      const quantity = Number.isFinite(quantityNum) && quantityNum > 0 ? quantityNum : 1
      items.push({ book, quantity, price })
    }

    if (!items.length) {
      return c.json({ ok: false, error: 'Please choose at least one book.' }, 400)
    }
    if (!name) {
      return c.json({ ok: false, error: 'Name is required.' }, 400)
    }
    if (!email) {
      return c.json({ ok: false, error: 'Email is required.' }, 400)
    }

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    await c.env.DB.prepare(
      'INSERT INTO book_orders (items, total_amount, name, email, address, message) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(JSON.stringify(items), totalAmount, name, email, address, message)
      .run()

    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

app.post('/api/newsletter', async (c) => {
  try {
    const body = await c.req.json()
    const name = (body.name || '').toString().trim().slice(0, 120)
    const email = (body.email || '').toString().trim().slice(0, 200)
    const wantsNewsletter = !!body.wants_newsletter
    const wantsBooklet = !!body.wants_booklet
    const mailingAddress = (body.mailing_address || '').toString().trim().slice(0, 500) || null

    if (!name) {
      return c.json({ ok: false, error: 'Name is required.' }, 400)
    }
    if (!email) {
      return c.json({ ok: false, error: 'Email is required.' }, 400)
    }
    if (wantsBooklet && !mailingAddress) {
      return c.json(
        { ok: false, error: 'Mailing address is required to receive the monthly booklet.' },
        400
      )
    }

    await c.env.DB.prepare(
      'INSERT INTO newsletter_signups (name, email, wants_newsletter, wants_booklet, mailing_address) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(name, email, wantsNewsletter ? 1 : 0, wantsBooklet ? 1 : 0, mailingAddress)
      .run()

    return c.json({ ok: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e?.message || 'Unknown error' }, 500)
  }
})

export default app

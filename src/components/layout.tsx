import type { FC } from 'hono/jsx'
import { IMAGES } from '../images'

type LayoutProps = {
  title?: string
  description?: string
  path?: string
  children: any
}

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/prayer-garden', label: 'Prayer Garden' },
  { href: '/services', label: 'Services' },
  { href: '/resources', label: 'Resources' },
  { href: '/contact', label: 'Contact Us' },
]

export const Layout: FC<LayoutProps> = ({
  title = 'YANA — You Are Not Alone',
  description = 'YANA is a church family making space for honest faith — unhurried worship, tables that always have a chair, and people who will remember your name.',
  path = '/',
  children,
}) => {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Figtree:ital,wght@0,300..800;1,300..600&display=swap"
          rel="stylesheet"
        />
        <link href="/static/style.css" rel="stylesheet" />
        <link rel="icon" href={IMAGES.logo} />
      </head>
      <body>
        <header class="nav" id="siteNav">
          <div class="navbar">
            <a class="brand" href="/">
              <span class="logo-wrap">
                <img src={IMAGES.logo} alt="YANA logo — a glowing wooden cross" />
              </span>
              <span>
                <b>YANA MINISTRIES</b>
                <small>You Are Not Alone Ministries</small>
              </span>
            </a>
            <div class="header-social">
              <a
                href="https://www.instagram.com/yanaministries?dmpr=aTNvNHk3cnl1c3dj"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YANA Ministries on Instagram"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.2c3.2 0 3.6 0 4.85.07 1.17.06 2.01.25 2.7.5.74.28 1.33.65 1.93 1.25.6.6.97 1.19 1.25 1.93.25.69.44 1.53.5 2.7.06 1.25.07 1.65.07 4.85s-.01 3.6-.07 4.85c-.06 1.17-.25 2.01-.5 2.7-.28.74-.65 1.33-1.25 1.93a5.19 5.19 0 0 1-1.93 1.25c-.69.25-1.53.44-2.7.5-1.25.06-1.65.07-4.85.07s-3.6-.01-4.85-.07c-1.17-.06-2.01-.25-2.7-.5a5.19 5.19 0 0 1-1.93-1.25A5.19 5.19 0 0 1 1.47 19.6c-.25-.69-.44-1.53-.5-2.7C.91 15.65.9 15.25.9 12.05s.01-3.6.07-4.85c.06-1.17.25-2.01.5-2.7.28-.74.65-1.33 1.25-1.93A5.19 5.19 0 0 1 4.65 1.32c.69-.25 1.53-.44 2.7-.5C8.6 .76 9 .75 12.2.75Zm0 1.8c-3.15 0-3.52.01-4.76.07-1.03.05-1.6.22-1.97.37-.49.19-.85.42-1.22.79-.37.37-.6.73-.79 1.22-.15.38-.32.94-.37 1.97-.06 1.24-.07 1.6-.07 4.76s.01 3.52.07 4.76c.05 1.03.22 1.6.37 1.97.19.49.42.85.79 1.22.37.37.73.6 1.22.79.38.15.94.32 1.97.37 1.24.06 1.6.07 4.76.07s3.52-.01 4.76-.07c1.03-.05 1.6-.22 1.97-.37.49-.19.85-.42 1.22-.79.37-.37.6-.73.79-1.22.15-.38.32-.94.37-1.97.06-1.24.07-1.6.07-4.76s-.01-3.52-.07-4.76c-.05-1.03-.22-1.6-.37-1.97a3.37 3.37 0 0 0-.79-1.22 3.37 3.37 0 0 0-1.22-.79c-.38-.15-.94-.32-1.97-.37-1.24-.06-1.6-.07-4.76-.07Zm0 3.98a5.12 5.12 0 1 1 0 10.24 5.12 5.12 0 0 1 0-10.24Zm0 1.8a3.32 3.32 0 1 0 0 6.64 3.32 3.32 0 0 0 0-6.64Zm5.33-1.98a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z"/>
                </svg>
              </a>
              <a
                href="https://m.facebook.com/groups/194049603974792/?ref=share&mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YANA Ministries on Facebook"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z"/>
                </svg>
              </a>
            </div>
            <nav class="navlinks" id="navLinks">
              {NAV_ITEMS.map((item) => (
                <a href={item.href} class={path === item.href ? 'active' : ''}>
                  {item.label}
                </a>
              ))}
              <a class="btn btn-solid navlinks-cta" href="/contact?reason=give" data-set-reason="give">
                Donate
              </a>
            </nav>
            <a class="btn btn-solid navbar-cta" href="/contact?reason=give" data-set-reason="give">
              Donate
            </a>
            <button class="navtoggle" id="navToggle" aria-label="Open menu" aria-expanded="false">
              ☰
            </button>
          </div>
        </header>

        {children}

        <footer>
          <div class="wrap footer-links">
            <div class="cols">
              <div>
                <a class="brand" href="/">
                  <span class="logo-wrap">
                    <img src={IMAGES.logo} alt="YANA logo" />
                  </span>
                  <span>
                    <b>YANA MINISTRIES</b>
                    <small>You Are Not Alone Ministries</small>
                  </span>
                </a>
                <p class="fblurb">
                  YANA Ministries seeks to encourage, pray for, mentor, and teach others who are seeking to understand and fulfill the will of God in their lives.
                </p>
              </div>
              <div class="footer-menu">
                <h4>Menu</h4>
                <ul>
                  {NAV_ITEMS.map((item) => (
                    <li>
                      <a href={item.href}>{item.label}</a>
                    </li>
                  ))}
                </ul>
                <div class="footer-social">
                  <a
                    href="https://www.instagram.com/yanaministries?dmpr=aTNvNHk3cnl1c3dj"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YANA Ministries on Instagram"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.2c3.2 0 3.6 0 4.85.07 1.17.06 2.01.25 2.7.5.74.28 1.33.65 1.93 1.25.6.6.97 1.19 1.25 1.93.25.69.44 1.53.5 2.7.06 1.25.07 1.65.07 4.85s-.01 3.6-.07 4.85c-.06 1.17-.25 2.01-.5 2.7-.28.74-.65 1.33-1.25 1.93a5.19 5.19 0 0 1-1.93 1.25c-.69.25-1.53.44-2.7.5-1.25.06-1.65.07-4.85.07s-3.6-.01-4.85-.07c-1.17-.06-2.01-.25-2.7-.5a5.19 5.19 0 0 1-1.93-1.25A5.19 5.19 0 0 1 1.47 19.6c-.25-.69-.44-1.53-.5-2.7C.91 15.65.9 15.25.9 12.05s.01-3.6.07-4.85c.06-1.17.25-2.01.5-2.7.28-.74.65-1.33 1.25-1.93A5.19 5.19 0 0 1 4.65 1.32c.69-.25 1.53-.44 2.7-.5C8.6 .76 9 .75 12.2.75Zm0 1.8c-3.15 0-3.52.01-4.76.07-1.03.05-1.6.22-1.97.37-.49.19-.85.42-1.22.79-.37.37-.6.73-.79 1.22-.15.38-.32.94-.37 1.97-.06 1.24-.07 1.6-.07 4.76s.01 3.52.07 4.76c.05 1.03.22 1.6.37 1.97.19.49.42.85.79 1.22.37.37.73.6 1.22.79.38.15.94.32 1.97.37 1.24.06 1.6.07 4.76.07s3.52-.01 4.76-.07c1.03-.05 1.6-.22 1.97-.37.49-.19.85-.42 1.22-.79.37-.37.6-.73.79-1.22.15-.38.32-.94.37-1.97.06-1.24.07-1.6.07-4.76s-.01-3.52-.07-4.76c-.05-1.03-.22-1.6-.37-1.97a3.37 3.37 0 0 0-.79-1.22 3.37 3.37 0 0 0-1.22-.79c-.38-.15-.94-.32-1.97-.37-1.24-.06-1.6-.07-4.76-.07Zm0 3.98a5.12 5.12 0 1 1 0 10.24 5.12 5.12 0 0 1 0-10.24Zm0 1.8a3.32 3.32 0 1 0 0 6.64 3.32 3.32 0 0 0 0-6.64Zm5.33-1.98a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z"/>
                    </svg>
                  </a>
                  <a
                    href="https://m.facebook.com/groups/194049603974792/?ref=share&mibextid=wwXIfr"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YANA Ministries on Facebook"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
            <div class="legal">
              <span>© 2026 YANA Ministry. All rights reserved.</span>
              <span>Privacy · Accessibility · [Charity registration no.]</span>
            </div>
          </div>
        </footer>

        <script src="/static/app.js"></script>
        {path === '/admin' && <script src="/static/admin.js"></script>}
      </body>
    </html>
  )
}

export default Layout

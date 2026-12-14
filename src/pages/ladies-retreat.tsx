import { IMAGES } from '../images'

export function LadiesRetreatPage() {
  return (
    <>
      {/* ======================= PAGE HERO ======================= */}
      <section class="page-hero">
        <div class="glow"></div>
        <div class="wrap">
          <span class="kicker" style="justify-content:center">
            Annual ladies retreat
          </span>
          <h1>Step away for a weekend. Come back renewed.</h1>
          <p class="lede center" style="margin-left:auto;margin-right:auto">
            A weekend of worship, rest, and real conversation with women who will remember your name long after the
            weekend ends.
          </p>
        </div>
      </section>

      {/* ======================= INTRO SPLIT ======================= */}
      <section class="reveal" style="padding-top:0">
        <div class="wrap split">
          <div>
            <span class="kicker">What to expect</span>
            <h2>A weekend to rest in God's presence.</h2>
            <p style="margin-top:20px;color:var(--cocoa-soft)">
              Each year, YANA Ministries invites women to step away from the busyness of
              everyday life and gather for a weekend of spiritual renewal, meaningful
              connection, and joyful fellowship. Through heartfelt worship, inspiring biblical
              teaching, prayer, and encouragement, we create space for God to refresh our
              hearts and strengthen our faith. Past retreat themes have included: Joy, Be
              Transformed, LORD! I Need You, and I Am the One Your Heart Loves.
            </p>
            <p style="color:var(--cocoa-soft)">
              Details regarding the retreat theme, registration, cost, and payment will be
              shared on our website, through email and postal mail, and on our social media
              pages. We can't wait to welcome you for another beautiful weekend of faith,
              fellowship, and spiritual renewal!
            </p>
          </div>
          <figure class="shot" style="margin:0">
            <img src={IMAGES.retreatHeroFellowship} alt="Three women laughing together outdoors" />
            <div class="badge">
              <b>2027</b>
              <span>Ladies Retreat</span>
            </div>
          </figure>
        </div>
      </section>

      {/* ======================= PICTURE GALLERY ======================= */}
      <section class="reveal" id="gallery" style="padding-top:0">
        <div class="wrap">
          <div class="sec-head" style="text-align:center">
            <span class="kicker" style="justify-content:center">
              Moments from past retreats
            </span>
            <h2>Worship, laughter, and sisterhood.</h2>
          </div>
          <div class="gallery">
            <img class="wide tall" src={IMAGES.retreatGalleryMountainView} alt="Three women standing together on a scenic overlook" />
            <img src={IMAGES.retreatGalleryFriends} alt="Two women sitting outdoors smiling together" />
            <img src={IMAGES.retreatGalleryHikeDuo} alt="Two women on a nature walk together" />
            <img class="tall" src={IMAGES.retreatGalleryForestPath} alt="Two women walking together down a forest path" />
            <img class="wide" src={IMAGES.retreatGalleryGoldenField} alt="Two women standing together in a golden field" />
            <img src={IMAGES.retreatGalleryHandsCircle} alt="Hands joined together in a circle of prayer" />
          </div>
        </div>
      </section>

      {/* ======================= TESTIMONIALS ======================= */}
      <section class="wall reveal" id="testimonials">
        <div class="wrap">
          <div class="sec-head" style="text-align:center">
            <span class="kicker" style="justify-content:center">
              In their own words
            </span>
            <h2>What women are saying about the retreat.</h2>
          </div>
          <div class="notes">
            <div class="note">
              <p>
                "I was able to relax adn let God minister to me."
              </p>
              <div class="who">— Retreat guest, 2023</div>
            </div>
            <div class="note">
              <p>
                "It gave me ample tiem to fix my eyes on Jesus."
              </p>
              <div class="who">— Retreat guest, 2023</div>
            </div>
            <div class="note">
              <p>
                "God was here!"
              </p>
              <div class="who">— Retreat guest, 2024</div>
            </div>
            <div class="note">
              <p>
                "God gave me a change of heart for something I was dealing with."
              </p>
              <div class="who">— Retreat guest, 2022</div>
            </div>
            <div class="note">
              <p>
                "I needed to be renewed and I loved every minute, especially the music."
              </p>
              <div class="who">— Retreat guest, 2024</div>
            </div>
            <div class="note">
              <p>
                "I appreciated spending quiet time in prayer."
              </p>
              <div class="who">— Retreat guest, 2024</div>
            </div>
            <div class="note">
              <p>
                "It was an opportunity to unplug from the stress and busyness of the day-to-day adn to pursue rest and peace and God's love for me."
              </p>
              <div class="who">— Retreat guest, 2024</div>
            </div>
            <div class="note">
              <p>
                "I liked meeting the lovely ladies and just about everything else!"
              </p>
              <div class="who">— Retreat guest, 2024</div>
            </div>
          </div>
          <p class="pull-quote" style="text-align:center;margin-top:44px">
            "You are not alone — and neither am I."
          </p>
        </div>
      </section>

    </>
  )
}

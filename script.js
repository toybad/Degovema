/* ════════════════════════════════════════════════════════════════
   DEGOVEMA AUTOTECH — script.js

   TABLE OF CONTENTS
   ─────────────────────────────────────────────────────────────
    1.  Navbar — Scroll Shadow Effect
    2.  Navbar — Active Link Highlight (scroll spy)
    3.  Navbar — Hamburger Mobile Menu
    4.  Smooth Anchor Scroll (all internal links)
    5.  FAQ Accordion Toggle
    6.  Contact Form Handler
    7.  Scroll Reveal Animation (Intersection Observer)
    8.  Back to Top Button
    9.  Footer Copyright Year (auto-updates)
   10.  Hero Entry Animation on Page Load
   ─────────────────────────────────────────────────────────────
════════════════════════════════════════════════════════════════ */


/* ════════════════════════════════════════════════════════════════
   1. NAVBAR — SCROLL SHADOW EFFECT
   Adds the .scrolled class (which triggers a box-shadow in CSS)
   when the user has scrolled more than 50px down the page.
════════════════════════════════════════════════════════════════ */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (!navbar) return;
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true }); // passive:true = better scroll performance


/* ════════════════════════════════════════════════════════════════
   2. NAVBAR — ACTIVE LINK HIGHLIGHT (SCROLL SPY)
   As the user scrolls, detects which section is currently in view
   and adds the .active class to the matching nav link.
   This creates the glowing underline on the current section.

   HOW IT WORKS:
   - Loops through all <section id="..."> elements
   - If the section's top is within 140px of the viewport top,
     mark its matching nav link as active.
════════════════════════════════════════════════════════════════ */
const allSections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let current = '';

  allSections.forEach(sec => {
    // Section is "current" if its top edge is within 140px of viewport top
    if (window.scrollY >= sec.offsetTop - 140) {
      current = sec.getAttribute('id');
    }
  });

  allNavLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}, { passive: true });


/* ════════════════════════════════════════════════════════════════
   3. NAVBAR — HAMBURGER MOBILE MENU
   Clicking the hamburger icon (☰) on mobile opens/closes the
   full-screen navigation overlay.

   HOW IT WORKS:
   - Toggles .open class on both the hamburger button and nav links
   - The .open class on .hamburger animates the three bars into an X
   - The .open class on .nav-links changes display from none to flex
   - Clicking any nav link automatically closes the menu
   - document.body.style.overflow prevents background scrolling
════════════════════════════════════════════════════════════════ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

if (hamburger && navLinks) {

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');

    // Toggle open state
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');

    // Prevent / restore background scroll when menu is open
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  // Close menu when any nav link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = ''; // Restore scrolling
    });
  });
}


/* ════════════════════════════════════════════════════════════════
   4. SMOOTH ANCHOR SCROLL
   All internal links (href="#section-id") scroll smoothly to their
   target, accounting for the sticky navbar height.

   NOTE: CSS `scroll-behavior: smooth` handles most cases, but
   this JS version gives more accurate offset compensation.
════════════════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');

    // Skip empty # links (e.g. social placeholder links)
    if (!targetId || targetId === '#') return;

    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    e.preventDefault();

    // Calculate offset: navbar height + a little extra breathing room
    const navHeight   = navbar ? navbar.offsetHeight : 0;
    const extraOffset = 12; // px — adjust if headings feel too close to navbar
    const targetPos   = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - extraOffset;

    window.scrollTo({ top: targetPos, behavior: 'smooth' });

    // Close mobile menu if open
    if (navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
});


/* ════════════════════════════════════════════════════════════════
   5. FAQ ACCORDION TOGGLE
   Called via onclick="toggleFaq(this)" on each .faq-q button.

   BEHAVIOUR:
   - Clicking an open question closes it (toggle off)
   - Clicking a closed question opens it AND closes any other open one
   - The + icon rotates to × when open (via CSS .open class)

   TO ADD A NEW FAQ:
   In index.html, copy a .faq-item block. The onclick="toggleFaq(this)"
   on the button is all the JS needed — no changes here required.
════════════════════════════════════════════════════════════════ */
function toggleFaq(clickedBtn) {
  const answer    = clickedBtn.nextElementSibling; // .faq-ans div
  const wasOpen   = answer.classList.contains('open');

  // Step 1: Close ALL currently open FAQ answers and buttons
  document.querySelectorAll('.faq-ans.open').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-q.open').forEach(b => b.classList.remove('open'));

  // Step 2: If the clicked one was closed, open it now
  // (If it was already open, Step 1 already closed it — that's the toggle)
  if (!wasOpen) {
    answer.classList.add('open');
    clickedBtn.classList.add('open');

    // Optional: scroll the opened item into comfortable view
    setTimeout(() => {
      clickedBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  }
}


/* ════════════════════════════════════════════════════════════════
   6. CONTACT FORM HANDLER
   Called via onsubmit="handleSubmit(event)" on the <form> tag.

   CURRENT BEHAVIOUR:
   - Prevents page reload on submit
   - Shows a loading state on the button
   - Simulates a 1.5s network delay
   - Clears form fields and shows success message
   - Hides success message after 7 seconds

   TO CONNECT TO A REAL BACKEND:
   Replace the setTimeout block with a real fetch() call, e.g.:
     fetch('https://formspree.io/f/YOUR_FORM_ID', {
       method: 'POST',
       body: new FormData(event.target),
       headers: { 'Accept': 'application/json' }
     }).then(r => { if (r.ok) showSuccess(); });

   See SETUP-GUIDE.txt for step-by-step instructions.
════════════════════════════════════════════════════════════════ */
function handleSubmit(event) {
  event.preventDefault(); // Stop page from refreshing

  const form       = event.target;
  const submitBtn  = document.getElementById('submitBtn');
  const successMsg = document.getElementById('formSuccess');

  // Disable button and show loading text
  if (submitBtn) {
    submitBtn.textContent  = 'Sending…';
    submitBtn.disabled     = true;
    submitBtn.style.opacity = '0.65';
    submitBtn.style.cursor  = 'not-allowed';
  }

  // Simulate network request (replace with real API call if needed)
  setTimeout(() => {

    // Reset the form
    form.reset();

    // Show success message
    if (successMsg) {
      successMsg.style.display = 'block';
    }

    // Restore submit button
    if (submitBtn) {
      submitBtn.textContent   = 'Send Message →';
      submitBtn.disabled      = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.cursor  = 'pointer';
    }

    // Auto-hide success message after 7 seconds
    setTimeout(() => {
      if (successMsg) successMsg.style.display = 'none';
    }, 7000);

  }, 1500); // 1.5 second fake delay
}


/* ════════════════════════════════════════════════════════════════
   7. SCROLL REVEAL ANIMATION
   Uses the browser's IntersectionObserver API to detect when
   elements enter the viewport, then adds the .revealed class
   which triggers the CSS fade-up transition.

   USAGE IN HTML:
     <div data-reveal>...</div>              ← animates in
     <div data-reveal data-delay="200">...  ← animates in with 200ms delay

   USAGE IN CSS (already set up in style.css):
     [data-reveal]          { opacity: 0; transform: translateY(28px); ... }
     [data-reveal].revealed { opacity: 1; transform: translateY(0); }

   TO ANIMATE A NEW ELEMENT:
   Simply add data-reveal to any HTML element. No JS changes needed.
════════════════════════════════════════════════════════════════ */
const revealEls = document.querySelectorAll('[data-reveal]');

if (revealEls.length > 0) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // Read optional delay from data-delay attribute (in ms)
      const delay = parseInt(entry.target.getAttribute('data-delay')) || 0;

      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, delay);

      // Stop watching this element once it has animated — saves resources
      revealObserver.unobserve(entry.target);
    });
  }, {
    threshold:  0.10,   // Trigger when 10% of element is visible
    rootMargin: '0px'   // No extra offset
  });

  revealEls.forEach(el => revealObserver.observe(el));
}


/* ════════════════════════════════════════════════════════════════
   8. BACK TO TOP BUTTON
   Shows/hides the floating ↑ button based on scroll position.
   The button calls scrollToTop() via onclick in the HTML.
════════════════════════════════════════════════════════════════ */
const backTopBtn = document.getElementById('backTop');

// Show button after 400px of scroll, hide it otherwise
window.addEventListener('scroll', () => {
  if (!backTopBtn) return;
  backTopBtn.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

// Scroll smoothly to the top of the page
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


/* ════════════════════════════════════════════════════════════════
   9. FOOTER COPYRIGHT YEAR
   Automatically sets the current year in the footer copyright line.
   The <span id="copyrightYear"> in the HTML is updated here.
   This means you never need to manually update the year.
════════════════════════════════════════════════════════════════ */
const yearEl = document.getElementById('copyrightYear');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}


/* ════════════════════════════════════════════════════════════════
  10. HERO ENTRY ANIMATION ON PAGE LOAD
   Kicks off the hero section's staggered entrance animation
   as soon as the page's HTML is fully parsed.

   The hero headline, eyebrow, lead text, and buttons each
   fade in with a slight delay between them — creating the
   "waterfall" entrance effect.
════════════════════════════════════════════════════════════════ */
window.addEventListener('DOMContentLoaded', () => {

  // Elements to animate in sequence
  const heroAnimElements = [
    { selector: '.hero-eyebrow', delay: 0 },
    { selector: '.hero-h1',      delay: 100 },
    { selector: '.hero-lead',    delay: 250 },
    { selector: '.hero-actions', delay: 380 },
    { selector: '.hero-trust-row', delay: 480 },
    { selector: '.hero-stats',   delay: 200 },
  ];

  heroAnimElements.forEach(({ selector, delay }) => {
    const el = document.querySelector(selector);
    if (!el) return;

    // Start invisible, slightly shifted down
    el.style.opacity   = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';

    // Animate in after the specified delay
    setTimeout(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    }, delay + 80); // +80ms base offset to let CSS render first
  });

  // Also trigger the floating badge animation
  const badge = document.querySelector('.hero-badge');
  if (badge) {
    badge.style.animation = 'floatBadge 0.8s ease 0.6s both';
  }
});

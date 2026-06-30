/* ===================================
   AbsolutAI — Script v4
   Scroll Animations, Counters, FAQ, Mobile Menu
   =================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar Scroll Effect ──
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ── Mobile Menu ──
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNav.classList.toggle('active');
      const icon = mobileMenuBtn.querySelector('i');
      if (mobileNav.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
      } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
      }
    });

    // Close mobile nav when a link is clicked
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('active');
        const icon = mobileMenuBtn.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
      });
    });
  }

  // ── Scroll Reveal Animations ──
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ── Counter Animation ──
  const counters = document.querySelectorAll('.counter');
  const counterAnimated = new Set();

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target) || counterAnimated.has(el)) return;
    counterAnimated.add(el);

    const duration = 2000;
    const startTime = performance.now();

    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(updateCounter);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(counter => counterObserver.observe(counter));

  // ── FAQ Accordion ──
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all open items
      faqItems.forEach(i => i.classList.remove('active'));

      // Toggle current
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // ── Smooth Scroll for Anchor Links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ── CTA Form (simple demo feedback) ──
  const ctaSubmit = document.getElementById('cta-submit');
  const ctaEmail = document.getElementById('cta-email');

  if (ctaSubmit && ctaEmail) {
    ctaSubmit.addEventListener('click', () => {
      const email = ctaEmail.value.trim();
      if (email && email.includes('@')) {
        ctaSubmit.innerHTML = '<i class="fas fa-check"></i> We\'ll be in touch!';
        ctaSubmit.style.pointerEvents = 'none';
        ctaEmail.value = '';
        ctaEmail.disabled = true;

        setTimeout(() => {
          ctaSubmit.innerHTML = 'Get Started <i class="fas fa-arrow-right"></i>';
          ctaSubmit.style.pointerEvents = 'auto';
          ctaEmail.disabled = false;
        }, 4000);
      } else {
        ctaEmail.style.borderColor = '#ef4444';
        ctaEmail.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.2)';
        setTimeout(() => {
          ctaEmail.style.borderColor = '';
          ctaEmail.style.boxShadow = '';
        }, 2000);
      }
    });
  }

  // ── Parallax background orbs on mouse move ──
  const orbs = document.querySelectorAll('.bg-orb');
  if (orbs.length > 0 && window.innerWidth > 768) {
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;

      orbs.forEach((orb, index) => {
        const speed = (index + 1) * 8;
        orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    }, { passive: true });
  }

  // ── Multi-Page Additions: ROI Calculator ──
  const roiCalculateBtn = document.getElementById('roi-calculate');
  if (roiCalculateBtn) {
    roiCalculateBtn.addEventListener('click', () => {
      // Inputs
      const leads = parseFloat(document.getElementById('roi-leads').value) || 0;
      const conversionRate = parseFloat(document.getElementById('roi-conversion').value) || 0;
      const dealValue = parseFloat(document.getElementById('roi-deal-value').value) || 0;
      const missedCalls = parseFloat(document.getElementById('roi-missed-calls').value) || 0;
      const adminHours = parseFloat(document.getElementById('roi-admin-hours').value) || 0;
      const hourlyRate = parseFloat(document.getElementById('roi-hourly-rate').value) || 0;

      // Assumptions for AI Impact
      const conversionBoost = 0.20; // 20% relative boost in conversion via better nurturing
      const adminTimeSaved = 0.80; // 80% of admin tasks automated
      const weeksPerMonth = 4.33;

      // Calculations
      // 1. Additional Revenue from better conversion
      const newConversionRate = (conversionRate / 100) * (1 + conversionBoost);
      const currentConversions = leads * (conversionRate / 100);
      const newConversions = leads * newConversionRate;
      const additionalRevenue = (newConversions - currentConversions) * dealValue;

      // 2. Revenue Recovered from Missed Calls (Assuming 20% of missed calls become leads and convert at the new rate)
      const missedCallsMonthly = missedCalls * weeksPerMonth;
      const recoveredLeads = missedCallsMonthly * 0.20;
      const recoveredConversions = recoveredLeads * newConversionRate;
      const recoveredRevenue = recoveredConversions * dealValue;

      // 3. Admin Costs Saved
      const rawHoursSaved = adminHours * adminTimeSaved * weeksPerMonth;
      const costSavings = rawHoursSaved * hourlyRate;

      // Totals
      const totalMonthly = additionalRevenue + recoveredRevenue + costSavings;
      const totalAnnual = totalMonthly * 12;

      // Format currency
      const formatCurrency = (val) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

      // Update DOM with simple animation
      const updateEl = (id, html) => {
        const el = document.getElementById(id);
        el.style.opacity = '0';
        setTimeout(() => {
          el.innerHTML = html;
          el.style.opacity = '1';
        }, 300);
      };

      updateEl('roi-revenue', formatCurrency(additionalRevenue));
      updateEl('roi-missed-revenue', formatCurrency(recoveredRevenue));
      updateEl('roi-hours-saved', Math.round(rawHoursSaved) + ' hrs');
      updateEl('roi-cost-savings', formatCurrency(costSavings));
      updateEl('roi-total', formatCurrency(totalMonthly));
      updateEl('roi-annual', formatCurrency(totalAnnual));

      // Scroll to results smoothly
      const resultsEl = document.getElementById('roi-results');
      resultsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      // Animate the result cards to highlight them
      const resultCards = document.querySelectorAll('.roi-result-card');
      resultCards.forEach(card => {
        card.style.transform = 'scale(0.98)';
        setTimeout(() => card.style.transform = 'scale(1)', 300);
      });
    });
  }

  // ── Multi-Page Additions: Contact Form ──
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('contact-submit');
      
      // Simulate form submission
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.style.pointerEvents = 'none';
      
      setTimeout(() => {
        submitBtn.innerHTML = '<i class="fas fa-check"></i> Message Sent Successfully!';
        submitBtn.classList.replace('btn-primary', 'btn-secondary');
        submitBtn.style.background = '#10b981'; // Success green
        submitBtn.style.borderColor = '#10b981';
        
        // Disable form inputs
        const inputs = contactForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => input.disabled = true);
      }, 1500);
    });
  }

  // ── Theme Toggle (Light / Dark Mode) ──
  const themeToggleBtns = document.querySelectorAll('.theme-toggle');
  const htmlEl = document.documentElement;

  const setTheme = (theme) => {
    if (theme === 'light') {
      htmlEl.setAttribute('data-theme', 'light');
    } else {
      htmlEl.removeAttribute('data-theme');
    }
  };

  // 1. Check for saved user preference
  const savedTheme = localStorage.getItem('absolutai-theme');
  
  // 2. Check system preference
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)');

  // Initialize theme
  if (savedTheme) {
    setTheme(savedTheme);
  } else if (prefersLight.matches) {
    setTheme('light');
  }

  // Toggle handler (manual override)
  const toggleTheme = () => {
    const isLight = htmlEl.hasAttribute('data-theme');
    const newTheme = isLight ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('absolutai-theme', newTheme);
  };

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });

  // Listen for system theme changes (applies only if user hasn't manually overridden)
  prefersLight.addEventListener('change', (e) => {
    if (!localStorage.getItem('absolutai-theme')) {
      setTheme(e.matches ? 'light' : 'dark');
    }
  });

});

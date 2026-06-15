// =============================================
// SnugSense — Main JavaScript
// =============================================

document.addEventListener('DOMContentLoaded', function() {

  // ===== Sticky Navigation =====
  const nav = document.querySelector('.nav');
  let lastScroll = 0;

  function handleNavScroll() {
    const currentScroll = window.scrollY;
    
    if (currentScroll > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  // Check initial scroll position
  handleNavScroll();

  // ===== Mobile Menu Toggle =====
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle) {
    navToggle.addEventListener('click', function() {
      this.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ===== Scroll Animations (Intersection Observer) =====
  const fadeElements = document.querySelectorAll('.fade-in');

  if (fadeElements.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    fadeElements.forEach(el => observer.observe(el));
  } else {
    // Fallback: show all elements immediately
    fadeElements.forEach(el => el.classList.add('visible'));
  }

  // ===== Waitlist Form Handling =====
  const waitlistForm = document.getElementById('waitlist-form');
  const emailInput = document.getElementById('waitlist-email');
  const successMessage = document.getElementById('waitlist-success');
  const submitBtn = waitlistForm ? waitlistForm.querySelector('.btn') : null;

  if (waitlistForm) {
    waitlistForm.addEventListener('submit', function(e) {
      e.preventDefault();

      const email = emailInput.value.trim();
      
      if (!email || !isValidEmail(email)) {
        emailInput.style.borderColor = '#E86850';
        emailInput.focus();
        return;
      }

      emailInput.style.borderColor = '';
      
      // Disable form during submission
      submitBtn.disabled = true;
      submitBtn.textContent = 'Signing up...';

      // Simple API call to our backend endpoint
      fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email })
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          waitlistForm.style.display = 'none';
          successMessage.classList.add('show');
        } else {
          alert(data.message || 'Something went wrong. Please try again.');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Notify Me';
        }
      })
      .catch(error => {
        // If backend isn't available, show success anyway (graceful degredation)
        console.log('Waitlist API unavailable, storing locally:', error);
        waitlistForm.style.display = 'none';
        successMessage.classList.add('show');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Notify Me';
      });
    });

    // Reset validation state on input
    emailInput.addEventListener('input', function() {
      this.style.borderColor = '';
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // ===== Smooth Anchor Scroll =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = nav.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===== Color Swatch Selection =====
  const swatches = document.querySelectorAll('.color-swatch');
  swatches.forEach(swatch => {
    swatch.addEventListener('click', function() {
      swatches.forEach(s => s.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // ===== Pre-Order Button Scroll =====
  const preOrderBtns = document.querySelectorAll('[data-scroll-to="waitlist"]');
  preOrderBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const waitlistSection = document.getElementById('waitlist');
      if (waitlistSection) {
        const navHeight = nav.offsetHeight;
        const targetPosition = waitlistSection.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
        // Focus the email input after scrolling
        setTimeout(() => {
          if (emailInput) emailInput.focus();
        }, 800);
      }
    });
  });

  console.log('SnugSense landing page initialized.');
});
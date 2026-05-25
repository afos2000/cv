(function () {
  'use strict';

  const CONFIG_URL = 'config.json';
  let config = null;

  // ── Particle Network ──
  function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles;

    const COUNT = 50;
    const MAX_DIST = 150;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    }

    function createParticles() {
      particles = [];
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 1.5 + 0.5
        });
      }
    }

    resize();
    createParticles();
    window.addEventListener('resize', function () {
      resize();
      createParticles();
    });

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.5)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = 'rgba(34, 211, 238, ' + (0.08 * (1 - dist / MAX_DIST)) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    draw();
  }

  // ── Typewriter effect ──
  function typewriter(el, text, speed, callback) {
    let i = 0;
    el.textContent = '';
    function type() {
      if (i < text.length) {
        el.textContent += text[i];
        i++;
        setTimeout(type, speed);
      } else if (callback) {
        callback();
      }
    }
    type();
  }

  // ── Scroll Reveal ──
  function initScrollReveal() {
    const els = document.querySelectorAll('.scroll-reveal');
    if (!els.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    els.forEach(function (el) { observer.observe(el); });
  }

  // ── Animated Counters ──
  function animateCounters() {
    document.querySelectorAll('.stat-counter').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-target'));
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1500;
      var start = performance.now();

      function update(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target + suffix;
      }

      requestAnimationFrame(update);
    });
  }

  // ── Command Palette ──
  function initCmdPalette() {
    var overlay = document.getElementById('cmd-palette');
    var input = document.getElementById('cmd-input');
    var results = document.getElementById('cmd-results');

    if (!overlay) return;

    var items = [];
    document.querySelectorAll('.nav-item').forEach(function (a) {
      items.push({
        label: a.textContent.trim(),
        href: a.getAttribute('href'),
        cmd: a.getAttribute('data-cmd') || a.textContent.trim()
      });
    });

    function render(query) {
      var q = (query || '').toLowerCase();
      var filtered = items.filter(function (i) {
        return i.label.toLowerCase().indexOf(q) !== -1 || i.cmd.toLowerCase().indexOf(q) !== -1;
      });

      if (!filtered.length) {
        results.innerHTML = '<div class="cmd-item" style="color:var(--text-secondary);font-size:13px;padding:16px;text-align:center;">No matches</div>';
        return;
      }

      results.innerHTML = filtered.map(function (i) {
        return '<a href="' + i.href + '" class="cmd-item" tabindex="-1">' +
          '<span class="cmd-item-label"><span style="color:var(--green)">$</span> ' + i.cmd + '</span>' +
          '<span class="cmd-item-key">' + i.label + '</span>' +
          '</a>';
      }).join('');
    }

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        overlay.classList.toggle('active');
        if (overlay.classList.contains('active')) {
          input.value = '';
          render('');
          input.focus();
        }
      }
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        overlay.classList.remove('active');
      }
    });

    input.addEventListener('input', function () { render(input.value); });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var link = results.querySelector('.cmd-item');
        if (link) { window.location.href = link.getAttribute('href'); }
      }
    });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  }

  // ── Load config and render ──
  async function loadConfig() {
    try {
      const res = await fetch(CONFIG_URL);
      config = await res.json();
    } catch (e) {
      console.warn('Failed to load config.json, using defaults');
    }
    render();
  }

  function render() {
    if (!config) {
      config = {
        site: { title: 'Andres Fortega', tagline: 'DevOps & Platform Engineer', email: '', url: '' },
        terminal: { user: 'root', host: 'andreskube', promptPath: '~', footerCommand: '' },
        social: { github: '#', linkedin: '#' },
        about: ['DevOps & Platform Engineer.'],
        skills: [],
        experience: [],
        projects: []
      };
    }

    // About
    const aboutBody = document.getElementById('about-body');
    if (aboutBody && config.about) {
      aboutBody.innerHTML = config.about.map(function (p) {
        return '<p class="about-text">' + p + '</p>';
      }).join('');
    }

    // Skills
    const skillsBody = document.getElementById('skills-body');
    if (skillsBody && config.skills && config.skills.length) {
      skillsBody.innerHTML = '<div class="skills-grid">' + config.skills.map(function (s) {
        return '<div class="skill-card scroll-reveal">' +
          '<div class="skill-category">' + s.category + '</div>' +
          '<div class="skill-items">' + s.items.map(function (t) {
            return '<span class="skill-tag">' + t + '</span>';
          }).join('') + '</div></div>';
      }).join('') + '</div>';
    }

    // Experience
    const expBody = document.getElementById('experience-body');
    if (expBody && config.experience && config.experience.length) {
      expBody.innerHTML = config.experience.map(function (e) {
        return '<div class="exp-card scroll-reveal">' +
          '<div class="exp-header">' +
          '<span><span class="exp-role">' + e.role + '</span> @ <span class="exp-company">' + e.company + '</span></span>' +
          '<span class="exp-period">' + e.period + '</span></div>' +
          '<ul class="exp-highlights">' + e.highlights.map(function (h) {
            return '<li>' + h + '</li>';
          }).join('') + '</ul></div>';
      }).join('');
    }

    // Projects
    const projBody = document.getElementById('projects-body');
    if (projBody && config.projects && config.projects.length) {
      projBody.innerHTML = '<div class="projects-grid">' + config.projects.map(function (p) {
        return '<a href="' + p.url + '" class="project-card scroll-reveal" target="_blank" rel="noopener noreferrer">' +
          '<div class="project-name">' + p.name + '</div>' +
          '<div class="project-desc">' + p.description + '</div>' +
          '<div class="project-tech">' + p.tech.map(function (t) {
            return '<span class="project-tech-tag">' + t + '</span>';
          }).join('') + '</div></a>';
      }).join('') + '</div>';
    }

    // Publications
    const pubsBody = document.getElementById('publications-body');
    if (pubsBody && config.publications && config.publications.length) {
      var pubsHtml = '';
      for (var pi = 0; pi < config.publications.length; pi++) {
        var pub = config.publications[pi];
        pubsHtml += '<div class="pub-item scroll-reveal">';
        pubsHtml += '<div class="pub-title">' + pub.title + '</div>';
        pubsHtml += '<div class="pub-journal">' + pub.journal + '</div>';
        if (pub.url) {
          pubsHtml += '<a href="' + pub.url + '" class="pub-link" target="_blank" rel="noopener noreferrer"><span class="arrow">></span> paper</a>';
        }
        pubsHtml += '</div>';
      }
      pubsBody.innerHTML = pubsHtml;
    }

    // Languages
    const langBody = document.getElementById('languages-body');
    if (langBody && config.languages && config.languages.length) {
      langBody.innerHTML = '<div class="lang-list">' + config.languages.map(function (l) {
        return '<span class="lang-tag">' + l + '</span>';
      }).join('') + '</div>';
    }

    // Contact
    const contactBody = document.getElementById('contact-body');
    if (contactBody) {
      var links = [];
      if (config.social.github) links.push({ label: 'GitHub', url: config.social.github });
      if (config.social.linkedin) links.push({ label: 'LinkedIn', url: config.social.linkedin });
      if (config.site.email) links.push({ label: 'Email', url: 'mailto:' + config.site.email });
      if (config.site.url) links.push({ label: 'Website', url: config.site.url });

      contactBody.innerHTML = '<div class="contact-links">' + links.map(function (l) {
        return '<a href="' + l.url + '" class="contact-link" target="_blank" rel="noopener noreferrer">' +
          '<span class="arrow">></span> ' + l.label + '</a>';
      }).join('') + '</div>';
    }

    // Footer command
    const footerCmd = document.getElementById('footer-command');
    if (footerCmd && config.terminal.footerCommand) {
      footerCmd.textContent = config.terminal.footerCommand;
    }

    // Typewriter on hero
    const typedEl = document.getElementById('typed-text');
    if (typedEl && config.site.tagline) {
      typewriter(typedEl, config.site.tagline, 40);
    }

    // Page title
    if (config.site.title) {
      document.title = 'afos2000@andreskube:~# \u2014 ' + config.site.title;
    }

    // Animate stat counters after render
    animateCounters();

    // Init scroll reveal after DOM is populated
    initScrollReveal();
  }

  // ── Smooth scroll for nav links ──
  function initNav() {
    document.querySelectorAll('.nav-item[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ── Keybinding: press 1-7 for nav items ──
  function initKeys() {
    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var num = parseInt(e.key);
      if (num >= 1 && num <= 7) {
        var links = document.querySelectorAll('.nav-item');
        var idx = num - 1;
        if (links[idx]) { links[idx].click(); links[idx].focus(); }
      }
    });
  }

  // ── Init ──
  document.addEventListener('DOMContentLoaded', function () {
    initParticles();
    initNav();
    initKeys();
    initCmdPalette();
    loadConfig();
  });
})();

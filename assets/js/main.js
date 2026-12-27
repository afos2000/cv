(function () {
  'use strict';

  var CONFIG_URL = 'config.json';
  var config = null;

  // ── Scroll Reveal ──
  function initScrollReveal() {
    var els = document.querySelectorAll('.scroll-reveal');
    if (!els.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    els.forEach(function (el) { observer.observe(el); });
  }

  // ── Load config and render ──
  function loadConfig() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', CONFIG_URL, true);
    xhr.onload = function () {
      if (xhr.status === 200) {
        try { config = JSON.parse(xhr.responseText); } catch (e) { config = null; }
      }
      render();
    };
    xhr.onerror = function () { render(); };
    xhr.send();
  }

  function render() {
    if (!config) return;

    // Hero tagline
    var taglineEl = document.getElementById('hero-tagline');
    if (taglineEl && config.site.tagline) {
      taglineEl.textContent = config.site.tagline;
    }

    // About
    var aboutBody = document.getElementById('about-body');
    if (aboutBody && config.about) {
      aboutBody.innerHTML = config.about.map(function (p) {
        return '<p class="about-text">' + p + '</p>';
      }).join('');
    }

    // Skills
    var skillsBody = document.getElementById('skills-body');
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
    var expBody = document.getElementById('experience-body');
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
    var projBody = document.getElementById('projects-body');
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
    var pubsBody = document.getElementById('publications-body');
    if (pubsBody && config.publications && config.publications.length) {
      var pubsHtml = '';
      for (var pi = 0; pi < config.publications.length; pi++) {
        var pub = config.publications[pi];
        pubsHtml += '<div class="pub-item scroll-reveal">';
        pubsHtml += '<div class="pub-title">' + pub.title + '</div>';
        pubsHtml += '<div class="pub-journal">' + pub.journal + '</div>';
        if (pub.url) {
          pubsHtml += '<a href="' + pub.url + '" class="pub-link" target="_blank" rel="noopener noreferrer">&rarr; paper</a>';
        }
        pubsHtml += '</div>';
      }
      pubsBody.innerHTML = pubsHtml;
    }

    // Languages
    var langBody = document.getElementById('languages-body');
    if (langBody && config.languages && config.languages.length) {
      langBody.innerHTML = '<div class="lang-list">' + config.languages.map(function (l) {
        return '<span class="lang-tag">' + l + '</span>';
      }).join('') + '</div>';
    }

    // Contact
    var contactBody = document.getElementById('contact-body');
    if (contactBody) {
      var links = [];
      if (config.social && config.social.github) links.push({ label: 'GitHub', url: config.social.github });
      if (config.social && config.social.linkedin) links.push({ label: 'LinkedIn', url: config.social.linkedin });
      if (config.site && config.site.email) links.push({ label: 'Email', url: 'mailto:' + config.site.email });
      if (config.site && config.site.url) links.push({ label: 'Website', url: config.site.url });
      contactBody.innerHTML = '<div class="contact-links">' + links.map(function (l) {
        return '<a href="' + l.url + '" class="contact-link" target="_blank" rel="noopener noreferrer">' + l.label + '</a>';
      }).join('') + '</div>';
    }

    // Page title
    if (config.site && config.site.title) {
      document.title = 'Andres Ortega — ' + config.site.title;
    }

    initScrollReveal();
  }

  // ── Smooth scroll ──
  function initNav() {
    document.querySelectorAll('.nav-item[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ── Print / PDF ──
  function initPrint() {
    var btn = document.getElementById('print-btn');
    if (btn) btn.addEventListener('click', function () { window.print(); });
  }

  // ── Init ──
  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initPrint();
    loadConfig();
  });
})();

(function () {
  const uuid = () => (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const STORAGE_KEY = 'ja-portal-data-v1';
  const clone = (value) => (typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value)));
  const ADMIN_SESSION_KEY = 'ja-portal-session';
  const LOCK_THRESHOLD = 3;
  const LOCK_DURATION_MINUTES = 15;

  const defaultData = {
    company: {
      name: 'Jirawala Axis',
      tagline: 'Your Axis to Quality Hardware Solutions',
      about: 'Jirawala Axis supplies premium hinges, drawers, and surfaces to design professionals across Western India.',
      mission: 'Deliver dependable stock, transparent pricing, and the region\'s most rewarding partner programme.',
      supplies: ['Architectural Hardware', 'Kitchen & Wardrobe Systems', 'Sliding Solutions', 'Surfaces & Panels', 'Lighting Accessories'],
      segments: ['Designers', 'Carpenters', 'Dealers', 'Developers'],
      differentiators: [
        { title: 'Assured Availability', description: '90% of our SKUs are available ex-stock for immediate dispatch.' },
        { title: 'Rewards that Matter', description: 'Every purchase grows your quarterly and lifetime reward balance.' },
        { title: 'Specialist Support', description: 'Dedicated trade advisors help plan BOQs, logistics, and after-sales.' },
        { title: 'Pan-Maharashtra Reach', description: 'Next-day delivery across key Maharashtra districts.' }
      ],
      phone: '+919876543210',
      whatsapp: '+919876543210',
      email: 'contact@jirawalaaxis.com',
      address: 'Plot 18, Hardware Estate, Pune 411001',
      hours: [
        { day: 'Monday - Friday', time: '9:00 AM – 7:00 PM' },
        { day: 'Saturday', time: '10:00 AM – 5:00 PM' },
        { day: 'Sunday', time: 'Closed' }
      ],
      mapLink: 'https://maps.google.com/?q=Jirawala+Axis+Pune'
    },
    partners: [
      {
        id: uuid(),
        type: 'DESIGNER',
        name: 'Ananya Sharma',
        firm: 'Creative Corners Studio',
        city: 'Pune',
        state: 'Maharashtra',
        phone: '9123456789',
        email: 'ananya@creativecorners.in',
        website: 'https://creativecorners.in',
        portfolio: ['https://example.com/project-1'],
        logo: null,
        verified: true,
        featured: true,
        active: true,
        createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
        updatedAt: Date.now(),
        points_current_quarter: 12500,
        points_lifetime: 48000
      },
      {
        id: uuid(),
        type: 'CARPENTER',
        name: 'Rajesh Kumar',
        firm: 'Precision Woodworks',
        city: 'Nashik',
        state: 'Maharashtra',
        phone: '9133345678',
        email: 'support@precisionwoodworks.in',
        website: 'https://precisionwoodworks.in',
        portfolio: [],
        logo: null,
        verified: false,
        featured: false,
        active: true,
        createdAt: Date.now() - 120 * 24 * 60 * 60 * 1000,
        updatedAt: Date.now(),
        points_current_quarter: 9800,
        points_lifetime: 12000
      },
      {
        id: uuid(),
        type: 'DEALER',
        name: 'Meera Traders',
        firm: 'Meera Traders',
        city: 'Aurangabad',
        state: 'Maharashtra',
        phone: '9172276543',
        email: 'hello@meeratraders.in',
        website: '',
        portfolio: [],
        logo: null,
        verified: true,
        featured: true,
        active: true,
        createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000,
        updatedAt: Date.now(),
        points_current_quarter: 15600,
        points_lifetime: 22000
      }
    ],
    points: [
      {
        id: uuid(),
        partnerId: null,
        partnerName: 'Ananya Sharma',
        amount: 50000,
        points: 5000,
        invoice: 'INV-2025-101',
        date: new Date().toISOString().split('T')[0],
        status: 'APPROVED',
        notes: 'Kitchen hardware for Rivera project',
        history: [{ action: 'CREATED', at: Date.now(), by: 'system' }, { action: 'APPROVED', at: Date.now(), by: 'system' }]
      }
    ],
    catalogues: [
      {
        id: uuid(),
        title: 'Axis Kitchen Systems Vol. 3',
        version: 'v3.0',
        tags: ['Kitchen Systems', 'Drawer Systems'],
        active: true,
        file: createSampleFile('Axis Kitchen Systems Vol. 3'),
        mime: 'application/pdf',
        updatedAt: Date.now() - 5 * 24 * 60 * 60 * 1000
      },
      {
        id: uuid(),
        title: 'Sliding Solutions Digest',
        version: '2025 Edition',
        tags: ['Sliding Solutions'],
        active: true,
        file: createSampleFile('Sliding Solutions Digest'),
        mime: 'application/pdf',
        updatedAt: Date.now() - 40 * 24 * 60 * 60 * 1000
      }
    ],
    podcasts: [
      {
        id: uuid(),
        title: 'Winning the Quarter: Designer Playbook',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        date: '2025-01-05'
      },
      {
        id: uuid(),
        title: 'How Dealers Maximise Points',
        url: 'https://www.youtube.com/watch?v=Zi_XLOBDo_Y',
        date: '2024-11-22'
      }
    ],
    scheme: {
      title: 'Q4 Bonanza',
      reward: 'Top ranked partner wins a 3N/4D trip to Goa',
      active: true
    },
    leaderboard: {
      quarter: '2025 Q4',
      locked: false,
      conversionPer100: 10
    },
    snapshots: [],
    admin: {
      password: btoa('axis@2025'),
      loginAttempts: 0,
      lockedUntil: null,
      lastLogin: null
    },
    activity: []
  };

  function createSampleFile(title) {
    const content = `Sample catalogue for ${title}. Replace with actual PDF via admin portal.`;
    return btoa(unescape(encodeURIComponent(content)));
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = clone(defaultData);
        // map partnerId references for seeded points
        if (seeded.points[0]) {
          seeded.points[0].partnerId = seeded.partners[0].id;
        }
        saveData(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (error) {
      console.error('Failed to load data', error);
      return clone(defaultData);
    }
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function saveSession(session) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  }

  function loadSession() {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  const state = {
    data: loadData(),
    filter: {
      portfolio: { type: 'ALL', search: '', sort: 'points' },
      leaderboard: { type: 'ALL' },
      catalogues: { tags: [], search: '' },
      podcasts: { sort: 'newest' },
      points: 'ALL'
    },
    admin: {
      authenticated: false,
      email: null
    }
  };

  const selectors = {
    navLinks: document.querySelectorAll('.primary-nav .nav-link'),
    pages: document.querySelectorAll('main .page'),
    partnerCards: document.querySelector('#partnerCards'),
    partnerEmpty: document.querySelector('[data-empty="partner"]'),
    partnerSearch: document.querySelector('#partnerSearch'),
    partnerSort: document.querySelector('#partnerSort'),
    leaderboardBody: document.querySelector('#leaderboardBody'),
    leaderboardEmpty: document.querySelector('[data-empty="leaderboard"]'),
    schemeBanner: document.querySelector('#schemeBanner'),
    catalogueCards: document.querySelector('#catalogueCards'),
    catalogueEmpty: document.querySelector('[data-empty="catalogues"]'),
    catalogueTags: document.querySelector('#catalogueTags'),
    catalogueSearch: document.querySelector('#catalogueSearch'),
    podcastGrid: document.querySelector('#podcastGrid'),
    podcastEmpty: document.querySelector('[data-empty="podcasts"]'),
    podcastSort: document.querySelector('#podcastSort'),
    contactForm: document.querySelector('#quoteForm'),
    contactSuccess: document.querySelector('#quoteForm .success'),
    loginForm: document.querySelector('#loginForm'),
    logoutBtn: document.querySelector('#logoutBtn'),
    adminStatus: document.querySelector('[data-bind="admin.status"]'),
    adminLockHint: document.querySelector('[data-bind="admin.lockout"]'),
    adminPanels: document.querySelectorAll('.admin-panel'),
    adminNav: document.querySelectorAll('.secondary-nav__link'),
    partnersTableBody: document.querySelector('#partnersTable tbody'),
    pointsTableBody: document.querySelector('#pointsTable tbody'),
    pointsFilter: document.querySelector('#pointsFilter'),
    addPartnerBtn: document.querySelector('#addPartnerBtn'),
    addPointsBtn: document.querySelector('#addPointsBtn'),
    partnerDialog: document.querySelector('#partnerDialog'),
    partnerForm: document.querySelector('#partnerForm'),
    partnerFormTitle: document.querySelector('[data-bind="partnerForm.title"]'),
    pointsDialog: document.querySelector('#pointsDialog'),
    pointsForm: document.querySelector('#pointsForm'),
    catalogueDialog: document.querySelector('#catalogueDialog'),
    catalogueForm: document.querySelector('#catalogueForm'),
    catalogueTableBody: document.querySelector('#catalogueTable tbody'),
    addCatalogueBtn: document.querySelector('#addCatalogueBtn'),
    confirmDialog: document.querySelector('#confirmDialog'),
    confirmTitle: document.querySelector('#confirmTitle'),
    confirmMessage: document.querySelector('#confirmMessage'),
    confirmReasonLabel: document.querySelector('#confirmReasonLabel'),
    confirmReason: document.querySelector('#confirmReason'),
    stats: {
      activePartners: document.querySelector('[data-bind="stats.activePartners"]'),
      quarterPoints: document.querySelector('[data-bind="stats.quarterPoints"]'),
      pending: document.querySelector('[data-bind="stats.pending"]'),
      topPerformer: document.querySelector('[data-bind="stats.topPerformer"]')
    },
    activityList: document.querySelector('#activityLog'),
    schemeForm: document.querySelector('#schemeForm'),
    quarterForm: document.querySelector('#quarterForm'),
    toggleLockBtn: document.querySelector('#toggleLockBtn'),
    snapshotBtn: document.querySelector('#snapshotBtn'),
    resetPointsBtn: document.querySelector('#resetPointsBtn'),
    snapshotList: document.querySelector('#snapshotList'),
    partnerFilterButtons: document.querySelectorAll('[data-filter][data-scope="leaderboard"]'),
    catalogueFormTitle: document.querySelector('[data-bind="catalogueForm.title"]'),
    settingsForm: document.querySelector('#settingsForm'),
    passwordForm: document.querySelector('#passwordForm'),
    activityTemplate: document.querySelector('#activityItemTemplate'),
    partnerTemplate: document.querySelector('#partnerCardTemplate'),
    catalogueTemplate: document.querySelector('#catalogueCardTemplate'),
    leaderboardQuarter: document.querySelector('[data-bind="leaderboard.quarter"]'),
    leaderboardLockStatus: document.querySelectorAll('[data-bind="leaderboard.lockStatus"]'),
    companyBindings: document.querySelectorAll('[data-bind^="company"]'),
    companyLists: document.querySelectorAll('[data-list^="company"]')
  };

  const partnerFilterButtons = document.querySelectorAll('#portfolio .segmented__item');
  const leaderboardFilterButtons = document.querySelectorAll('[data-scope="leaderboard"]');

  function bindCompanyInfo() {
    const { company } = state.data;
    selectors.companyBindings.forEach((el) => {
      const key = el.dataset.bind.split('.')[1];
      if (key && company[key] !== undefined) {
        el.textContent = company[key];
        if (el.dataset.action === 'call') {
          el.href = `tel:${company.phone}`;
        }
        if (el.dataset.action === 'whatsapp') {
          el.href = `https://wa.me/${company.whatsapp.replace(/[^0-9]/g, '')}`;
        }
        if (el.dataset.action === 'email') {
          el.href = `mailto:${company.email}`;
        }
        if (el.dataset.action === 'maps') {
          el.href = company.mapLink;
        }
      }
    });

    selectors.companyLists.forEach((el) => {
      const key = el.dataset.list.split('.')[1];
      const target = company[key];
      el.innerHTML = '';
      if (!target) return;
      if (Array.isArray(target)) {
        target.forEach((item) => {
          let wrapper;
          if (el.tagName === 'UL') {
            wrapper = document.createElement('li');
          } else if (el.classList.contains('tag-list')) {
            wrapper = document.createElement('span');
          } else {
            wrapper = document.createElement('div');
          }

          if (typeof item === 'string') {
            wrapper.textContent = item;
          } else if (item.title) {
            const heading = document.createElement('strong');
            heading.textContent = item.title;
            const para = document.createElement('p');
            para.textContent = item.description;
            wrapper.append(heading, para);
          } else if (item.day) {
            wrapper.textContent = `${item.day}: ${item.time}`;
          }
          el.appendChild(wrapper);
        });
      }
    });

    document.querySelectorAll('[data-action="call"]').forEach((link) => {
      link.href = `tel:${company.phone}`;
    });
    document.querySelectorAll('[data-action="whatsapp"]').forEach((link) => {
      link.href = `https://wa.me/${company.whatsapp.replace(/[^0-9]/g, '')}`;
    });
    document.querySelectorAll('[data-action="email"]').forEach((link) => {
      link.href = `mailto:${company.email}`;
    });
    document.querySelectorAll('[data-action="maps"]').forEach((link) => {
      link.href = company.mapLink;
      link.target = '_blank';
      link.rel = 'noopener';
    });
    document.querySelectorAll('[data-action="quote"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        showPage('contact');
        document.querySelector('#quoteForm').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function showPage(id) {
    selectors.pages.forEach((page) => {
      page.classList.toggle('is-visible', page.id === id);
    });
    selectors.navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.target === id);
    });
  }

  selectors.navLinks.forEach((button) => {
    button.addEventListener('click', () => {
      showPage(button.dataset.target);
    });
  });

  function computeBadges(partner) {
    const badges = [];
    if (partner.verified) badges.push({ label: 'Verified', icon: '✔' });
    if (partner.points_lifetime >= 10000) badges.push({ label: 'Elite', icon: '★' });
    const ninetyDays = 90 * 24 * 60 * 60 * 1000;
    if (Date.now() - partner.createdAt <= ninetyDays) badges.push({ label: 'New', icon: '●' });
    if (partner.featured) badges.push({ label: 'Featured', icon: '⬆' });
    return badges;
  }

  function renderPartners() {
    const { partners } = state.data;
    const { type, search, sort } = state.filter.portfolio;
    const cardsContainer = selectors.partnerCards;
    cardsContainer.innerHTML = '';

    const normalizedSearch = search.trim().toLowerCase();

    let filtered = partners.filter((partner) => partner.active);
    if (type !== 'ALL') {
      filtered = filtered.filter((partner) => partner.type === type);
    }
    if (normalizedSearch) {
      filtered = filtered.filter((partner) => {
        const haystack = [partner.name, partner.firm, partner.city].join(' ').toLowerCase();
        return haystack.includes(normalizedSearch);
      });
    }
    filtered.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      switch (sort) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'city':
          return a.city.localeCompare(b.city);
        default:
          return b.points_current_quarter - a.points_current_quarter;
      }
    });

    filtered.forEach((partner) => {
      const template = selectors.partnerTemplate.content.cloneNode(true);
      const card = template.querySelector('.partner-card');
      const avatar = template.querySelector('[data-avatar]');
      avatar.textContent = partner.logo ? '' : partner.name.charAt(0);
      if (partner.logo) {
        avatar.style.backgroundImage = `url(${partner.logo})`;
        avatar.style.backgroundSize = 'cover';
        avatar.style.backgroundPosition = 'center';
        avatar.textContent = '';
      }
      template.querySelector('[data-name]').textContent = partner.name;
      template.querySelector('[data-firm]').textContent = partner.firm || '—';
      template.querySelector('[data-city]').textContent = partner.city;
      template.querySelector('[data-points]').textContent = partner.points_current_quarter.toLocaleString();
      const badgesContainer = template.querySelector('[data-badges]');
      computeBadges(partner).forEach((badge) => {
        const span = document.createElement('span');
        span.className = 'badge';
        span.textContent = `${badge.icon} ${badge.label}`;
        badgesContainer.appendChild(span);
      });
      const websiteLink = template.querySelector('[data-website]');
      if (partner.website) {
        websiteLink.href = partner.website.startsWith('http') ? partner.website : `https://${partner.website}`;
      } else {
        websiteLink.style.visibility = 'hidden';
      }
      template.querySelector('[data-call]').href = `tel:${partner.phone}`;
      template.querySelector('[data-email]').href = `mailto:${partner.email}`;
      card.addEventListener('click', (event) => {
        if (event.target.tagName === 'A') return;
        showPartnerDetails(partner.id);
      });
      cardsContainer.appendChild(template);
    });

    selectors.partnerEmpty.style.display = filtered.length ? 'none' : 'block';
  }

  function showPartnerDetails(partnerId) {
    const partner = state.data.partners.find((item) => item.id === partnerId);
    if (!partner) return;
    const entries = state.data.points.filter((entry) => entry.partnerId === partnerId && entry.status === 'APPROVED');
    const total = entries.reduce((sum, entry) => sum + entry.points, 0);
    const details = `Partner: ${partner.name}\nFirm: ${partner.firm}\nCity: ${partner.city}\nLifetime Points: ${partner.points_lifetime}\nCurrent Quarter: ${partner.points_current_quarter}\nApproved Purchases: ${entries.length}\nQuarter Total (from entries): ${total}`;
    alert(details);
  }

  function renderLeaderboard() {
    const { partners, leaderboard } = state.data;
    const { type } = state.filter.leaderboard;
    const tbody = selectors.leaderboardBody;
    tbody.innerHTML = '';

    selectors.leaderboardQuarter.textContent = leaderboard.quarter;
    selectors.leaderboardLockStatus.forEach((el) => {
      el.textContent = leaderboard.locked ? '(Locked)' : '(Live)';
      el.className = 'pill';
      el.classList.add(leaderboard.locked ? 'locked' : '');
    });

    const eligible = partners.filter((partner) => partner.active);
    const filtered = type === 'ALL' ? eligible : eligible.filter((partner) => partner.type === type);
    filtered.sort((a, b) => b.points_current_quarter - a.points_current_quarter || a.name.localeCompare(b.name));

    let lastPoints = null;
    let rank = 0;
    let nextRank = 1;
    filtered.forEach((partner) => {
      if (partner.points_current_quarter !== lastPoints) {
        rank = nextRank;
        lastPoints = partner.points_current_quarter;
      }
      const row = document.createElement('tr');
      const rankCell = document.createElement('td');
      rankCell.textContent = rank;
      const nameCell = document.createElement('td');
      nameCell.innerHTML = `<strong>${partner.name}</strong><br><small>${partner.firm || ''}</small>`;
      const typeCell = document.createElement('td');
      typeCell.textContent = partner.type.charAt(0) + partner.type.slice(1).toLowerCase();
      const pointsCell = document.createElement('td');
      pointsCell.className = 'align-right';
      pointsCell.textContent = partner.points_current_quarter.toLocaleString();
      row.append(rankCell, nameCell, typeCell, pointsCell);
      tbody.appendChild(row);
      nextRank += 1;
    });

    selectors.leaderboardEmpty.style.display = filtered.length ? 'none' : 'block';
    renderSchemeBanner();
  }

  function renderSchemeBanner() {
    const { scheme } = state.data;
    if (!scheme.active || !scheme.title || !scheme.reward) {
      selectors.schemeBanner.style.display = 'none';
      selectors.schemeBanner.textContent = '';
      return;
    }
    selectors.schemeBanner.innerHTML = `<strong>${scheme.title}!</strong> The #1 ranked partner earns ${scheme.reward}.`;
    selectors.schemeBanner.style.display = 'block';
  }

  function uniqueTags() {
    const tags = new Set();
    state.data.catalogues.forEach((catalogue) => {
      catalogue.tags.forEach((tag) => tags.add(tag));
    });
    return Array.from(tags).sort();
  }

  function renderCatalogueFilters() {
    const tagContainer = selectors.catalogueTags;
    tagContainer.innerHTML = '';
    uniqueTags().forEach((tag) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cta';
      button.textContent = tag;
      button.dataset.tag = tag;
      if (state.filter.catalogues.tags.includes(tag)) {
        button.classList.add('is-primary');
      }
      button.addEventListener('click', () => {
        toggleCatalogueTag(tag);
      });
      tagContainer.appendChild(button);
    });
  }

  function toggleCatalogueTag(tag) {
    const tags = state.filter.catalogues.tags;
    const index = tags.indexOf(tag);
    if (index >= 0) {
      tags.splice(index, 1);
    } else {
      tags.push(tag);
    }
    renderCatalogueFilters();
    renderCatalogues();
  }

  function isNewCatalogue(catalogue) {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    return Date.now() - catalogue.updatedAt <= thirtyDays;
  }

  function renderCatalogues() {
    const { catalogues } = state.data;
    const { search, tags } = state.filter.catalogues;
    const container = selectors.catalogueCards;
    container.innerHTML = '';

    const normalized = search.trim().toLowerCase();

    const filtered = catalogues.filter((catalogue) => {
      if (!catalogue.active) return false;
      const matchesSearch = normalized ? catalogue.title.toLowerCase().includes(normalized) : true;
      const matchesTags = tags.length ? tags.every((tag) => catalogue.tags.includes(tag)) : true;
      return matchesSearch && matchesTags;
    }).sort((a, b) => b.updatedAt - a.updatedAt);

    filtered.forEach((catalogue) => {
      const template = selectors.catalogueTemplate.content.cloneNode(true);
      template.querySelector('[data-type]').textContent = catalogue.mime === 'application/zip' ? 'ZIP' : 'PDF';
      const newBadge = template.querySelector('[data-new]');
      newBadge.hidden = !isNewCatalogue(catalogue);
      template.querySelector('[data-title]').textContent = catalogue.title;
      template.querySelector('[data-version]').textContent = catalogue.version ? `Version: ${catalogue.version}` : '';
      const tagsContainer = template.querySelector('[data-tags]');
      catalogue.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.textContent = tag;
        tagsContainer.appendChild(span);
      });
      template.querySelector('[data-download]').addEventListener('click', () => downloadCatalogue(catalogue));
      container.appendChild(template);
    });

    selectors.catalogueEmpty.style.display = filtered.length ? 'none' : 'block';
  }

  function downloadCatalogue(catalogue) {
    const byteCharacters = atob(catalogue.file);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i += 1) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: catalogue.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${catalogue.title.replace(/\s+/g, '-')}.${catalogue.mime === 'application/zip' ? 'zip' : 'pdf'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function renderPodcasts() {
    const { podcasts } = state.data;
    const { sort } = state.filter.podcasts;
    const container = selectors.podcastGrid;
    container.innerHTML = '';

    const sorted = [...podcasts].sort((a, b) => {
      return sort === 'newest' ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date);
    });

    sorted.forEach((podcast) => {
      const card = document.createElement('article');
      card.className = 'card';
      const iframe = document.createElement('iframe');
      iframe.src = toEmbedUrl(podcast.url);
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      const title = document.createElement('h3');
      title.textContent = podcast.title;
      const date = document.createElement('p');
      date.className = 'meta';
      date.textContent = new Date(podcast.date).toLocaleDateString();
      card.append(iframe, title, date);
      container.appendChild(card);
    });

    selectors.podcastEmpty.style.display = sorted.length ? 'none' : 'block';
  }

  function toEmbedUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes('youtu.be')) {
        return `https://www.youtube.com/embed/${parsed.pathname.replace('/', '')}`;
      }
      if (parsed.searchParams.get('v')) {
        return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`;
      }
      return url;
    } catch (error) {
      return url;
    }
  }

  function handleContactForm() {
    const form = selectors.contactForm;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      let valid = true;
      const phoneError = selectors.contactForm.querySelector('[data-error="phone"]');
      const cityError = selectors.contactForm.querySelector('[data-error="city"]');
      phoneError.textContent = '';
      cityError.textContent = '';

      if (!data.phone || !/^\d{10}$/.test(data.phone)) {
        phoneError.textContent = 'Please enter a valid 10-digit phone number';
        valid = false;
      }
      if (!data.city || data.city.trim().length < 2) {
        cityError.textContent = 'City is required';
        valid = false;
      }
      if (!valid) return;

      const message = `New Quote Request%0AName: ${data.name || 'Not provided'}%0APhone: ${data.phone}%0ACity: ${data.city}%0ARequirement: ${data.requirement}%0AMessage: ${data.message || '—'}`;
      window.open(`https://wa.me/${state.data.company.whatsapp.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
      selectors.contactSuccess.textContent = "Thank you! We'll contact you within 24 hours.";
      selectors.contactSuccess.classList.add('visible');
      form.reset();
      setTimeout(() => {
        selectors.contactSuccess.textContent = '';
      }, 5000);
    });
  }

  function logActivity(message) {
    state.data.activity.unshift({ id: uuid(), message, at: Date.now() });
    state.data.activity = state.data.activity.slice(0, 20);
    saveData(state.data);
    renderActivity();
  }

  function renderActivity() {
    const list = selectors.activityList;
    list.innerHTML = '';
    state.data.activity.forEach((item) => {
      const template = selectors.activityTemplate.content.cloneNode(true);
      template.querySelector('[data-message]').textContent = item.message;
      template.querySelector('[data-time]').textContent = new Date(item.at).toLocaleString();
      list.appendChild(template);
    });
  }

  function renderStats() {
    const activePartners = state.data.partners.filter((partner) => partner.active).length;
    const quarterPoints = state.data.partners.reduce((sum, partner) => sum + partner.points_current_quarter, 0);
    const pending = state.data.points.filter((entry) => entry.status === 'PENDING').length;
    const topPartner = [...state.data.partners].sort((a, b) => b.points_current_quarter - a.points_current_quarter)[0];

    selectors.stats.activePartners.textContent = activePartners;
    selectors.stats.quarterPoints.textContent = quarterPoints.toLocaleString();
    selectors.stats.pending.textContent = pending;
    selectors.stats.topPerformer.textContent = topPartner ? topPartner.name : '—';
  }

  function renderAdminTables() {
    renderPartnersTable();
    renderPointsTable();
    renderCatalogueTable();
    renderSnapshots();
  }

  function renderPartnersTable() {
    const tbody = selectors.partnersTableBody;
    tbody.innerHTML = '';
    [...state.data.partners].sort((a, b) => b.createdAt - a.createdAt).forEach((partner) => {
      const row = document.createElement('tr');
      const nameCell = document.createElement('td');
      nameCell.innerHTML = `<strong>${partner.name}</strong><br><small>${partner.firm || ''}</small>`;
      const typeCell = document.createElement('td');
      typeCell.textContent = partner.type;
      const cityCell = document.createElement('td');
      cityCell.textContent = `${partner.city}, ${partner.state}`;
      const statusCell = document.createElement('td');
      statusCell.textContent = partner.active ? 'Active' : 'Inactive';
      const actionCell = document.createElement('td');
      const editButton = document.createElement('button');
      editButton.textContent = 'Edit';
      editButton.addEventListener('click', () => openPartnerForm(partner.id));
      const toggleButton = document.createElement('button');
      toggleButton.textContent = partner.active ? 'Deactivate' : 'Activate';
      toggleButton.addEventListener('click', () => togglePartnerStatus(partner.id));
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Delete';
      deleteButton.classList.add('reject');
      deleteButton.addEventListener('click', () => confirmDeletion('partner', partner.id));
      actionCell.append(editButton, toggleButton, deleteButton);
      row.append(nameCell, typeCell, cityCell, statusCell, actionCell);
      if (!partner.active) {
        row.style.opacity = 0.6;
      }
      tbody.appendChild(row);
    });
  }

  function openPartnerForm(partnerId = null) {
    selectors.partnerForm.reset();
    selectors.partnerForm.querySelector('input[name="id"]').value = partnerId || '';
    selectors.partnerFormTitle.textContent = partnerId ? 'Edit Partner' : 'Add Partner';
    if (partnerId) {
      const partner = state.data.partners.find((item) => item.id === partnerId);
      if (!partner) return;
      const elements = selectors.partnerForm.elements;
      elements.name.value = partner.name;
      elements.firm.value = partner.firm;
      elements.type.value = partner.type;
      elements.city.value = partner.city;
      elements.state.value = partner.state;
      elements.phone.value = partner.phone;
      elements.email.value = partner.email;
      elements.website.value = partner.website;
      elements.portfolio.value = partner.portfolio.join(', ');
      elements.verified.checked = partner.verified;
      elements.featured.checked = partner.featured;
      elements.active.checked = partner.active;
    }
    selectors.partnerDialog.showModal();
  }

  selectors.partnerForm.addEventListener('close', async () => {
    if (selectors.partnerForm.returnValue !== 'default') return;
    const formData = new FormData(selectors.partnerForm);
    const id = formData.get('id');
    const partner = Object.fromEntries(formData.entries());
    const payload = {
      id: id || uuid(),
      name: partner.name.trim(),
      firm: partner.firm.trim(),
      type: partner.type,
      city: partner.city.trim(),
      state: partner.state.trim(),
      phone: partner.phone.trim(),
      email: partner.email.trim(),
      website: partner.website.trim(),
      portfolio: partner.portfolio ? partner.portfolio.split(',').map((item) => item.trim()).filter(Boolean) : [],
      verified: formData.get('verified') === 'on',
      featured: formData.get('featured') === 'on',
      active: formData.get('active') === 'on'
    };

    let logoData = null;
    const file = formData.get('logo');
    if (file && file.size) {
      logoData = await fileToDataUrl(file);
    }

    if (id) {
      const index = state.data.partners.findIndex((item) => item.id === id);
      if (index >= 0) {
        const existing = state.data.partners[index];
        state.data.partners[index] = {
          ...existing,
          ...payload,
          logo: logoData || existing.logo,
          updatedAt: Date.now()
        };
        logActivity(`Partner updated: ${payload.name}`);
      }
    } else {
      state.data.partners.push({
        ...payload,
        logo: logoData,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        points_current_quarter: 0,
        points_lifetime: 0
      });
      logActivity(`Partner added: ${payload.name}`);
    }
    saveData(state.data);
    renderAll();
  });

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function togglePartnerStatus(id) {
    const partner = state.data.partners.find((item) => item.id === id);
    if (!partner) return;
    partner.active = !partner.active;
    partner.updatedAt = Date.now();
    logActivity(`${partner.active ? 'Activated' : 'Deactivated'} partner: ${partner.name}`);
    saveData(state.data);
    renderAll();
  }

  function confirmDeletion(type, id) {
    selectors.confirmTitle.textContent = 'Delete Partner?';
    selectors.confirmMessage.textContent = 'Are you sure? This cannot be undone.';
    selectors.confirmReasonLabel.hidden = true;
    selectors.confirmDialog.dataset.type = type;
    selectors.confirmDialog.dataset.id = id;
    selectors.confirmDialog.showModal();
  }

  selectors.confirmDialog.addEventListener('close', () => {
    if (selectors.confirmDialog.returnValue !== 'confirm') return;
    const { type, id, action } = selectors.confirmDialog.dataset;
    if (type === 'partner') {
      deletePartner(id);
    } else if (type === 'points' && action === 'approve') {
      changePointsStatus(id, 'APPROVED');
    } else if (type === 'points' && action === 'reject') {
      const reason = selectors.confirmReason.value.trim();
      if (!reason) {
        alert('Rejection reason is required.');
        return;
      }
      changePointsStatus(id, 'REJECTED', reason);
    } else if (type === 'catalogue') {
      deleteCatalogue(id);
    } else if (type === 'reset') {
      const code = selectors.confirmReason.value.trim();
      if (code !== 'RESET') {
        alert('Type RESET to confirm.');
        return;
      }
      resetQuarterPoints();
    }
  });

  function deletePartner(id) {
    const partner = state.data.partners.find((item) => item.id === id);
    state.data.partners = state.data.partners.filter((item) => item.id !== id);
    state.data.points = state.data.points.filter((entry) => entry.partnerId !== id);
    logActivity(`Deleted partner: ${partner?.name || id}`);
    saveData(state.data);
    renderAll();
  }

  function renderPointsTable() {
    const tbody = selectors.pointsTableBody;
    tbody.innerHTML = '';
    state.data.points.filter((entry) => {
      return state.filter.points === 'ALL' ? true : entry.status === state.filter.points;
    }).sort((a, b) => new Date(b.date) - new Date(a.date)).forEach((entry) => {
      const row = document.createElement('tr');
      const partnerCell = document.createElement('td');
      partnerCell.innerHTML = `<strong>${entry.partnerName}</strong><br><small>${new Date(entry.date).toLocaleDateString()}</small>`;
      const invoiceCell = document.createElement('td');
      invoiceCell.textContent = entry.invoice;
      const amountCell = document.createElement('td');
      amountCell.textContent = entry.amount.toLocaleString();
      const pointsCell = document.createElement('td');
      pointsCell.textContent = entry.points.toLocaleString();
      const statusCell = document.createElement('td');
      statusCell.textContent = entry.status;
      const actionCell = document.createElement('td');
      if (entry.status === 'PENDING' && !state.data.leaderboard.locked) {
        const approve = document.createElement('button');
        approve.textContent = 'Approve';
        approve.classList.add('approve');
        approve.addEventListener('click', () => confirmApprove(entry.id));
        const reject = document.createElement('button');
        reject.textContent = 'Reject';
        reject.classList.add('reject');
        reject.addEventListener('click', () => confirmReject(entry.id));
        actionCell.append(approve, reject);
      } else {
        const view = document.createElement('button');
        view.textContent = 'View';
        view.addEventListener('click', () => viewPointsEntry(entry));
        actionCell.append(view);
      }
      row.append(partnerCell, invoiceCell, amountCell, pointsCell, statusCell, actionCell);
      tbody.appendChild(row);
    });
  }

  function confirmApprove(id) {
    selectors.confirmTitle.textContent = 'Approve Points Entry?';
    selectors.confirmMessage.textContent = 'This will add points to the partner balance.';
    selectors.confirmReasonLabel.hidden = true;
    selectors.confirmDialog.dataset.type = 'points';
    selectors.confirmDialog.dataset.id = id;
    selectors.confirmDialog.dataset.action = 'approve';
    selectors.confirmDialog.showModal();
  }

  function confirmReject(id) {
    selectors.confirmTitle.textContent = 'Reject Points Entry?';
    selectors.confirmMessage.textContent = 'Provide a reason for rejection.';
    selectors.confirmReasonLabel.hidden = false;
    selectors.confirmReason.value = '';
    selectors.confirmDialog.dataset.type = 'points';
    selectors.confirmDialog.dataset.id = id;
    selectors.confirmDialog.dataset.action = 'reject';
    selectors.confirmDialog.showModal();
  }

  function viewPointsEntry(entry) {
    const history = entry.history.map((item) => `${item.action} by ${item.by} on ${new Date(item.at).toLocaleString()}`).join('\n');
    alert(`Partner: ${entry.partnerName}\nInvoice: ${entry.invoice}\nAmount: ₹${entry.amount}\nPoints: ${entry.points}\nStatus: ${entry.status}\nNotes: ${entry.notes || '—'}\nHistory:\n${history}`);
  }

  selectors.pointsForm.addEventListener('close', () => {
    if (selectors.pointsForm.returnValue !== 'default') return;
    const formData = new FormData(selectors.pointsForm);
    const id = formData.get('id');
    const partnerId = formData.get('partner');
    const partner = state.data.partners.find((item) => item.id === partnerId);
    if (!partner) {
      alert('Partner not found.');
      return;
    }
    if (state.data.points.some((entry) => entry.invoice === formData.get('invoice') && entry.id !== id)) {
      alert('Invoice number already exists.');
      return;
    }
    const payload = {
      id: id || uuid(),
      partnerId,
      partnerName: partner.name,
      amount: Number(formData.get('amount')), 
      points: Number(formData.get('points')),
      invoice: formData.get('invoice').trim(),
      date: formData.get('date'),
      status: 'PENDING',
      notes: formData.get('notes'),
      history: [{ action: id ? 'UPDATED' : 'CREATED', at: Date.now(), by: state.admin.email || 'admin' }]
    };

    if (id) {
      const index = state.data.points.findIndex((entry) => entry.id === id);
      if (index >= 0) state.data.points[index] = { ...state.data.points[index], ...payload };
      logActivity(`Updated points entry ${payload.invoice}`);
    } else {
      state.data.points.push(payload);
      logActivity(`Created points entry ${payload.invoice}`);
    }

    saveData(state.data);
    renderAll();
  });

  function changePointsStatus(id, status, reason = '') {
    const entry = state.data.points.find((item) => item.id === id);
    if (!entry) return;
    entry.status = status;
    entry.history.push({ action: status, at: Date.now(), by: state.admin.email || 'admin', reason });
    if (status === 'APPROVED') {
      const partner = state.data.partners.find((item) => item.id === entry.partnerId);
      if (partner) {
        partner.points_current_quarter += entry.points;
        partner.points_lifetime += entry.points;
        partner.updatedAt = Date.now();
      }
      logActivity(`Approved ${entry.points} pts for ${entry.partnerName}`);
    } else if (status === 'REJECTED') {
      entry.rejectionReason = reason;
      logActivity(`Rejected entry ${entry.invoice} for ${entry.partnerName}`);
    }
    saveData(state.data);
    renderAll();
  }

  selectors.addPointsBtn.addEventListener('click', () => {
    if (state.data.leaderboard.locked) {
      alert('Quarter is locked. Unlock to add entries.');
      return;
    }
    selectors.pointsForm.reset();
    selectors.pointsForm.querySelector('input[name="id"]').value = '';
    const partnerSelect = selectors.pointsForm.elements.partner;
    partnerSelect.innerHTML = '';
    state.data.partners.filter((partner) => partner.active).forEach((partner) => {
      const option = document.createElement('option');
      option.value = partner.id;
      option.textContent = partner.name;
      partnerSelect.appendChild(option);
    });
    autoCalculatePoints();
    selectors.pointsDialog.showModal();
  });

  function autoCalculatePoints() {
    const amountInput = selectors.pointsForm.elements.amount;
    const pointsInput = selectors.pointsForm.elements.points;
    const conversion = state.data.leaderboard.conversionPer100 || 10;
    if (!amountInput || !pointsInput) return;
    const compute = () => {
      const amount = Number(amountInput.value);
      if (Number.isFinite(amount) && amount >= 0) {
        pointsInput.value = Math.round((amount / 100) * conversion);
      }
    };
    amountInput.oninput = compute;
    compute();
  }

  function renderCatalogueTable() {
    const tbody = selectors.catalogueTableBody;
    tbody.innerHTML = '';
    [...state.data.catalogues].sort((a, b) => b.updatedAt - a.updatedAt).forEach((catalogue) => {
      const row = document.createElement('tr');
      const titleCell = document.createElement('td');
      titleCell.textContent = catalogue.title;
      const tagsCell = document.createElement('td');
      tagsCell.textContent = catalogue.tags.join(', ');
      const statusCell = document.createElement('td');
      statusCell.textContent = catalogue.active ? 'Active' : 'Inactive';
      const updatedCell = document.createElement('td');
      updatedCell.textContent = new Date(catalogue.updatedAt).toLocaleDateString();
      const actionCell = document.createElement('td');
      const editButton = document.createElement('button');
      editButton.textContent = 'Edit';
      editButton.addEventListener('click', () => openCatalogueForm(catalogue.id));
      const toggleButton = document.createElement('button');
      toggleButton.textContent = catalogue.active ? 'Deactivate' : 'Activate';
      toggleButton.addEventListener('click', () => toggleCatalogue(catalogue.id));
      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Delete';
      deleteButton.classList.add('reject');
      deleteButton.addEventListener('click', () => confirmCatalogueDeletion(catalogue.id));
      actionCell.append(editButton, toggleButton, deleteButton);
      row.append(titleCell, tagsCell, statusCell, updatedCell, actionCell);
      if (!catalogue.active) row.style.opacity = 0.6;
      tbody.appendChild(row);
    });
  }

  function openCatalogueForm(id = null) {
    selectors.catalogueForm.reset();
    selectors.catalogueForm.querySelector('input[name="id"]').value = id || '';
    selectors.catalogueFormTitle.textContent = id ? 'Edit Catalogue' : 'Upload Catalogue';
    if (id) {
      const catalogue = state.data.catalogues.find((item) => item.id === id);
      if (!catalogue) return;
      selectors.catalogueForm.title.value = catalogue.title;
      selectors.catalogueForm.version.value = catalogue.version || '';
      selectors.catalogueForm.tags.value = catalogue.tags.join(', ');
      selectors.catalogueForm.active.checked = catalogue.active;
    }
    selectors.catalogueDialog.showModal();
  }

  selectors.catalogueForm.addEventListener('close', async () => {
    if (selectors.catalogueForm.returnValue !== 'default') return;
    const formData = new FormData(selectors.catalogueForm);
    const id = formData.get('id');
    const tags = formData.get('tags').split(',').map((tag) => tag.trim()).filter(Boolean);
    let fileData = null;
    const file = formData.get('file');
    if (file && file.size) {
      fileData = await fileToBase64(file);
    }
    const payload = {
      id: id || uuid(),
      title: formData.get('title').trim(),
      version: formData.get('version').trim(),
      tags,
      active: formData.get('active') === 'on',
      mime: file && file.type ? file.type : 'application/pdf',
      updatedAt: Date.now()
    };

    if (id) {
      const index = state.data.catalogues.findIndex((item) => item.id === id);
      if (index >= 0) {
        const existing = state.data.catalogues[index];
        state.data.catalogues[index] = { ...existing, ...payload, file: fileData || existing.file };
        logActivity(`Updated catalogue: ${payload.title}`);
      }
    } else {
      if (!fileData) {
        alert('Please select a file to upload.');
        return;
      }
      state.data.catalogues.push({ ...payload, file: fileData });
      logActivity(`Uploaded catalogue: ${payload.title}`);
    }
    saveData(state.data);
    renderAll();
  });

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function toggleCatalogue(id) {
    const catalogue = state.data.catalogues.find((item) => item.id === id);
    if (!catalogue) return;
    catalogue.active = !catalogue.active;
    catalogue.updatedAt = Date.now();
    logActivity(`${catalogue.active ? 'Activated' : 'Deactivated'} catalogue: ${catalogue.title}`);
    saveData(state.data);
    renderAll();
  }

  function confirmCatalogueDeletion(id) {
    selectors.confirmTitle.textContent = 'Delete Catalogue?';
    selectors.confirmMessage.textContent = 'This will remove the file permanently.';
    selectors.confirmReasonLabel.hidden = true;
    selectors.confirmDialog.dataset.type = 'catalogue';
    selectors.confirmDialog.dataset.id = id;
    selectors.confirmDialog.showModal();
  }

  function deleteCatalogue(id) {
    const catalogue = state.data.catalogues.find((item) => item.id === id);
    state.data.catalogues = state.data.catalogues.filter((item) => item.id !== id);
    logActivity(`Deleted catalogue: ${catalogue?.title || id}`);
    saveData(state.data);
    renderAll();
  }

  selectors.partnerForm.addEventListener('cancel', () => selectors.partnerForm.reset());
  selectors.pointsForm.addEventListener('cancel', () => selectors.pointsForm.reset());
  selectors.catalogueForm.addEventListener('cancel', () => selectors.catalogueForm.reset());

  selectors.addPartnerBtn.addEventListener('click', () => openPartnerForm());

  selectors.pointsFilter.addEventListener('change', () => {
    state.filter.points = selectors.pointsFilter.value;
    renderPointsTable();
  });

  selectors.partnerSearch.addEventListener('input', (event) => {
    state.filter.portfolio.search = event.target.value;
    renderPartners();
  });

  selectors.partnerSort.addEventListener('change', (event) => {
    state.filter.portfolio.sort = event.target.value;
    renderPartners();
  });

  partnerFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      partnerFilterButtons.forEach((btn) => btn.classList.remove('is-active'));
      button.classList.add('is-active');
      state.filter.portfolio.type = button.dataset.filter;
      renderPartners();
    });
  });

  leaderboardFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      leaderboardFilterButtons.forEach((btn) => btn.classList.remove('is-active'));
      button.classList.add('is-active');
      state.filter.leaderboard.type = button.dataset.filter;
      renderLeaderboard();
    });
  });

  selectors.catalogueSearch.addEventListener('input', (event) => {
    state.filter.catalogues.search = event.target.value;
    renderCatalogues();
  });

  selectors.podcastSort.addEventListener('change', (event) => {
    state.filter.podcasts.sort = event.target.value;
    renderPodcasts();
  });

  selectors.addCatalogueBtn.addEventListener('click', () => openCatalogueForm());

  function authenticate(email) {
    state.admin.authenticated = true;
    state.admin.email = email;
    saveSession({ email, at: Date.now() });
    selectors.adminStatus.textContent = `Logged in as ${email}`;
    selectors.logoutBtn.hidden = false;
    selectors.adminNav.forEach((btn) => {
      btn.disabled = false;
    });
    openAdminPanel('dashboard');
  }

  function openAdminPanel(id) {
    selectors.adminPanels.forEach((panel) => {
      panel.classList.toggle('is-hidden', panel.dataset.panel !== id);
    });
    selectors.adminNav.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.admin === id);
    });
  }

  selectors.adminNav.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      openAdminPanel(button.dataset.admin);
    });
  });

  selectors.logoutBtn.addEventListener('click', () => {
    state.admin.authenticated = false;
    state.admin.email = null;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    selectors.adminStatus.textContent = 'Please log in to manage the portal.';
    selectors.logoutBtn.hidden = true;
    selectors.adminNav.forEach((btn) => {
      btn.disabled = true;
      btn.classList.remove('is-active');
    });
    openAdminPanel('auth');
  });

  selectors.loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(selectors.loginForm);
    const email = data.get('email');
    const password = data.get('password');
    const error = selectors.loginForm.querySelector('[data-error="login"]');
    error.textContent = '';

    if (isLocked()) {
      error.textContent = 'Too many attempts. Try again later.';
      return;
    }

    if (btoa(password) === state.data.admin.password) {
      state.data.admin.loginAttempts = 0;
      state.data.admin.lockedUntil = null;
      state.data.admin.lastLogin = Date.now();
      saveData(state.data);
      authenticate(email);
      logActivity(`Admin logged in: ${email}`);
      selectors.loginForm.reset();
    } else {
      state.data.admin.loginAttempts += 1;
      if (state.data.admin.loginAttempts >= LOCK_THRESHOLD) {
        state.data.admin.lockedUntil = Date.now() + LOCK_DURATION_MINUTES * 60 * 1000;
        logActivity('Admin account locked for 15 minutes');
      }
      saveData(state.data);
      error.textContent = 'Incorrect password';
      updateLockHint();
    }
  });

  function isLocked() {
    const lockedUntil = state.data.admin.lockedUntil;
    if (!lockedUntil) return false;
    if (Date.now() > lockedUntil) {
      state.data.admin.lockedUntil = null;
      state.data.admin.loginAttempts = 0;
      saveData(state.data);
      return false;
    }
    return true;
  }

  function updateLockHint() {
    if (isLocked()) {
      const remaining = Math.ceil((state.data.admin.lockedUntil - Date.now()) / 60000);
      selectors.adminLockHint.textContent = `Locked. Try again in ${remaining} minutes.`;
    } else {
      const attemptsLeft = LOCK_THRESHOLD - state.data.admin.loginAttempts;
      selectors.adminLockHint.textContent = attemptsLeft < LOCK_THRESHOLD ? `${attemptsLeft} attempts remaining before lock.` : '';
    }
  }

  function hydrateAdminSession() {
    const session = loadSession();
    if (!session) return;
    if (Date.now() - session.at > 24 * 60 * 60 * 1000) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return;
    }
    authenticate(session.email);
  }

  selectors.schemeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(selectors.schemeForm);
    state.data.scheme = {
      title: data.get('title').trim(),
      reward: data.get('reward').trim(),
      active: data.get('active') === 'on'
    };
    saveData(state.data);
    renderSchemeBanner();
    logActivity('Updated scheme banner');
  });

  selectors.quarterForm.addEventListener('change', (event) => {
    if (event.target.name === 'quarter') {
      state.data.leaderboard.quarter = event.target.value;
      saveData(state.data);
      renderLeaderboard();
    }
  });

  selectors.toggleLockBtn.addEventListener('click', () => {
    state.data.leaderboard.locked = !state.data.leaderboard.locked;
    saveData(state.data);
    selectors.toggleLockBtn.textContent = state.data.leaderboard.locked ? 'Unlock Quarter' : 'Lock Quarter';
    renderLeaderboard();
    logActivity(`${state.data.leaderboard.locked ? 'Locked' : 'Unlocked'} quarter ${state.data.leaderboard.quarter}`);
  });

  selectors.snapshotBtn.addEventListener('click', () => {
    if (!state.data.leaderboard.locked) {
      alert('Lock the quarter before snapshotting winners.');
      return;
    }
    const snapshot = {
      id: uuid(),
      quarter: state.data.leaderboard.quarter,
      createdAt: Date.now(),
      top: [...state.data.partners]
        .filter((partner) => partner.active)
        .sort((a, b) => b.points_current_quarter - a.points_current_quarter)
        .slice(0, 10)
        .map((partner) => ({ name: partner.name, points: partner.points_current_quarter }))
    };
    state.data.snapshots.unshift(snapshot);
    saveData(state.data);
    renderSnapshots();
    logActivity(`Snapshot saved for ${snapshot.quarter}`);
  });

  selectors.resetPointsBtn.addEventListener('click', () => {
    selectors.confirmTitle.textContent = 'Reset Quarter Points?';
    selectors.confirmMessage.textContent = 'Type RESET to confirm. This will archive current standings and zero current quarter points.';
    selectors.confirmReasonLabel.hidden = false;
    selectors.confirmReason.value = '';
    selectors.confirmDialog.dataset.type = 'reset';
    selectors.confirmDialog.showModal();
  });

  function resetQuarterPoints() {
    const archive = {
      id: uuid(),
      quarter: state.data.leaderboard.quarter,
      createdAt: Date.now(),
      top: [...state.data.partners]
        .filter((partner) => partner.active)
        .sort((a, b) => b.points_current_quarter - a.points_current_quarter)
        .map((partner) => ({ name: partner.name, points: partner.points_current_quarter }))
    };
    state.data.snapshots.unshift(archive);
    state.data.partners.forEach((partner) => {
      partner.points_current_quarter = 0;
    });
    state.data.points.forEach((entry) => {
      if (entry.status === 'PENDING') entry.status = 'REJECTED';
    });
    state.data.leaderboard.locked = false;
    const [year, quarter] = state.data.leaderboard.quarter.split(' ');
    const quarterNumber = Number(quarter?.replace('Q', '')) || 1;
    const nextQuarterNumber = quarterNumber === 4 ? 1 : quarterNumber + 1;
    const nextYear = quarterNumber === 4 ? Number(year) + 1 : year;
    state.data.leaderboard.quarter = `${nextYear} Q${nextQuarterNumber}`;
    saveData(state.data);
    renderAll();
    logActivity('Reset quarter points');
  }

  function renderSnapshots() {
    const list = selectors.snapshotList;
    list.innerHTML = '';
    state.data.snapshots.forEach((snapshot) => {
      const item = document.createElement('li');
      const heading = document.createElement('strong');
      heading.textContent = `${snapshot.quarter} • ${new Date(snapshot.createdAt).toLocaleString()}`;
      const winners = document.createElement('p');
      winners.textContent = snapshot.top.slice(0, 3).map((entry, index) => `#${index + 1} ${entry.name} (${entry.points})`).join('  |  ');
      item.append(heading, winners);
      list.appendChild(item);
    });
  }

  selectors.settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(selectors.settingsForm);
    state.data.company = {
      ...state.data.company,
      name: data.get('company_name').trim(),
      tagline: data.get('tagline').trim(),
      phone: data.get('phone').trim(),
      whatsapp: data.get('whatsapp').trim(),
      email: data.get('email').trim(),
      address: data.get('address').trim(),
      mission: data.get('mission').trim()
    };
    state.data.leaderboard.conversionPer100 = Number(data.get('conversion')) || state.data.leaderboard.conversionPer100;
    saveData(state.data);
    bindCompanyInfo();
    logActivity('Updated company settings');
  });

  selectors.passwordForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(selectors.passwordForm);
    const current = data.get('current');
    const next = data.get('next');
    const message = selectors.passwordForm.querySelector('.success');
    if (btoa(current) !== state.data.admin.password) {
      message.textContent = 'Current password is incorrect';
      message.style.color = 'var(--danger)';
      return;
    }
    state.data.admin.password = btoa(next);
    saveData(state.data);
    message.textContent = 'Password updated successfully';
    message.style.color = 'var(--success)';
    selectors.passwordForm.reset();
    logActivity('Admin password updated');
  });

  selectors.toggleLockBtn.textContent = state.data.leaderboard.locked ? 'Unlock Quarter' : 'Lock Quarter';
  selectors.quarterForm.quarter.value = state.data.leaderboard.quarter;
  selectors.schemeForm.title.value = state.data.scheme.title || '';
  selectors.schemeForm.reward.value = state.data.scheme.reward || '';
  selectors.schemeForm.active.checked = state.data.scheme.active;
  selectors.settingsForm.company_name.value = state.data.company.name;
  selectors.settingsForm.tagline.value = state.data.company.tagline;
  selectors.settingsForm.phone.value = state.data.company.phone;
  selectors.settingsForm.whatsapp.value = state.data.company.whatsapp;
  selectors.settingsForm.email.value = state.data.company.email;
  selectors.settingsForm.address.value = state.data.company.address;
  selectors.settingsForm.mission.value = state.data.company.mission;
  selectors.settingsForm.conversion.value = state.data.leaderboard.conversionPer100;

  function renderAll() {
    bindCompanyInfo();
    renderPartners();
    renderLeaderboard();
    renderCatalogueFilters();
    renderCatalogues();
    renderPodcasts();
    renderStats();
    renderActivity();
    renderAdminTables();
    updateLockHint();
  }

  hydrateAdminSession();
  handleContactForm();
  renderAll();
})();

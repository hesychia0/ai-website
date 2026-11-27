/* ==========================================================================
   Verdant App Core — scripts/verdant-app.js
   Handles theme switching, mobile navigation, eco-activity state,
   interactive modals, challenges, scroll-reveal animations, and toasts.
   ========================================================================== */

(function (window, document) {
  'use strict';

  var STORAGE_ACTIVITIES = 'verdant_activities_v1';
  var STORAGE_CHALLENGES = 'verdant_challenges_v1';
  var STORAGE_THEME = 'verdant_theme_v1';
  var STORAGE_UNIT = 'verdant_unit_v1';

  var DEFAULT_ACTIVITIES = [
    {
      id: 'ACT-1048',
      title: 'Cycled 14 km coastal commute',
      category: 'Transport',
      co2Kg: 3.4,
      date: '2026-11-24',
      time: '08:25 AM',
      location: 'Tallinn Waterfront Trail',
      method: 'Replaced solo petrol car trip with commuter bike',
      status: 'Verified',
      points: 85,
      notes: 'Clear autumn morning along the bayfront cycle lane. Zero tailpipe emissions and 42 minutes of cardio.'
    },
    {
      id: 'ACT-1047',
      title: 'Nordic oat & lentil meal prep (5 lunches)',
      category: 'Food',
      co2Kg: 7.8,
      date: '2026-11-23',
      time: '06:10 PM',
      location: 'Home Kitchen',
      method: 'Swapped beef-based weekday lunches for local plant proteins',
      status: 'Verified',
      points: 140,
      notes: 'Used locally grown root vegetables, red lentils, and oat cream sourced from the weekend farmers market.'
    },
    {
      id: 'ACT-1046',
      title: 'Off-peak cold-water laundry cycle',
      category: 'Energy',
      co2Kg: 1.9,
      date: '2026-11-22',
      time: '10:40 PM',
      location: 'Home Utility',
      method: '30°C eco cycle + line drying during wind-energy surplus hours',
      status: 'Verified',
      points: 45,
      notes: 'Avoided tumble dryer entirely and timed the wash during overnight high-renewables grid pricing.'
    },
    {
      id: 'ACT-1045',
      title: 'Intercity electric train to Tartu',
      category: 'Transport',
      co2Kg: 14.2,
      date: '2026-11-20',
      time: '09:15 AM',
      location: 'Balti Jaam → Tartu',
      method: 'Chose regional electric rail instead of highway driving',
      status: 'Verified',
      points: 210,
      notes: 'Round-trip electric rail commute saved over 14 kg of CO₂ while allowing focused study time onboard.'
    },
    {
      id: 'ACT-1044',
      title: 'Zero-waste bulk refill grocery run',
      category: 'Waste',
      co2Kg: 2.6,
      date: '2026-11-18',
      time: '05:30 PM',
      location: 'Kalamaja Refill Market',
      method: 'Brought glass jars & cotton totes for grains, coffee, and soap',
      status: 'Verified',
      points: 65,
      notes: 'Eliminated 11 single-use plastic wrappers and packaging pouches in a single weekly shop.'
    },
    {
      id: 'ACT-1043',
      title: 'Smart thermostat lowered by 1.5°C',
      category: 'Energy',
      co2Kg: 4.5,
      date: '2026-11-16',
      time: '07:00 PM',
      location: 'Home Living Area',
      method: 'Scheduled night setback & insulated window seals',
      status: 'Verified',
      points: 95,
      notes: 'Reduced weekly heating load by 11% without losing evening comfort.'
    },
    {
      id: 'ACT-1042',
      title: 'Repaired vintage desk lamp & toaster',
      category: 'Waste',
      co2Kg: 6.1,
      date: '2026-11-14',
      time: '02:20 PM',
      location: 'Community Repair Café',
      method: 'Replaced frayed power cord & thermostat switch instead of discarding',
      status: 'Verified',
      points: 120,
      notes: 'Extended appliance lifespan by several years and avoided manufacturing emissions of two new electronics.'
    },
    {
      id: 'ACT-1041',
      title: 'Seasonal farmers market produce box',
      category: 'Food',
      co2Kg: 3.1,
      date: '2026-11-12',
      time: '11:05 AM',
      location: 'Central Market',
      method: 'Zero air-freighted produce; 100% regional harvest',
      status: 'Verified',
      points: 70,
      notes: 'Apples, squash, kale, and sourdough loaf from farms within 60 km.'
    }
  ];

  var DEFAULT_CHALLENGES = [
    {
      id: 'chl-bike',
      title: 'Bike-to-Campus Sprint',
      category: 'Transport',
      difficulty: 'Moderate',
      description: 'Swap car or rideshare trips for cycling or brisk walking on 12 weekday commutes this month.',
      current: 9,
      target: 12,
      unit: 'trips',
      co2Bonus: 26.4,
      joined: true,
      icon: 'bi-bicycle'
    },
    {
      id: 'chl-plant',
      title: 'Plant-Forward Weekdays',
      category: 'Food',
      difficulty: 'Starter',
      description: 'Enjoy vibrant meat-free lunches Monday through Friday using local seasonal ingredients.',
      current: 11,
      target: 15,
      unit: 'meals',
      co2Bonus: 21.0,
      joined: true,
      icon: 'bi-flower1'
    },
    {
      id: 'chl-plastic',
      title: 'Plastic-Free Groceries',
      category: 'Waste',
      difficulty: 'Starter',
      description: 'Complete 8 grocery visits with reusable produce bags, glass containers, and zero disposable packaging.',
      current: 5,
      target: 8,
      unit: 'trips',
      co2Bonus: 11.5,
      joined: true,
      icon: 'bi-bag-check'
    },
    {
      id: 'chl-coldwash',
      title: 'Cold-Water & Air-Dry Club',
      category: 'Energy',
      difficulty: 'Starter',
      description: 'Run 10 consecutive laundry loads at 30°C or cold and air-dry instead of using a heated dryer.',
      current: 7,
      target: 10,
      unit: 'loads',
      co2Bonus: 18.2,
      joined: true,
      icon: 'bi-wind'
    },
    {
      id: 'chl-vampire',
      title: 'Zero Standby Power Week',
      category: 'Energy',
      difficulty: 'Ambitious',
      description: 'Power down desktop monitors, chargers, and media strips overnight for 7 consecutive nights.',
      current: 2,
      target: 7,
      unit: 'nights',
      co2Bonus: 9.4,
      joined: false,
      icon: 'bi-lightning-charge'
    },
    {
      id: 'chl-repair',
      title: 'Repair Before Replace',
      category: 'Waste',
      difficulty: 'Ambitious',
      description: 'Mend, upcycle, or refurbish 4 household or wardrobe items instead of buying replacements.',
      current: 1,
      target: 4,
      unit: 'items',
      co2Bonus: 24.0,
      joined: false,
      icon: 'bi-tools'
    }
  ];

  /* Safe localStorage helpers (works offline on file:// as well as http://) */
  function safeGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Ignore storage quota / file:// restrictions */
    }
  }

  function getActivities() {
    var list = safeGet(STORAGE_ACTIVITIES, null);
    if (!Array.isArray(list) || !list.length) {
      return DEFAULT_ACTIVITIES.slice();
    }
    return list;
  }

  function saveActivities(list) {
    safeSet(STORAGE_ACTIVITIES, list);
  }

  function getChallenges() {
    var list = safeGet(STORAGE_CHALLENGES, null);
    if (!Array.isArray(list) || !list.length) {
      return DEFAULT_CHALLENGES.slice();
    }
    return list;
  }

  function saveChallenges(list) {
    safeSet(STORAGE_CHALLENGES, list);
  }

  function getUnit() {
    try {
      return window.localStorage.getItem(STORAGE_UNIT) || 'kg';
    } catch (e) {
      return 'kg';
    }
  }

  function setUnit(unit) {
    try {
      window.localStorage.setItem(STORAGE_UNIT, unit);
    } catch (e) {}
  }

  function formatWeight(kgVal) {
    var unit = getUnit();
    var num = Number(kgVal) || 0;
    if (unit === 'lbs') {
      return (num * 2.20462).toFixed(1) + ' lbs';
    }
    return num.toFixed(1) + ' kg';
  }

  function categoryMeta(category) {
    switch (category) {
      case 'Transport':
        return { icon: 'bi-bicycle', pillClass: 'v-pill-emerald', color: '#1f7a58' };
      case 'Food':
        return { icon: 'bi-flower1', pillClass: 'v-pill-accent', color: '#d96b4f' };
      case 'Energy':
        return { icon: 'bi-lightning-charge', pillClass: 'v-pill-amber', color: '#d99429' };
      case 'Waste':
        return { icon: 'bi-recycle', pillClass: 'v-pill-teal', color: '#1c858b' };
      default:
        return { icon: 'bi-tree', pillClass: 'v-pill-emerald', color: '#1f7a58' };
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Toast Notification */
  function showToast(message, icon) {
    var stack = document.getElementById('vToastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'vToastStack';
      stack.className = 'v-toast-stack';
      document.body.appendChild(stack);
    }
    var toast = document.createElement('div');
    toast.className = 'v-toast';
    toast.innerHTML =
      '<i class="bi ' + (icon || 'bi-check-circle-fill') + '" style="color:#52b788;font-size:1.05rem;"></i>' +
      '<span>' + escapeHtml(message) + '</span>';
    stack.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 280);
    }, 3200);
  }

  /* Theme Switcher */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(STORAGE_THEME, theme);
    } catch (e) {}

    var icons = document.querySelectorAll('[data-theme-icon]');
    icons.forEach(function (ic) {
      ic.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    });

    var labels = document.querySelectorAll('[data-theme-label]');
    labels.forEach(function (el) {
      el.textContent = theme === 'dark' ? 'Dark Forest' : 'Botanical Light';
    });

    var themeSwitch = document.getElementById('prefDarkToggle');
    if (themeSwitch) {
      themeSwitch.checked = theme === 'dark';
    }

    window.dispatchEvent(new CustomEvent('verdant:themechange', { detail: { theme: theme } }));
  }

  function initTheme() {
    var saved = 'light';
    try {
      saved = window.localStorage.getItem(STORAGE_THEME) || 'light';
    } catch (e) {}
    applyTheme(saved);

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        showToast('Switched to ' + (next === 'dark' ? 'Dark Forest' : 'Botanical Light') + ' theme', next === 'dark' ? 'bi-moon-stars-fill' : 'bi-sun-fill');
      });
    });
  }

  /* Mobile Sidebar Drawer */
  function initSidebar() {
    var sidebar = document.getElementById('vSidebar');
    var backdrop = document.getElementById('vSidebarBackdrop');
    var toggle = document.getElementById('vMenuToggle');

    if (!sidebar || !toggle) return;

    function closeMenu() {
      sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
    }

    function openMenu() {
      sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
    }

    toggle.addEventListener('click', function () {
      if (sidebar.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (backdrop) {
      backdrop.addEventListener('click', closeMenu);
    }

    sidebar.querySelectorAll('.v-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 992) closeMenu();
      });
    });
  }

  /* Scroll Reveal & Back to Top */
  function initScrollEnhancements() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    /* Animated KPI counters */
    document.querySelectorAll('[data-counter]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-counter'));
      if (isNaN(target)) return;
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 900;
      var start = performance.now();

      function tick(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var val = (target * eased).toFixed(decimals);
        el.textContent = val + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      }
      requestAnimationFrame(tick);
    });

    /* Back to Top button */
    var topBtn = document.getElementById('backToTop');
    if (topBtn) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 240) {
          topBtn.classList.add('show');
        } else {
          topBtn.classList.remove('show');
        }
      }, { passive: true });

      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* Notifications Mark Read */
  function initNotifications() {
    var btn = document.getElementById('markNotifsRead');
    var dot = document.getElementById('vNotifDot');
    if (btn && dot) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        dot.style.display = 'none';
        showToast('All notifications marked as read', 'bi-bell-slash');
      });
    }
  }

  /* Global Search */
  function initGlobalSearch() {
    var form = document.getElementById('vGlobalSearchForm');
    var input = document.getElementById('vGlobalSearchInput');
    if (!form || !input) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;

      /* If on activities page, filter directly */
      var actSearch = document.getElementById('activitySearchInput');
      if (actSearch) {
        actSearch.value = q;
        actSearch.dispatchEvent(new Event('input'));
        actSearch.focus();
        return;
      }

      /* Otherwise navigate to activities page with query */
      window.location.href = 'activities.html?q=' + encodeURIComponent(q);
    });
  }

  /* Render Dashboard Overview Dynamic Widgets */
  function renderOverview() {
    var feedEl = document.getElementById('overviewRecentFeed');
    var activities = getActivities();
    var totalCo2 = activities.reduce(function (sum, a) { return sum + (Number(a.co2Kg) || 0); }, 0);
    var totalPoints = activities.reduce(function (sum, a) { return sum + (Number(a.points) || 0); }, 0);

    var heroTotal = document.getElementById('heroTotalCo2');
    if (heroTotal) {
      heroTotal.textContent = formatWeight(totalCo2 + 142.4);
    }

    var kpiMonthly = document.getElementById('kpiMonthlySaved');
    if (kpiMonthly) {
      kpiMonthly.textContent = formatWeight(totalCo2);
    }

    var kpiCount = document.getElementById('kpiActionCount');
    if (kpiCount) {
      kpiCount.textContent = String(activities.length);
    }

    var kpiTrees = document.getElementById('kpiTreeEq');
    if (kpiTrees) {
      kpiTrees.textContent = ((totalCo2 + 142.4) / 21.0).toFixed(1);
    }

    var kpiPts = document.getElementById('kpiEcoPoints');
    if (kpiPts) {
      kpiPts.textContent = String(totalPoints + 1250);
    }

    if (feedEl) {
      feedEl.innerHTML = activities.slice(0, 5).map(function (item) {
        var meta = categoryMeta(item.category);
        return (
          '<a class="v-feed-item" href="activity-detail.html?id=' + encodeURIComponent(item.id) + '">' +
            '<div class="v-feed-icon ' + meta.pillClass + '"><i class="bi ' + meta.icon + '"></i></div>' +
            '<div class="flex-grow-1 min-w-0">' +
              '<div class="fw-semibold text-truncate" style="color:var(--v-text);font-size:0.9rem;">' + escapeHtml(item.title) + '</div>' +
              '<small class="text-soft-v">' + escapeHtml(item.category) + ' · ' + escapeHtml(item.date) + '</small>' +
            '</div>' +
            '<div class="text-end flex-shrink-0">' +
              '<div class="font-mono-num fw-semibold" style="color:var(--v-primary);font-size:0.88rem;">-' + escapeHtml(formatWeight(item.co2Kg)) + '</div>' +
              '<small class="text-soft-v">+' + item.points + ' pts</small>' +
            '</div>' +
          '</a>'
        );
      }).join('');
    }
  }

  /* Render Activities Page Table + Filters */
  function initActivitiesPage() {
    var tbody = document.getElementById('activitiesTableBody');
    if (!tbody) return;

    var searchInput = document.getElementById('activitySearchInput');
    var filterBtns = document.querySelectorAll('[data-category-filter]');
    var activeCategory = 'All';

    var params = new URLSearchParams(window.location.search);
    if (params.get('q') && searchInput) {
      searchInput.value = params.get('q');
    }

    function renderTable() {
      var list = getActivities();
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';

      var filtered = list.filter(function (a) {
        var catMatch = activeCategory === 'All' || a.category === activeCategory;
        var qMatch = !q ||
          a.title.toLowerCase().indexOf(q) !== -1 ||
          a.category.toLowerCase().indexOf(q) !== -1 ||
          a.location.toLowerCase().indexOf(q) !== -1 ||
          a.id.toLowerCase().indexOf(q) !== -1;
        return catMatch && qMatch;
      });

      var totalEl = document.getElementById('actSummaryCo2');
      var countEl = document.getElementById('actSummaryCount');
      var avgEl = document.getElementById('actSummaryAvg');
      var sumCo2 = filtered.reduce(function (s, a) { return s + Number(a.co2Kg || 0); }, 0);
      if (totalEl) totalEl.textContent = formatWeight(sumCo2);
      if (countEl) countEl.textContent = String(filtered.length);
      if (avgEl) avgEl.textContent = formatWeight(filtered.length ? sumCo2 / filtered.length : 0);

      if (!filtered.length) {
        tbody.innerHTML =
          '<tr><td colspan="6" class="text-center py-5 text-muted-v">' +
            '<i class="bi bi-search fs-3 d-block mb-2"></i>No eco-activities match your current filter.' +
          '</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(function (a) {
        var meta = categoryMeta(a.category);
        return (
          '<tr>' +
            '<td class="font-mono-num text-soft-v">' + escapeHtml(a.id) + '</td>' +
            '<td>' +
              '<a href="activity-detail.html?id=' + encodeURIComponent(a.id) + '" class="fw-semibold d-block" style="color:var(--v-text);">' + escapeHtml(a.title) + '</a>' +
              '<small class="text-soft-v"><i class="bi bi-geo-alt me-1"></i>' + escapeHtml(a.location) + '</small>' +
            '</td>' +
            '<td><span class="v-pill ' + meta.pillClass + '"><i class="bi ' + meta.icon + '"></i>' + escapeHtml(a.category) + '</span></td>' +
            '<td class="text-muted-v">' + escapeHtml(a.date) + '</td>' +
            '<td class="font-mono-num fw-semibold" style="color:var(--v-primary);">-' + escapeHtml(formatWeight(a.co2Kg)) + '</td>' +
            '<td class="text-end">' +
              '<a href="activity-detail.html?id=' + encodeURIComponent(a.id) + '" class="btn-verdant-outline py-1 px-3" style="font-size:0.78rem;">Inspect <i class="bi bi-arrow-right"></i></a>' +
            '</td>' +
          '</tr>'
        );
      }).join('');
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-category-filter') || 'All';
        renderTable();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', renderTable);
    }

    window.addEventListener('verdant:activitieschanged', renderTable);
    renderTable();
  }

  /* Render Activity Detail Page (?id=...) */
  function initDetailPage() {
    var root = document.getElementById('activityDetailRoot');
    if (!root) return;

    var params = new URLSearchParams(window.location.search);
    var requestedId = params.get('id');
    var list = getActivities();
    var item = list.find(function (a) { return a.id === requestedId; }) || list[0];
    var meta = categoryMeta(item.category);

    document.getElementById('detailId').textContent = item.id;
    document.getElementById('detailTitle').textContent = item.title;
    document.getElementById('detailCategoryPill').className = 'v-pill ' + meta.pillClass;
    document.getElementById('detailCategoryPill').innerHTML = '<i class="bi ' + meta.icon + '"></i>' + escapeHtml(item.category);
    document.getElementById('detailCo2').textContent = '-' + formatWeight(item.co2Kg);
    document.getElementById('detailPoints').textContent = '+' + item.points + ' Eco Pts';
    document.getElementById('detailDate').textContent = item.date + ' · ' + item.time;
    document.getElementById('detailLocation').textContent = item.location;
    document.getElementById('detailMethod').textContent = item.method;
    document.getElementById('detailStatus').textContent = item.status;
    document.getElementById('detailNotes').textContent = item.notes;

    /* Real-world equivalents */
    var kmAvoided = (item.co2Kg / 0.21).toFixed(1);
    var charges = Math.round(item.co2Kg * 121);
    var ledHours = Math.round(item.co2Kg * 210);
    document.getElementById('eqCarKm').textContent = kmAvoided + ' km';
    document.getElementById('eqPhoneCharges').textContent = charges.toLocaleString();
    document.getElementById('eqLedHours').textContent = ledHours.toLocaleString() + ' hrs';

    /* Populate quick switcher of other activities */
    var siblingList = document.getElementById('detailSiblingList');
    if (siblingList) {
      siblingList.innerHTML = list.slice(0, 5).map(function (a) {
        var activeStyle = a.id === item.id ? 'background:var(--v-primary-light);' : '';
        var am = categoryMeta(a.category);
        return (
          '<a class="v-feed-item" style="' + activeStyle + '" href="activity-detail.html?id=' + encodeURIComponent(a.id) + '">' +
            '<div class="v-feed-icon ' + am.pillClass + '"><i class="bi ' + am.icon + '"></i></div>' +
            '<div class="flex-grow-1 min-w-0">' +
              '<div class="fw-semibold text-truncate" style="color:var(--v-text);font-size:0.86rem;">' + escapeHtml(a.title) + '</div>' +
              '<small class="text-soft-v d-block text-truncate">' + escapeHtml(a.id) + ' · ' + escapeHtml(a.date) + '</small>' +
            '</div>' +
            '<span class="font-mono-num fw-semibold flex-shrink-0 text-nowrap" style="color:var(--v-primary);font-size:0.82rem;">-' + escapeHtml(formatWeight(a.co2Kg)) + '</span>' +
          '</a>'
        );
      }).join('');
    }

    var copyBtn = document.getElementById('copyDetailLinkBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(function () {});
        }
        showToast('Activity report link copied!', 'bi-link-45deg');
      });
    }

    var printBtn = document.getElementById('printDetailBtn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    window.VerdantCurrentDetail = item;
  }

  /* Render Challenges Page */
  function initChallengesPage() {
    var grid = document.getElementById('challengesGrid');
    if (!grid) return;

    var activeFilter = 'All';
    var filterBtns = document.querySelectorAll('[data-challenge-filter]');

    function render() {
      var list = getChallenges();
      var joinedCount = list.filter(function (c) { return c.joined; }).length;
      var completedCount = list.filter(function (c) { return c.current >= c.target; }).length;
      var potentialCo2 = list.filter(function (c) { return c.joined; }).reduce(function (s, c) { return s + c.co2Bonus; }, 0);

      var elJoined = document.getElementById('chalJoinedCount');
      var elDone = document.getElementById('chalCompletedCount');
      var elBonus = document.getElementById('chalPotentialCo2');
      if (elJoined) elJoined.textContent = String(joinedCount);
      if (elDone) elDone.textContent = String(completedCount);
      if (elBonus) elBonus.textContent = formatWeight(potentialCo2);

      var filtered = list.filter(function (c) {
        if (activeFilter === 'All') return true;
        if (activeFilter === 'Active') return c.joined;
        return c.category === activeFilter;
      });

      var circumference = 2 * Math.PI * 28; /* r=28 => ~175.93 */

      grid.innerHTML = filtered.map(function (c) {
        var pct = Math.min(100, Math.round((c.current / c.target) * 100));
        var offset = circumference - (pct / 100) * circumference;
        var meta = categoryMeta(c.category);
        var isDone = c.current >= c.target;

        return (
          '<div class="col-md-6 col-xl-4">' +
            '<div class="v-card v-card-interactive h-100 d-flex flex-column justify-content-between">' +
              '<div>' +
                '<div class="d-flex align-items-start justify-content-between gap-3 mb-3">' +
                  '<div>' +
                    '<span class="v-pill ' + meta.pillClass + ' mb-2"><i class="bi ' + c.icon + '"></i>' + escapeHtml(c.category) + '</span>' +
                    '<h5 class="mb-1" style="font-size:1.05rem;">' + escapeHtml(c.title) + '</h5>' +
                    '<small class="text-soft-v">' + escapeHtml(c.difficulty) + ' · +' + escapeHtml(formatWeight(c.co2Bonus)) + ' goal</small>' +
                  '</div>' +
                  '<div class="v-ring-wrap">' +
                    '<svg viewBox="0 0 68 68">' +
                      '<circle class="v-ring-bg" cx="34" cy="34" r="28"></circle>' +
                      '<circle class="v-ring-fg" cx="34" cy="34" r="28" stroke-dasharray="' + circumference.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" style="stroke:' + (isDone ? '#d96b4f' : meta.color) + ';"></circle>' +
                    '</svg>' +
                    '<div class="v-ring-label">' + pct + '%</div>' +
                  '</div>' +
                '</div>' +
                '<p class="mb-3" style="font-size:0.88rem;">' + escapeHtml(c.description) + '</p>' +
              '</div>' +
              '<div class="pt-3 border-top d-flex align-items-center justify-content-between gap-2" style="border-color:var(--v-border)!important;">' +
                '<span class="font-mono-num text-muted-v" style="font-size:0.82rem;">' + c.current + ' / ' + c.target + ' ' + escapeHtml(c.unit) + '</span>' +
                (c.joined
                  ? (isDone
                      ? '<span class="v-pill v-pill-accent"><i class="bi bi-trophy-fill"></i>Completed</span>'
                      : '<button type="button" class="btn-verdant py-1 px-3" data-chal-step="' + c.id + '" style="font-size:0.8rem;"><i class="bi bi-plus-lg"></i>Log +1</button>')
                  : '<button type="button" class="btn-verdant-outline py-1 px-3" data-chal-join="' + c.id + '" style="font-size:0.8rem;">Join Challenge</button>') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      grid.querySelectorAll('[data-chal-join]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-chal-join');
          var updated = getChallenges().map(function (c) {
            if (c.id === id) c.joined = true;
            return c;
          });
          saveChallenges(updated);
          render();
          showToast('Joined challenge! Time to log your first milestone.', 'bi-flag-fill');
        });
      });

      grid.querySelectorAll('[data-chal-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-chal-step');
          var finishedTitle = '';
          var updated = getChallenges().map(function (c) {
            if (c.id === id && c.current < c.target) {
              c.current += 1;
              if (c.current >= c.target) finishedTitle = c.title;
            }
            return c;
          });
          saveChallenges(updated);
          render();
          if (finishedTitle) {
            showToast('Challenge completed: ' + finishedTitle + '!', 'bi-trophy-fill');
          } else {
            showToast('Progress updated (+1 logged)!', 'bi-check-circle-fill');
          }
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-challenge-filter') || 'All';
        render();
      });
    });

    render();
  }

  /* Log New Eco Action Modal (shared across pages) */
  function initLogModal() {
    var form = document.getElementById('logActivityForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = document.getElementById('logTitle').value.trim();
      var category = document.getElementById('logCategory').value;
      var co2Kg = parseFloat(document.getElementById('logCo2').value);
      var location = document.getElementById('logLocation').value.trim() || 'Local Area';
      var notes = document.getElementById('logNotes').value.trim() || 'Logged directly through Verdant Eco Hub.';

      if (!title || isNaN(co2Kg) || co2Kg <= 0) {
        showToast('Please enter a valid title and CO₂ savings amount.', 'bi-exclamation-triangle-fill');
        return;
      }

      var list = getActivities();
      var nextNum = 1049 + list.length;
      var today = new Date().toISOString().slice(0, 10);
      var newEntry = {
        id: 'ACT-' + nextNum,
        title: title,
        category: category,
        co2Kg: Number(co2Kg.toFixed(1)),
        date: today,
        time: 'Just now',
        location: location,
        method: 'Personal low-carbon lifestyle swap (' + category + ')',
        status: 'Verified',
        points: Math.max(25, Math.round(co2Kg * 20)),
        notes: notes
      };

      list.unshift(newEntry);
      saveActivities(list);
      form.reset();

      var modalEl = document.getElementById('logActivityModal');
      if (modalEl && window.bootstrap) {
        var modalInst = window.bootstrap.Modal.getInstance(modalEl);
        if (modalInst) modalInst.hide();
      }

      renderOverview();
      window.dispatchEvent(new CustomEvent('verdant:activitieschanged'));
      showToast('Logged "' + title + '" (-' + formatWeight(newEntry.co2Kg) + ' CO₂)!', 'bi-tree-fill');
    });
  }

  /* Profile Preferences (Theme & Units moved cleanly from removed setting.html) */
  function initProfilePrefs() {
    var darkToggle = document.getElementById('prefDarkToggle');
    if (darkToggle) {
      darkToggle.checked = document.documentElement.getAttribute('data-theme') === 'dark';
      darkToggle.addEventListener('change', function () {
        applyTheme(darkToggle.checked ? 'dark' : 'light');
        showToast('Appearance preference saved.', 'bi-palette-fill');
      });
    }

    var unitBtns = document.querySelectorAll('[data-unit-choice]');
    if (unitBtns.length) {
      var curUnit = getUnit();
      unitBtns.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-unit-choice') === curUnit);
        b.addEventListener('click', function () {
          var chosen = b.getAttribute('data-unit-choice');
          setUnit(chosen);
          unitBtns.forEach(function (x) {
            x.classList.toggle('active', x.getAttribute('data-unit-choice') === chosen);
          });
          showToast('Carbon display unit updated to ' + chosen.toUpperCase(), 'bi-sliders');
        });
      });
    }

    var resetBtn = document.getElementById('resetDemoDataBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        try {
          window.localStorage.removeItem(STORAGE_ACTIVITIES);
          window.localStorage.removeItem(STORAGE_CHALLENGES);
        } catch (e) {}
        showToast('Demo sustainability data restored to defaults.', 'bi-arrow-counterclockwise');
      });
    }
  }

  /* Expose shared API for charts.js & calculator.js */
  window.VerdantApp = {
    getActivities: getActivities,
    getChallenges: getChallenges,
    formatWeight: formatWeight,
    getUnit: getUnit,
    showToast: showToast
  };

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initSidebar();
    initNotifications();
    initGlobalSearch();
    initLogModal();
    renderOverview();
    initActivitiesPage();
    initDetailPage();
    initChallengesPage();
    initProfilePrefs();
    initScrollEnhancements();
  });
})(window, document);

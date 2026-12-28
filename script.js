(function () {
  'use strict';

  var heroLogo = document.getElementById('heroLogo');
  var heroLogoFallback = document.getElementById('heroLogoFallback');

  function showLogoFallback() {
    if (heroLogo) {
      heroLogo.hidden = true;
    }
    if (heroLogoFallback) {
      heroLogoFallback.hidden = false;
    }
  }

  if (heroLogo) {
    heroLogo.addEventListener('error', showLogoFallback);
    if (heroLogo.complete && heroLogo.naturalWidth === 0) {
      showLogoFallback();
    }
  }

  var modal = document.getElementById('infoModal');
  var modalClose = document.getElementById('modalClose');
  var modalTitle = document.getElementById('modalTitle');
  var modalTabs = Array.prototype.slice.call(document.querySelectorAll('[data-modal-tab]'));
  var modalPanels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  var modalTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-modal]'));
  var brandTopLink = document.querySelector('[data-action="top"]');

  var lastFocusedElement = null;

  var PANEL_META = {
    'boutique': {
      title: 'Boutique & Orari',
      colId: 'col-collezioni'
    },
    'dove-siamo': {
      title: 'Dove Siamo',
      colId: 'col-dove-siamo'
    },
    'contatti': {
      title: 'Contatti & Dati Societari',
      colId: 'col-contatti'
    }
  };

  function highlightFooterColumn(colId) {
    if (!colId) return;
    var col = document.getElementById(colId);
    if (!col) return;
    col.classList.remove('is-highlighted');
    void col.offsetWidth;
    col.classList.add('is-highlighted');
  }

  function setActivePanel(panelKey) {
    var key = PANEL_META[panelKey] ? panelKey : 'boutique';
    if (modalTitle) {
      modalTitle.textContent = PANEL_META[key].title;
    }
    modalTabs.forEach(function (tab) {
      var isSelected = tab.getAttribute('data-modal-tab') === key;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });
    modalPanels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-panel') !== key;
    });
    if (key === 'boutique') {
      updateBoutiqueStatus();
    }
  }

  function openModal(panelKey, triggerEl) {
    if (!modal) return;
    lastFocusedElement = triggerEl || document.activeElement;
    setActivePanel(panelKey);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    var meta = PANEL_META[panelKey];
    if (meta) {
      highlightFooterColumn(meta.colId);
    }

    if (modalClose) {
      modalClose.focus();
    }
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  modalTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      var targetPanel = trigger.getAttribute('data-modal');
      openModal(targetPanel, trigger);
    });
  });

  modalTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setActivePanel(tab.getAttribute('data-modal-tab'));
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (brandTopLink) {
    brandTopLink.addEventListener('click', function (event) {
      event.preventDefault();
      closeModal();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Real-time opening hours status in Europe/Rome timezone
  function getRomeDateParts() {
    var now = new Date();
    try {
      var formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Rome',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      var parts = formatter.formatToParts(now);
      var map = {};
      parts.forEach(function (part) {
        map[part.type] = part.value;
      });
      var dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var day = dayMap[map.weekday];
      var hour = parseInt(map.hour, 10);
      var minute = parseInt(map.minute, 10);
      if (!isNaN(day) && !isNaN(hour) && !isNaN(minute)) {
        return {
          day: day,
          minutes: hour * 60 + minute,
          label: String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0')
        };
      }
    } catch (e) {
      // Fallback to local clock if Intl timeZone is unavailable
    }
    var h = now.getHours();
    var m = now.getMinutes();
    return {
      day: now.getDay(),
      minutes: h * 60 + m,
      label: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')
    };
  }

  function updateBoutiqueStatus() {
    var badge = document.getElementById('boutiqueStatusBadge');
    var timeEl = document.getElementById('boutiqueRomeTime');
    var hoursItems = Array.prototype.slice.call(document.querySelectorAll('#hoursList li'));
    var rome = getRomeDateParts();

    // Mon-Sat: 10:30 (630) - 19:30 (1170); Sun: 11:00 (660) - 18:30 (1110)
    var openMin = rome.day === 0 ? 660 : 630;
    var closeMin = rome.day === 0 ? 1110 : 1170;
    var isOpen = rome.minutes >= openMin && rome.minutes < closeMin;

    if (badge) {
      badge.classList.remove('is-open', 'is-closed');
      badge.classList.add(isOpen ? 'is-open' : 'is-closed');
      badge.textContent = isOpen ? 'Aperto ora' : 'Chiuso ora';
    }

    if (timeEl) {
      timeEl.textContent = 'Ora attuale a Roma: ' + rome.label;
    }

    hoursItems.forEach(function (item) {
      var itemDay = parseInt(item.getAttribute('data-day'), 10);
      item.classList.toggle('is-today', itemDay === rome.day);
    });
  }

  updateBoutiqueStatus();

  // Copy buttons inside modal
  var copyButtons = Array.prototype.slice.call(document.querySelectorAll('.copy-btn'));
  copyButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy');
      if (!value) return;

      function markCopied() {
        var original = button.getAttribute('data-label') || button.textContent;
        button.setAttribute('data-label', original);
        button.textContent = 'Copiato';
        window.setTimeout(function () {
          button.textContent = original;
        }, 1600);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(markCopied).catch(function () {
          fallbackCopy(value, markCopied);
        });
      } else {
        fallbackCopy(value, markCopied);
      }
    });
  });

  function fallbackCopy(text, onSuccess) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (e) {
      // Ignore if copy is blocked
    }
    document.body.removeChild(textarea);
  }
})();

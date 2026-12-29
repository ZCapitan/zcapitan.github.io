(function () {
  var SOURCE_KEY = 'utm_source';
  var CAMPAIGN_KEY = 'utm_campaign';
  var MAX_LEN = 64;
  var WAIT_MS = 15000;

  function sanitize(value) {
    if (value == null) return '';
    return String(value)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, MAX_LEN);
  }

  function readStored(key) {
    try {
      return sessionStorage.getItem(key) || '';
    } catch (err) {
      return '';
    }
  }

  function saveFirstTouch(key, value) {
    if (!value) return;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, value);
      }
    } catch (err) {}
  }

  function captureFromUrl() {
    var params = new URLSearchParams(window.location.search);
    saveFirstTouch(SOURCE_KEY, sanitize(params.get(SOURCE_KEY)));
    saveFirstTouch(CAMPAIGN_KEY, sanitize(params.get(CAMPAIGN_KEY)));
  }

  function storedUtms() {
    return {
      source: readStored(SOURCE_KEY),
      campaign: readStored(CAMPAIGN_KEY)
    };
  }

  function ensureHiddenInput(form, name, value) {
    if (!value) return;
    var existing = form.querySelector('input[name="' + name + '"]');
    if (existing) {
      existing.value = value;
      return;
    }
    var input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  function injectIntoForms() {
    var stored = storedUtms();
    if (!stored.source && !stored.campaign) return false;
    var embeds = document.querySelectorAll('.ml-embedded');
    var foundForm = false;
    for (var i = 0; i < embeds.length; i++) {
      var form = embeds[i].querySelector('form');
      if (!form) continue;
      foundForm = true;
      ensureHiddenInput(form, 'fields[utm_source]', stored.source);
      ensureHiddenInput(form, 'fields[utm_campaign]', stored.campaign);
    }
    return foundForm;
  }

  function waitForForms() {
    var stored = storedUtms();
    if (!stored.source && !stored.campaign) return;
    if (!document.querySelector('.ml-embedded')) return;

    injectIntoForms();

    var observer = new MutationObserver(function () {
      injectIntoForms();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    setTimeout(function () {
      observer.disconnect();
      injectIntoForms();
    }, WAIT_MS);
  }

  captureFromUrl();
  waitForForms();
})();

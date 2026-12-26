/*
 * Android-only behaviour layer for the Sangam Management System.
 *
 * Loaded by the packaged app only (see build-android-assets.mjs), so nothing
 * here changes the desktop/PC build. It never edits records or settings: it
 * only adapts the shared React UI to a phone.
 *
 *   - print()                    -> Android print service
 *   - open(whatsapp/maps/mailto) -> the phone's own apps
 *   - open('', '_blank') reports -> printed without leaving the screen
 *   - Excel/CSV exports          -> saved to Downloads/Sangam + Share sheet
 *   - drawer + hamburger         -> touch navigation with haptics
 *   - window.__sangamBack()      -> hardware back button (drawer, page, exit)
 *   - long member lists          -> photos load as rows scroll into view
 *
 * Written in plain ES5-style JavaScript because the WebView on an older phone
 * may be several years behind the system Chrome.
 */
(function () {
  'use strict';

  if (window.__sangamMobileLoaded) return;
  window.__sangamMobileLoaded = true;

  var bridge = window.AndroidBridge || null;
  window.__SANGAM_ANDROID__ = true;

  var TRANSPARENT_GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

  function call(fn) {
    try {
      if (bridge && typeof bridge[fn] === 'function') {
        return bridge[fn].apply(bridge, Array.prototype.slice.call(arguments, 1));
      }
    } catch (err) {
      /* the bridge is best-effort: never break the UI */
    }
    return null;
  }

  // ---------------------------------------------------------------- snackbar
  var snackTimer = null;

  function snackbar(text, actionLabel, actionFn) {
    try {
      var el = document.getElementById('sangam-snackbar');
      if (!el) {
        el = document.createElement('div');
        el.id = 'sangam-snackbar';
        el.className = 'sangam-snackbar';
        document.body.appendChild(el);
      }
      el.innerHTML = '';
      var label = document.createElement('div');
      label.className = 'sangam-snackbar-text';
      label.textContent = text;
      el.appendChild(label);
      if (actionLabel && actionFn) {
        var action = document.createElement('button');
        action.type = 'button';
        action.className = 'sangam-snackbar-action';
        action.textContent = actionLabel;
        action.addEventListener('click', function () {
          try { actionFn(); } catch (e) {}
          el.classList.remove('show');
        });
        el.appendChild(action);
      }
      // force a reflow so the slide-in transition always plays
      void el.offsetWidth;
      el.classList.add('show');
      if (snackTimer) clearTimeout(snackTimer);
      snackTimer = setTimeout(function () { el.classList.remove('show'); }, actionLabel ? 6000 : 2800);
    } catch (err) {}
  }

  window.__sangamSnackbar = snackbar;

  // ------------------------------------------------------------------ printing
  window.print = function () { call('printPage'); };

  // ------------------------------------------------------- exports and share
  var originalAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    try {
      if (this.download && this.href && this.href.indexOf('blob:') === 0) {
        var name = this.download;
        fetch(this.href).then(function (response) {
          return response.blob();
        }).then(function (blob) {
          var reader = new FileReader();
          reader.onloadend = function () {
            var data = String(reader.result);
            var comma = data.indexOf(',');
            call('saveBase64', name, comma >= 0 ? data.substring(comma + 1) : data);
            snackbar(name + ' saved to Downloads/Sangam', 'Share', function () {
              call('shareLastFile', name);
            });
          };
          reader.readAsDataURL(blob);
        }).catch(function () {});
        return;
      }
    } catch (err) {}
    return originalAnchorClick.call(this);
  };

  // --------------------------------------------------------------- window.open
  var originalOpen = window.open;
  window.open = function (url, target, features) {
    var address = url === null || url === undefined ? '' : String(url);
    var isLocal = address.indexOf('127.0.0.1') !== -1 || address.indexOf('localhost') !== -1;
    if (address && !isLocal && /^(https?:|tel:|sms:|mailto:|geo:|market:|whatsapp:)/i.test(address)) {
      call('openExternal', address);
      return null;
    }
    if (!address || address === 'about:blank') {
      // Report screens build their printout in a hidden window and call
      // window.print() inside it. Collect the HTML and print it natively so
      // the app stays on the current page.
      var buffer = '';
      return {
        focus: function () {},
        close: function () {},
        print: function () {},
        document: {
          open: function () {},
          write: function (chunk) { buffer += String(chunk); },
          writeln: function (chunk) { buffer += String(chunk) + '\n'; },
          close: function () {
            var html = buffer.replace(/<script[^>]*>[\s\S]*?window\.print\(\)[\s\S]*?<\/script>/gi, '');
            call('printHtml', html);
          }
        }
      };
    }
    return originalOpen.call(window, url, target, features);
  };

  // ------------------------------------------------------------- drawer / nav
  function closeNav() {
    document.body.classList.remove('sangam-nav-open');
  }

  function isNavOpen() {
    return document.body.classList.contains('sangam-nav-open');
  }

  function installNav() {
    if (document.getElementById('sangam-mobile-menu')) return;

    var button = document.createElement('button');
    button.id = 'sangam-mobile-menu';
    button.type = 'button';
    button.setAttribute('aria-label', 'Open menu');
    button.innerHTML = '<span></span><span></span><span></span>';
    document.body.appendChild(button);

    var overlay = document.createElement('div');
    overlay.id = 'sangam-mobile-overlay';
    document.body.appendChild(overlay);

    function toggle() {
      document.body.classList.toggle('sangam-nav-open');
      call('haptic');
    }

    button.addEventListener('click', toggle);
    overlay.addEventListener('click', toggle);

    function syncMenu() {
      var hasSidebar = !!document.querySelector('.app-sidebar');
      button.style.display = hasSidebar ? 'flex' : 'none';
    }

    try {
      new MutationObserver(syncMenu).observe(document.body, { childList: true, subtree: true });
    } catch (err) {}
    setInterval(syncMenu, 700);
    syncMenu();

    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;
      if (target.closest('.sidebar-menu-item')) {
        closeNav();
        call('haptic');
      }
    }, true);
  }

  // ------------------------------------------------------------ back button
  window.__sangamBack = function () {
    try {
      if (isNavOpen()) {
        closeNav();
        return true;
      }
      var current = document.querySelector('.app-sidebar .sidebar-menu-item.active');
      var dashboard = document.querySelector('.app-sidebar [data-page="dashboard"]');
      if (dashboard && (!current || current !== dashboard)) {
        dashboard.click();
        return true;
      }
    } catch (err) {}
    return false;
  };

  // ------------------------------------------------------- images and long lists
  // Member photos are stored inline as base64, so a 271-row table carries tens
  // of megabytes of image data. Decoding every photo at once freezes the phone,
  // so a photo is only attached to the DOM once its row scrolls into view.
  var imageObserver = null;

  function ensureImageObserver() {
    if (imageObserver || typeof IntersectionObserver === 'undefined') return imageObserver;
    imageObserver = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i += 1) {
        var entry = entries[i];
        if (!entry.isIntersecting) continue;
        var img = entry.target;
        var deferred = img.getAttribute('data-sangam-src');
        if (img.getAttribute('data-sangam-fallback')) {
          imageObserver.unobserve(img);
          continue;
        }
        if (deferred) {
          img.setAttribute('src', deferred);
          img.removeAttribute('data-sangam-src');
        }
        imageObserver.unobserve(img);
      }
    }, { rootMargin: '400px 0px' });
    return imageObserver;
  }

  function markImages() {
    try {
      var images = document.querySelectorAll('img:not([data-sangam-img])');
      for (var i = 0; i < images.length; i += 1) {
        var img = images[i];
        img.setAttribute('data-sangam-img', '1');
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');

        var src = img.getAttribute('src') || '';

        // Member photos must be local (an upload or an inline data URI). A
        // remote URL can never load on an offline phone: it would leave a blank
        // image and a pending request for minutes, so it is replaced by the
        // local avatar straight away.
        var isRemote = /^http/i.test(src) && src.indexOf('127.0.0.1') === -1 && src.indexOf('localhost') === -1;
        if (isRemote) {
          img.setAttribute('data-sangam-remote', src);
          img.setAttribute('data-sangam-fallback', '1');
          img.setAttribute('src', FALLBACK_AVATAR);
          continue;
        }

        var inTable = img.closest && img.closest('.custom-table tbody');
        var isInlineImage = src.indexOf('data:') === 0;
        if (inTable && isInlineImage && ensureImageObserver()) {
          img.setAttribute('data-sangam-src', img.getAttribute('src'));
          img.setAttribute('src', TRANSPARENT_GIF);
          imageObserver.observe(img);
        }
      }
    } catch (err) {}
  }

  var imageTick = null;

  function scheduleImageMark() {
    if (imageTick) return;
    if (typeof requestAnimationFrame === 'function') {
      imageTick = requestAnimationFrame(function () {
        imageTick = null;
        markImages();
      });
    } else {
      imageTick = setTimeout(function () { imageTick = null; markImages(); }, 120);
    }
  }

  // A photo that cannot be read (a placeholder URL that needs the internet, or
  // a record whose upload is missing) falls back to a neutral avatar instead of
  // a broken-image icon.
  var FALLBACK_AVATAR = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
    '<rect width="96" height="96" rx="16" fill="#dbe6f6"/>' +
    '<circle cx="48" cy="38" r="16" fill="#93a9c8"/>' +
    '<path d="M16 90c0-18 14-28 32-28s32 10 32 28z" fill="#93a9c8"/></svg>'
  );

  document.addEventListener('error', function (event) {
    var img = event.target;
    if (!img || img.tagName !== 'IMG' || img.getAttribute('data-sangam-fallback')) return;
    var src = img.getAttribute('src') || '';
    if (src === TRANSPARENT_GIF) return;
    img.setAttribute('data-sangam-fallback', '1');
    // Drop any deferred source too, so the scroll observer cannot restore the
    // broken URL straight over the fallback.
    img.removeAttribute('data-sangam-src');
    img.setAttribute('src', FALLBACK_AVATAR);
  }, true);

  try {
    new MutationObserver(scheduleImageMark).observe(document.documentElement, { childList: true, subtree: true });
  } catch (err) {}
  markImages();

  // ------------------------------------------------------------- public bridge
  window.SangamAndroid = {
    platform: 'android',
    version: '1.1.0',
    toast: function (message) { snackbar(String(message)); },
    share: function (title, text) { call('shareText', title || '', text || ''); },
    shareLastFile: function (title) { call('shareLastFile', title || ''); },
    openExternal: function (url) { call('openExternal', String(url)); },
    print: function () { call('printPage'); },
    haptic: function () { call('haptic'); },
    closeDrawer: closeNav
  };

  // The app renders its shell after this script runs.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installNav);
  } else {
    installNav();
  }
  setInterval(function () {
    if (!document.getElementById('sangam-mobile-menu')) installNav();
  }, 1200);
})();

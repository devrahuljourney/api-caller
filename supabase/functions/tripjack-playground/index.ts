import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TripJack Playground</title>
    <style>
      :root {
        --panel: rgba(255, 251, 244, 0.92);
        --line: #d7c9ae;
        --text: #1f1b16;
        --muted: #6b6256;
        --accent: #0d6e6e;
        --accent-strong: #084d4d;
        --warn: #8b3a2c;
        --shadow: 0 20px 60px rgba(61, 47, 25, 0.16);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(13, 110, 110, 0.16), transparent 32%),
          radial-gradient(circle at bottom right, rgba(139, 58, 44, 0.14), transparent 26%),
          linear-gradient(135deg, #efe4cf 0%, #f8f4eb 48%, #e8dcc5 100%);
        padding: 32px 18px;
      }
      .shell {
        width: min(1180px, 100%);
        margin: 0 auto;
        display: grid;
        gap: 20px;
      }

      /* hero */
      .hero {
        background: var(--panel);
        border: 1px solid rgba(215, 201, 174, 0.85);
        border-radius: 24px;
        box-shadow: var(--shadow);
        backdrop-filter: blur(12px);
        padding: 28px;
      }
      .eyebrow {
        margin: 0 0 10px;
        font-size: 0.78rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--accent-strong);
      }
      h1 { margin: 0; font-size: clamp(2.2rem, 4vw, 4.2rem); line-height: 0.95; font-weight: 600; }
      .lead { max-width: 760px; margin: 14px 0 0; color: var(--muted); font-size: 1.02rem; line-height: 1.55; }
      .kbd {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 4px;
        border: 1px solid var(--line);
        background: rgba(255,255,255,0.6);
        font-size: 0.78rem;
        font-family: monospace;
        color: var(--muted);
      }

      /* tab bar */
      .tab-bar {
        background: var(--panel);
        border: 1px solid rgba(215, 201, 174, 0.85);
        border-radius: 20px;
        box-shadow: var(--shadow);
        backdrop-filter: blur(12px);
        padding: 10px 14px;
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 58px;
      }
      .tabs-scroll {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        flex: 1;
        scrollbar-width: none;
      }
      .tabs-scroll::-webkit-scrollbar { display: none; }
      .tab {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 7px 10px 7px 13px;
        border-radius: 12px;
        border: 1px solid var(--line);
        background: rgba(255,255,255,0.5);
        cursor: pointer;
        white-space: nowrap;
        font-size: 0.86rem;
        font-family: inherit;
        transition: background 120ms, border-color 120ms;
        user-select: none;
        min-width: 80px;
        max-width: 200px;
        flex-shrink: 0;
      }
      .tab.active {
        background: var(--accent);
        border-color: var(--accent-strong);
        color: #fffaf3;
      }
      .tab:not(.active):hover { background: rgba(255,255,255,0.85); }
      .tab-name {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tab-name-input {
        flex: 1;
        border: none;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 0.86rem;
        outline: none;
        min-width: 60px;
        max-width: 140px;
        padding: 0;
        width: 100%;
      }
      .tab-close {
        display: flex;
        align-items: center;
        justify-content: center;
        width: auto;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 0.9rem;
        line-height: 1;
        padding: 2px 5px;
        border-radius: 6px;
        flex-shrink: 0;
        opacity: 0.55;
        transition: opacity 120ms, background 120ms;
      }
      .tab-close:hover { opacity: 1; background: rgba(0,0,0,0.1); transform: none; }
      .tab.active .tab-close:hover { background: rgba(255,255,255,0.2); }
      .tab-add {
        flex-shrink: 0;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px dashed var(--line);
        background: transparent;
        color: var(--muted);
        cursor: pointer;
        font-size: 1.3rem;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        transition: background 120ms, color 120ms, border-color 120ms;
      }
      .tab-add:hover { background: var(--accent); color: #fffaf3; border-color: var(--accent); transform: none; }

      /* main grid */
      .grid { display: grid; gap: 20px; grid-template-columns: 1.15fr 0.85fr; }
      .panel {
        background: var(--panel);
        border: 1px solid rgba(215, 201, 174, 0.85);
        border-radius: 24px;
        box-shadow: var(--shadow);
        backdrop-filter: blur(12px);
        padding: 22px;
      }
      .panel h2 { margin: 0 0 18px; font-size: 1.15rem; }
      .field { display: grid; gap: 8px; margin-bottom: 16px; }
      label { font-size: 0.88rem; color: var(--muted); }
      input, select, textarea, button {
        width: 100%;
        border-radius: 16px;
        border: 1px solid var(--line);
        font: inherit;
      }
      input, select, textarea {
        background: rgba(255,255,255,0.74);
        color: var(--text);
        padding: 14px 16px;
      }
      textarea { min-height: 240px; resize: vertical; }
      .row { display: grid; gap: 14px; grid-template-columns: 150px 1fr; }
      .actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 10px; }
      button {
        cursor: pointer;
        padding: 14px 18px;
        background: var(--accent);
        color: #fffaf3;
        border: 0;
        transition: transform 120ms ease, background 120ms ease;
      }
      button.secondary {
        background: #efe4cf;
        color: var(--text);
        border: 1px solid var(--line);
      }
      button:hover { transform: translateY(-1px); }

      /* response panel */
      .meta { display: grid; gap: 10px; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-bottom: 12px; }
      .stat {
        padding: 14px;
        border: 1px solid var(--line);
        border-radius: 18px;
        background: rgba(255,255,255,0.48);
      }
      .stat-label { display: block; font-size: 0.78rem; color: var(--muted); margin-bottom: 5px; }
      .stat-value { font-size: 1rem; word-break: break-word; }
      .response-toolbar {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 8px;
      }
      .response-toolbar button {
        width: auto;
        padding: 7px 16px;
        font-size: 0.82rem;
        border-radius: 10px;
      }
      pre {
        margin: 0;
        padding: 18px;
        border-radius: 18px;
        border: 1px solid #26211b;
        background: #1d1914;
        color: #f7f1e8;
        overflow: auto;
        min-height: 300px;
        font-size: 0.92rem;
        line-height: 1.5;
      }
      .hint { margin: 0; color: var(--muted); font-size: 0.9rem; }
      .error { color: var(--warn); }

      @media (max-width: 920px) {
        .grid, .row, .meta { grid-template-columns: 1fr; }
        body { padding: 18px 12px; }
        .hero, .panel { border-radius: 18px; }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <section class="hero">
        <p class="eyebrow">Supabase Edge Function Playground</p>
        <h1>TripJack Hotel API Tester</h1>
        <p class="lead">
          Use tabs to test multiple endpoints side-by-side — no new browser tabs needed.
          Double-click a tab to rename it. <span class="kbd">Ctrl+Enter</span> sends the
          request, <span class="kbd">Alt+T</span> opens a new tab. Tabs are saved across
          page refreshes.
        </p>
      </section>

      <div class="tab-bar">
        <div class="tabs-scroll" id="tabs-scroll"></div>
        <button class="tab-add" id="tab-add" title="New tab (Alt+T)">+</button>
      </div>

      <section class="grid">
        <form class="panel" id="request-form">
          <h2>Request Builder</h2>

          <div class="field">
            <label for="proxy-url">Proxy Edge Function URL</label>
            <input id="proxy-url" name="proxy-url"
              value="http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy" />
          </div>

          <div class="field">
            <label for="base-url">TripJack Base URL</label>
            <input id="base-url" name="base-url" value=""
              placeholder="Leave empty to use env default: https://apitest.tripjack.com/hms/v1" />
          </div>

          <div class="field">
            <label for="preset">Load Preset</label>
            <select id="preset">
              <option value="">— choose a preset —</option>
              <option value="search">Search Hotels</option>
              <option value="details">Hotel Details</option>
              <option value="roomDetail">Room Detail</option>
              <option value="book">Book Hotel</option>
              <option value="bookingDetails">Booking Details</option>
              <option value="cancel">Cancel Hotel</option>
            </select>
          </div>

          <div class="row">
            <div class="field">
              <label for="method">Method</label>
              <select id="method" name="method">
                <option>POST</option>
                <option>GET</option>
              </select>
            </div>
            <div class="field">
              <label for="endpoint">TripJack Endpoint</label>
              <input id="endpoint" name="endpoint"
                value="/hotel-searchquery-list" placeholder="/hotel-details" />
            </div>
          </div>

          <div class="field">
            <label for="timeout-ms">TripJack Timeout (ms)</label>
            <input id="timeout-ms" name="timeout-ms" type="number" min="1000" step="1000" value="30000"
              placeholder="30000" />
          </div>

          <div class="field">
            <label for="payload">Payload JSON</label>
            <textarea id="payload" name="payload"></textarea>
          </div>

          <div class="actions">
            <button type="submit">Send Request</button>
            <button type="button" class="secondary" id="btn-dup-tab">Duplicate Tab</button>
            <button type="button" class="secondary" id="format-json">Format JSON</button>
          </div>
          <p class="hint" id="status-text">
            The browser calls the proxy edge function, and that function calls TripJack.
          </p>
        </form>

        <section class="panel">
          <h2>Response</h2>
          <div class="meta">
            <div class="stat">
              <span class="stat-label">HTTP Status</span>
              <strong class="stat-value" id="http-status">-</strong>
            </div>
            <div class="stat">
              <span class="stat-label">Time</span>
              <strong class="stat-value" id="elapsed-time">-</strong>
            </div>
            <div class="stat">
              <span class="stat-label">Endpoint</span>
              <strong class="stat-value" id="echo-endpoint">-</strong>
            </div>
            <div class="stat">
              <span class="stat-label">Proxy</span>
              <strong class="stat-value" id="echo-proxy">-</strong>
            </div>
          </div>
          <div class="response-toolbar">
            <button type="button" class="secondary" id="copy-response">Copy Response</button>
          </div>
          <pre id="response-output">Submit a request to see the TripJack response.</pre>
        </section>
      </section>
    </main>

    <script>
      // ---------- Presets ----------
      var PRESETS = {
        search: {
          name: 'Search Hotels',
          endpoint: '/hotel-searchquery-list',
          method: 'POST',
          payload: JSON.stringify({
            searchQuery: {
              checkinDate: '2025-05-10',
              checkoutDate: '2025-05-12',
              roomInfo: [{ numberOfAdults: 2, numberOfChild: 0 }],
              searchCriteria: { city: '110203', nationality: '106', currency: 'INR' }
            },
            sync: false
          }, null, 2)
        },
        details: {
          name: 'Hotel Details',
          endpoint: '/hotel-details',
          method: 'POST',
          payload: JSON.stringify({ id: 'hsid9178304060-M184' }, null, 2)
        },
        roomDetail: {
          name: 'Room Detail',
          endpoint: '/hotel-room-detail',
          method: 'POST',
          payload: JSON.stringify({ id: 'hsid9178304060-M184', roomId: '' }, null, 2)
        },
        book: {
          name: 'Book Hotel',
          endpoint: '/hotel-book',
          method: 'POST',
          payload: JSON.stringify({
            bookingId: '',
            paymentInfo: { amount: 0, currency: 'INR' },
            guestInfo: [{ title: 'Mr', firstName: 'John', lastName: 'Doe' }]
          }, null, 2)
        },
        bookingDetails: {
          name: 'Booking Details',
          endpoint: '/hotel-booking-details',
          method: 'POST',
          payload: JSON.stringify({ bookingId: '' }, null, 2)
        },
        cancel: {
          name: 'Cancel Hotel',
          endpoint: '/hotel-cancel',
          method: 'POST',
          payload: JSON.stringify({ bookingId: '', remarks: 'Customer request' }, null, 2)
        }
      };

      // ---------- DOM refs ----------
      var form         = document.getElementById('request-form');
      var payloadField = document.getElementById('payload');
      var endpointField = document.getElementById('endpoint');
      var methodField  = document.getElementById('method');
      var timeoutField = document.getElementById('timeout-ms');
      var proxyField   = document.getElementById('proxy-url');
      var baseUrlField = document.getElementById('base-url');
      var presetSelect = document.getElementById('preset');
      var output       = document.getElementById('response-output');
      var statusText   = document.getElementById('status-text');
      var httpStatus   = document.getElementById('http-status');
      var elapsedTime  = document.getElementById('elapsed-time');
      var echoEndpoint = document.getElementById('echo-endpoint');
      var echoProxy    = document.getElementById('echo-proxy');
      var tabsScroll   = document.getElementById('tabs-scroll');
      var tabAddBtn    = document.getElementById('tab-add');

      // ---------- Tab state ----------
      var tabs = [];
      var activeTabId = null;
      var tabCounter = 0;

      var DEFAULT_PAYLOAD = JSON.stringify({
        searchQuery: {
          checkinDate: '2025-05-10',
          checkoutDate: '2025-05-12',
          roomInfo: [{ numberOfAdults: 2, numberOfChild: 0 }],
          searchCriteria: { city: '110203', nationality: '106', currency: 'INR' }
        },
        sync: false
      }, null, 2);

      function makeTab(overrides) {
        tabCounter++;
        var base = {
          id: 't' + tabCounter,
          name: 'Tab ' + tabCounter,
          proxyUrl: 'http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy',
          baseUrl: '',
          endpoint: '/hotel-searchquery-list',
          method: 'POST',
          timeoutMs: '30000',
          payload: DEFAULT_PAYLOAD,
          response: 'Submit a request to see the TripJack response.',
          httpStatus: '-',
          elapsedTime: '-',
          echoEndpoint: '-',
          echoProxy: '-',
          statusMsg: 'The browser calls the proxy edge function, and that function calls TripJack.',
          isError: false
        };
        if (overrides) {
          Object.keys(overrides).forEach(function(k) { base[k] = overrides[k]; });
        }
        return base;
      }

      function saveCurrentTabState() {
        var tab = tabs.find(function(t) { return t.id === activeTabId; });
        if (!tab) return;
        tab.proxyUrl      = proxyField.value;
        tab.baseUrl       = baseUrlField.value;
        tab.endpoint      = endpointField.value;
        tab.method        = methodField.value;
        tab.timeoutMs     = timeoutField.value;
        tab.payload       = payloadField.value;
        tab.response      = output.textContent;
        tab.httpStatus    = httpStatus.textContent;
        tab.elapsedTime   = elapsedTime.textContent;
        tab.echoEndpoint  = echoEndpoint.textContent;
        tab.echoProxy     = echoProxy.textContent;
        tab.statusMsg     = statusText.textContent;
        tab.isError       = statusText.classList.contains('error');
      }

      function loadTabState(tab) {
        proxyField.value      = tab.proxyUrl;
        baseUrlField.value    = tab.baseUrl;
        endpointField.value   = tab.endpoint;
        methodField.value     = tab.method;
        timeoutField.value    = tab.timeoutMs || '30000';
        payloadField.value    = tab.payload;
        output.textContent    = tab.response;
        httpStatus.textContent  = tab.httpStatus;
        elapsedTime.textContent = tab.elapsedTime;
        echoEndpoint.textContent = tab.echoEndpoint;
        echoProxy.textContent    = tab.echoProxy;
        statusText.textContent   = tab.statusMsg;
        statusText.className     = tab.isError ? 'hint error' : 'hint';
        presetSelect.value = '';
      }

      function renderTabBar() {
        tabsScroll.innerHTML = '';
        tabs.forEach(function(tab) {
          var el = document.createElement('div');
          el.className = 'tab' + (tab.id === activeTabId ? ' active' : '');
          el.dataset.id = tab.id;

          var nameSpan = document.createElement('span');
          nameSpan.className = 'tab-name';
          nameSpan.textContent = tab.name;
          nameSpan.title = 'Double-click to rename';

          var closeBtn = document.createElement('button');
          closeBtn.className = 'tab-close';
          closeBtn.textContent = '\u00d7';
          closeBtn.title = 'Close tab';
          closeBtn.type = 'button';

          el.appendChild(nameSpan);
          el.appendChild(closeBtn);
          tabsScroll.appendChild(el);

          el.addEventListener('click', function(e) {
            if (e.target === closeBtn || e.target.classList.contains('tab-name-input')) return;
            switchTab(tab.id);
          });

          nameSpan.addEventListener('dblclick', function(e) {
            e.stopPropagation();
            var input = document.createElement('input');
            input.className = 'tab-name-input';
            input.value = tab.name;
            input.type = 'text';
            el.replaceChild(input, nameSpan);
            input.focus();
            input.select();
            function commit() {
              tab.name = input.value.trim() || tab.name;
              nameSpan.textContent = tab.name;
              if (input.parentNode === el) el.replaceChild(nameSpan, input);
              persistTabs();
            }
            input.addEventListener('blur', commit);
            input.addEventListener('keydown', function(ev) {
              if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
              if (ev.key === 'Escape') { if (input.parentNode === el) el.replaceChild(nameSpan, input); }
            });
          });

          closeBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            closeTab(tab.id);
          });

          if (tab.id === activeTabId) {
            setTimeout(function() { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 0);
          }
        });
      }

      function switchTab(id) {
        saveCurrentTabState();
        activeTabId = id;
        var tab = tabs.find(function(t) { return t.id === id; });
        if (tab) loadTabState(tab);
        renderTabBar();
        persistTabs();
      }

      function addTab(overrides) {
        saveCurrentTabState();
        var tab = makeTab(overrides);
        tabs.push(tab);
        activeTabId = tab.id;
        loadTabState(tab);
        renderTabBar();
        persistTabs();
        return tab;
      }

      function closeTab(id) {
        if (tabs.length === 1) return;
        var idx = tabs.findIndex(function(t) { return t.id === id; });
        tabs.splice(idx, 1);
        if (activeTabId === id) {
          var next = tabs[Math.min(idx, tabs.length - 1)];
          activeTabId = next.id;
          loadTabState(next);
        }
        renderTabBar();
        persistTabs();
      }

      function duplicateTab() {
        saveCurrentTabState();
        var current = tabs.find(function(t) { return t.id === activeTabId; });
        if (!current) return;
        var copy = makeTab(JSON.parse(JSON.stringify(current)));
        copy.name = current.name + ' (copy)';
        tabs.push(copy);
        activeTabId = copy.id;
        loadTabState(copy);
        renderTabBar();
        persistTabs();
      }

      // ---------- Persistence ----------
      function persistTabs() {
        try {
          localStorage.setItem('tj_tabs', JSON.stringify(tabs));
          localStorage.setItem('tj_active', activeTabId);
          localStorage.setItem('tj_counter', String(tabCounter));
        } catch(e) {}
      }

      function restoreTabs() {
        try {
          var saved = localStorage.getItem('tj_tabs');
          var savedActive = localStorage.getItem('tj_active');
          var savedCounter = localStorage.getItem('tj_counter');
          if (saved) {
            var parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              if (savedCounter) tabCounter = parseInt(savedCounter, 10) || 0;
              tabs = parsed;
              var foundActive = tabs.find(function(t) { return t.id === savedActive; });
              activeTabId = foundActive ? savedActive : tabs[0].id;
              loadTabState(tabs.find(function(t) { return t.id === activeTabId; }));
              renderTabBar();
              return;
            }
          }
        } catch(e) {}
        addTab({ name: 'Search Hotels' });
      }

      // ---------- Helpers ----------
      function setStatus(message, isError) {
        statusText.textContent = message;
        statusText.className = isError ? 'hint error' : 'hint';
        var tab = tabs.find(function(t) { return t.id === activeTabId; });
        if (tab) { tab.statusMsg = message; tab.isError = !!isError; }
      }

      function formatJsonInField() {
        try {
          var parsed = JSON.parse(payloadField.value || '{}');
          payloadField.value = JSON.stringify(parsed, null, 2);
          setStatus('Payload formatted.');
        } catch (error) {
          setStatus(error.message || 'Invalid JSON payload.', true);
        }
      }

      // ---------- Preset handling ----------
      presetSelect.addEventListener('change', function() {
        var key = presetSelect.value;
        if (!key || !PRESETS[key]) return;
        var p = PRESETS[key];
        endpointField.value = p.endpoint;
        methodField.value = p.method;
        payloadField.value = p.payload;
        var tab = tabs.find(function(t) { return t.id === activeTabId; });
        if (tab) { tab.name = p.name; renderTabBar(); }
        setStatus('Loaded preset: ' + p.name);
      });

      // ---------- Events ----------
      document.getElementById('format-json').addEventListener('click', formatJsonInField);
      document.getElementById('btn-dup-tab').addEventListener('click', duplicateTab);
      tabAddBtn.addEventListener('click', function() { addTab(); });

      document.getElementById('copy-response').addEventListener('click', function() {
        navigator.clipboard.writeText(output.textContent).then(function() {
          setStatus('Response copied to clipboard.');
        }).catch(function() {
          setStatus('Could not access clipboard.', true);
        });
      });

      document.addEventListener('keydown', function(e) {
        if (e.altKey && e.key === 't') { e.preventDefault(); addTab(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      });

      // ---------- Submit ----------
      form.addEventListener('submit', async function(event) {
        event.preventDefault();

        var payload = {};
        try {
          payload = JSON.parse(payloadField.value || '{}');
        } catch (error) {
          setStatus(error.message || 'Invalid JSON payload.', true);
          return;
        }

        var proxyUrl = proxyField.value.trim();
        var baseUrl  = baseUrlField.value.trim();
        var endpoint = endpointField.value.trim();
        var method   = methodField.value.trim();
        var timeoutMs = Number(timeoutField.value);

        if (!proxyUrl) { setStatus('Proxy edge function URL is required.', true); return; }
        if (!endpoint.startsWith('/')) { setStatus("Endpoint must start with '/'.", true); return; }
        if (!Number.isFinite(timeoutMs) || timeoutMs < 1000) {
          setStatus('Timeout must be a number greater than or equal to 1000 ms.', true);
          return;
        }

        setStatus('Sending request...');
        httpStatus.textContent  = '...';
        elapsedTime.textContent = '...';
        echoEndpoint.textContent = endpoint;
        echoProxy.textContent    = proxyUrl;
        output.textContent = 'Waiting for response...';

        var startTime = Date.now();

        try {
          var response = await fetch(proxyUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              baseUrl: baseUrl,
              endpoint: endpoint,
              method: method,
              payload: payload,
              timeoutMs: timeoutMs
            })
          });

          var elapsed = Date.now() - startTime;
          var rawText = await response.text();
          var parsed;
          try { parsed = rawText ? JSON.parse(rawText) : {}; } catch(e) { parsed = rawText; }

          httpStatus.textContent  = String(response.status);
          elapsedTime.textContent = elapsed + ' ms';
          output.textContent = typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
          setStatus(response.ok ? 'Request completed.' : 'TripJack returned a non-2xx response.', !response.ok);
        } catch (error) {
          elapsedTime.textContent = (Date.now() - startTime) + ' ms';
          httpStatus.textContent  = 'ERR';
          output.textContent = JSON.stringify({ message: error.message || 'Request failed.' }, null, 2);
          setStatus(error.message || 'Request failed.', true);
        }

        saveCurrentTabState();
        persistTabs();
      });

      // ---------- Init ----------
      restoreTabs();
    </script>
  </body>
</html>`;

serve((req: Request): Response => {
  console.log("[tripjack-playground] Incoming request", {
    method: req.method,
    url: req.url,
  });
  console.log(
    "[tripjack-playground] API key is read by tripjack-hotel-proxy from TRIPJACK_API_KEY",
  );

  if (req.method === "OPTIONS") {
    console.log("[tripjack-playground] Handling CORS preflight");
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "GET") {
    console.log("[tripjack-playground] Rejected non-GET request", {
      method: req.method,
    });
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  console.log(
    "[tripjack-playground] Serving playground UI with default proxy URL http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy",
  );
  console.log(
    "[tripjack-playground] Base URL field defaults to env fallback when left empty",
  );
  console.log(
    "[tripjack-playground] Default TripJack endpoint shown in UI: /hotel-searchquery-list",
  );

  return new Response(html, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
});

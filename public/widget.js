/**
 * Heapspark Feedback Widget embed.
 * Usage: <script src="https://heapspark.com/widget.js" data-key="PUBLIC_KEY" async></script>
 *
 * Adds a floating button (position + accent from widget_settings) that opens a
 * panel with up to four tabs: Report issue, Request feature, Share feedback,
 * Leave review. Submits go to /api/widget/* (CORS-enabled). Reviews share the
 * same reviews table as the business profile page.
 */
(function () {
  "use strict";

  var script =
    document.currentScript ||
    (function () {
      var scripts = document.querySelectorAll("script[data-key]");
      return scripts[scripts.length - 1];
    })();
  if (!script) return;
  var key = script.getAttribute("data-key");
  if (!key) return;

  // Resolve API base from the script src (so preview/staging work too).
  var src = script.getAttribute("src") || "";
  var base;
  if (src.indexOf("://") > -1) {
    base = src.replace(/\/widget\.js.*$/, "");
  } else {
    base = window.location.origin;
  }
  var API = base + "/api/widget";

  var SESSION_KEY = "hs_widget_session";
  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function setSession(s) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    } catch (e) {}
  }
  function authHeaders() {
    var s = getSession();
    return s && s.token ? { Authorization: "Bearer " + s.token } : {};
  }

  var config = null;
  var panel = null;
  var btn = null;

  function cssText(el, obj) {
    var parts = [];
    for (var k in obj) {
      parts.push(k + ":" + obj[k]);
    }
    el.style.cssText = el.style.cssText
      ? el.style.cssText + ";" + parts.join(";")
      : parts.join(";");
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function accentColor() {
    return config && config.accent ? config.accent : "#fc6602";
  }

  function iconSvg() {
    var ic = config ? config.icon : "chat";
    var icons = {
      chat:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      message:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M4 4h16v12H5.17L4 17.17V4z"/><path d="M8 9h8M8 12h5"/></svg>',
      star:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      feedback:
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M14 9V5a3 3 0 0 0-6 0v4"/><rect x="2" y="9" width="20" height="12" rx="2"/><path d="M9 13l2 2 4-4"/></svg>',
    };
    return icons[ic] || icons.chat;
  }

  function positionStyles() {
    var pos = config ? config.position : "bottom-right";
    var s = {};
    if (pos.indexOf("bottom") > -1) s.bottom = "20px";
    else s.top = "20px";
    if (pos.indexOf("right") > -1) s.right = "20px";
    else s.left = "20px";
    return s;
  }

  function loadConfig(cb) {
    fetch(API + "/config?key=" + encodeURIComponent(key))
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok && res.config) {
          config = res.config;
          cb();
        }
      })
      .catch(function () {});
  }

  function renderButton() {
    if (!config || btn) return;
    btn = el("div", "hs-widget-btn");
    var style = config.button_style || "pill";
    var labelText = (config && config.label) ? config.label : "Feedback";
    var isRound = style === "round";
    btn.innerHTML =
      iconSvg() +
      (isRound
        ? ""
        : '<span style="font-family:system-ui,-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,sans-serif;font-weight:600;font-size:14px;letter-spacing:-0.01em;line-height:1;white-space:nowrap;">' +
          labelText +
          '</span>');
    var pos = positionStyles();
    cssText(btn, {
      position: "fixed",
      zIndex: "99998",
      height: isRound ? "52px" : "44px",
      width: isRound ? "52px" : "auto",
      padding: isRound ? "0" : "0 20px",
      borderRadius: isRound ? "50%" : "9999px",
      backgroundColor: accentColor(),
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      cursor: "pointer",
      boxShadow: isRound
        ? "0 4px 14px rgba(0,0,0,0.25)"
        : "0 4px 16px rgba(0,0,0,0.22), 0 1px 3px rgba(0,0,0,0.12)",
      border: "none",
      bottom: pos.bottom || "",
      top: pos.top || "",
      right: pos.right || "",
      left: pos.left || "",
      transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s",
      userSelect: "none",
      webkitUserSelect: "none",
    });
    btn.onmouseenter = function () {
      btn.style.transform = isRound
        ? "scale(1.08)"
        : "translateY(-2px) scale(1.02)";
      btn.style.boxShadow = isRound
        ? "0 8px 22px rgba(0,0,0,0.3)"
        : "0 8px 22px rgba(0,0,0,0.28)";
    };
    btn.onmouseleave = function () {
      btn.style.transform = isRound ? "scale(1)" : "translateY(0) scale(1)";
      btn.style.boxShadow = isRound
        ? "0 4px 14px rgba(0,0,0,0.25)"
        : "0 4px 16px rgba(0,0,0,0.22), 0 1px 3px rgba(0,0,0,0.12)";
    };
    btn.onclick = togglePanel;
    document.body.appendChild(btn);
  }

  function togglePanel() {
    if (panel) {
      closePanel();
    } else {
      openPanel();
    }
  }

  function closePanel() {
    if (panel) {
      panel.remove();
      panel = null;
    }
  }

  function openPanel() {
    var tabs = config.tabs || [];
    var tabLabels = {
      report_issue: "Report issue",
      request_feature: "Request feature",
      share_feedback: "Share feedback",
      leave_review: "Leave review",
    };
    var tabIcons = {
      report_issue: "⚠️",
      request_feature: "💡",
      share_feedback: "💬",
      leave_review: "⭐",
    };

    panel = el("div", "hs-widget-panel");
    var pos = positionStyles();
    var panelPos = {};
    if (pos.bottom) panelPos.bottom = "84px";
    else panelPos.top = "84px";
    if (pos.right) panelPos.right = "20px";
    else panelPos.left = "20px";
    cssText(panel, Object.assign(
      {
        position: "fixed",
        zIndex: "99999",
        width: "360px",
        maxWidth: "calc(100vw - 32px)",
        maxHeight: "calc(100vh - 120px)",
        backgroundColor: "#0a0a0a",
        color: "#fff",
        borderRadius: "14px",
        boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
        border: "1px solid #222",
        fontFamily: "system-ui,-apple-system,Segoe UI,Roboto,sans-serif",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      },
      panelPos,
    ));

    // Header
    var header = el("div", null, null);
    cssText(header, {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 16px",
      borderBottom: "1px solid #222",
      flexShrink: "0",
    });
    var title = el("div", null, config.business_name || "Feedback");
    cssText(title, { fontWeight: "600", fontSize: "15px" });
    var closeBtn = el("div", null, "✕");
    cssText(closeBtn, {
      cursor: "pointer",
      fontSize: "16px",
      color: "#888",
      width: "24px",
      height: "24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "4px",
    });
    closeBtn.onclick = closePanel;
    closeBtn.onmouseenter = function () {
      closeBtn.style.color = "#fff";
      closeBtn.style.background = "#222";
    };
    closeBtn.onmouseleave = function () {
      closeBtn.style.color = "#888";
      closeBtn.style.background = "transparent";
    };
    header.appendChild(title);
    header.appendChild(closeBtn);
    panel.appendChild(header);

    // Tab bar
    if (tabs.length > 1) {
      var tabBar = el("div", null, null);
      cssText(tabBar, {
        display: "flex",
        borderBottom: "1px solid #222",
        flexShrink: "0",
        overflowX: "auto",
      });
      tabs.forEach(function (t, i) {
        var tab = el("div", null, '<span style="margin-right:4px">' + (tabIcons[t] || "") + "</span>" + tabLabels[t]);
        cssText(tab, {
          flex: "1",
          padding: "10px 6px",
          fontSize: "11px",
          fontWeight: "500",
          textAlign: "center",
          cursor: "pointer",
          borderBottom: i === 0 ? "2px solid " + accentColor() : "2px solid transparent",
          color: i === 0 ? "#fff" : "#888",
          whiteSpace: "nowrap",
        });
        tab.dataset.tab = t;
        tab.onclick = function () {
          selectTab(t, tab, tabBar);
        };
        tabBar.appendChild(tab);
      });
      panel.appendChild(tabBar);
    }

    // Body
    var body = el("div", "hs-widget-body");
    cssText(body, { padding: "16px", overflowY: "auto", flex: "1" });
    panel.appendChild(body);

    document.body.appendChild(panel);
    selectTab(tabs[0], null, null);
  }

  function selectTab(tabName, tabEl, tabBar) {
    if (!tabName) return;
    var bar = tabBar || (panel ? panel.querySelector("[data-tab]")?.parentElement : null);
    if (bar) {
      var tabs = bar.querySelectorAll("[data-tab]");
      tabs.forEach(function (t) {
        var isCurrent = t.dataset.tab === tabName;
        cssText(t, {
          borderBottom: isCurrent ? "2px solid " + accentColor() : "2px solid transparent",
          color: isCurrent ? "#fff" : "#888",
        });
      });
    }
    var body = panel ? panel.querySelector(".hs-widget-body") : null;
    if (!body) return;
    body.innerHTML = "";
    if (tabName === "leave_review") {
      renderReviewTab(body);
    } else {
      renderFeedbackTab(body, tabName);
    }
  }

  function field(label, inputEl) {
    var wrap = el("div", null, null);
    cssText(wrap, { marginBottom: "12px" });
    var lbl = el("label", null, label);
    cssText(lbl, { display: "block", fontSize: "12px", fontWeight: "500", marginBottom: "4px", color: "#aaa" });
    wrap.appendChild(lbl);
    wrap.appendChild(inputEl);
    return wrap;
  }

  function inputStyle(elx) {
    cssText(elx, {
      width: "100%",
      boxSizing: "border-box",
      padding: "9px 11px",
      backgroundColor: "#161616",
      border: "1px solid #2a2a2a",
      borderRadius: "8px",
      color: "#fff",
      fontSize: "13px",
      outline: "none",
    });
    elx.onfocus = function () {
      elx.style.borderColor = accentColor();
    };
    elx.onblur = function () {
      elx.style.borderColor = "#2a2a2a";
    };
    return elx;
  }

  function submitBtn(label) {
    var b = el("button", null, label);
    cssText(b, {
      width: "100%",
      padding: "11px",
      backgroundColor: accentColor(),
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      fontSize: "13px",
      fontWeight: "600",
      cursor: "pointer",
    });
    return b;
  }

  function statusMsg(body, text, ok) {
    var m = el("div", null, text);
    cssText(m, {
      padding: "10px 12px",
      borderRadius: "8px",
      fontSize: "12px",
      marginBottom: "12px",
      backgroundColor: ok ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
      color: ok ? "#4ade80" : "#f87171",
    });
    body.insertBefore(m, body.firstChild);
    setTimeout(function () {
      if (m.parentNode) m.remove();
    }, 4000);
  }

  function renderFeedbackTab(body, type) {
    var session = getSession();
    var titleInput = inputStyle(el("input"));
    titleInput.placeholder = "Brief title";
    var bodyInput = inputStyle(el("textarea"));
    bodyInput.placeholder = "Tell us more…";
    bodyInput.rows = 4;
    bodyInput.style.resize = "vertical";

    body.appendChild(field("Title *", titleInput));
    body.appendChild(field("Details", bodyInput));

    if (!session) {
      var emailInput = inputStyle(el("input"));
      emailInput.type = "email";
      emailInput.placeholder = "you@example.com";
      var nameInput = inputStyle(el("input"));
      nameInput.placeholder = "Your name";
      body.appendChild(field("Your name *", nameInput));
      body.appendChild(field("Email *", emailInput));
    }

    var btnx = submitBtn("Submit");
    body.appendChild(btnx);
    btnx.onclick = function () {
      if (!titleInput.value.trim()) {
        statusMsg(body, "Please add a title.", false);
        return;
      }
      if (!session && !emailInput.value.trim()) {
        statusMsg(body, "Email is required.", false);
        return;
      }
      btnx.disabled = true;
      btnx.textContent = "Sending…";
      var payload = {
        key: key,
        type: type,
        title: titleInput.value.trim(),
        body: bodyInput.value.trim(),
        page_url: location.href,
        email: session ? undefined : emailInput.value.trim(),
        author_name: session ? session.name : nameInput.value.trim(),
      };
      fetch(API + "/submit", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          btnx.disabled = false;
          btnx.textContent = "Submit";
          if (res.ok) {
            statusMsg(body, "Thank you! Your feedback was sent.", true);
            titleInput.value = "";
            bodyInput.value = "";
            if (emailInput) emailInput.value = "";
            if (nameInput) nameInput.value = "";
          } else {
            statusMsg(body, res.error || "Something went wrong.", false);
          }
        })
        .catch(function () {
          btnx.disabled = false;
          btnx.textContent = "Submit";
          statusMsg(body, "Network error. Try again.", false);
        });
    };
  }

  function renderReviewTab(body) {
    var session = getSession();
    // Latest reviews
    fetch(API + "/review?key=" + encodeURIComponent(key))
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (!res || !res.ok) return;
        if (res.total > 0) {
          var stats = el("div", null, null);
          cssText(stats, {
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "14px",
            paddingBottom: "12px",
            borderBottom: "1px solid #222",
          });
          var avg = el("span", null, "⭐ " + (res.average || "—"));
          cssText(avg, { fontSize: "16px", fontWeight: "700" });
          var cnt = el("span", null, res.total + " reviews");
          cssText(cnt, { fontSize: "12px", color: "#888" });
          stats.appendChild(avg);
          stats.appendChild(cnt);
          body.appendChild(stats);

          res.reviews.forEach(function (rv) {
            var card = el("div", null, null);
            cssText(card, {
              padding: "10px 0",
              borderBottom: "1px solid #1a1a1a",
            });
            var stars = "";
            for (var i = 1; i <= 5; i++) {
              stars += i <= rv.rating ? "★" : "☆";
            }
            var head = el("div", null, '<span style="font-weight:600;font-size:12px">' + escapeHtml(rv.author_name) + '</span> <span style="color:' + accentColor() + ';font-size:11px">' + stars + "</span>");
            cssText(head, { display: "flex", justifyContent: "space-between", marginBottom: "3px" });
            var t = el("div", null, escapeHtml(rv.title));
            cssText(t, { fontSize: "12px", fontWeight: "500", marginBottom: "2px" });
            var b = el("div", null, escapeHtml(rv.body.slice(0, 120) + (rv.body.length > 120 ? "…" : "")));
            cssText(b, { fontSize: "11px", color: "#999", lineHeight: "1.4" });
            card.appendChild(head);
            card.appendChild(t);
            card.appendChild(b);
            body.appendChild(card);
          });
        }
        renderReviewForm(body, session);
      })
      .catch(function () {
        renderReviewForm(body, session);
      });
  }

  function renderReviewForm(body, session) {
    var divider = el("div", null, "Write a review");
    cssText(divider, {
      marginTop: "14px",
      marginBottom: "12px",
      fontSize: "13px",
      fontWeight: "600",
      borderTop: "1px solid #222",
      paddingTop: "14px",
    });
    body.appendChild(divider);

    if (!session) {
      var note = el("div", null, "You need to be signed in to leave a review. Sign up in one step at heapspark.com, then come back.");
      cssText(note, { fontSize: "12px", color: "#888", lineHeight: "1.5", padding: "10px", backgroundColor: "#161616", borderRadius: "8px" });
      body.appendChild(note);
      return;
    }

    var stars = [0, 0, 0, 0, 0];
    var starRow = el("div", null, null);
    cssText(starRow, { display: "flex", gap: "4px", marginBottom: "12px" });
    var starEls = [];
    for (var i = 1; i <= 5; i++) {
      (function (idx) {
        var s = el("span", null, "☆");
        cssText(s, { fontSize: "22px", cursor: "pointer", color: "#555" });
        s.onclick = function () {
          stars[0] = idx;
          starEls.forEach(function (e, j) {
            e.textContent = j < idx ? "★" : "☆";
            e.style.color = j < idx ? accentColor() : "#555";
          });
        };
        starEls.push(s);
        starRow.appendChild(s);
      })(i);
    }
    body.appendChild(starRow);

    var titleInput = inputStyle(el("input"));
    titleInput.placeholder = "Review title";
    var bodyInput = inputStyle(el("textarea"));
    bodyInput.placeholder = "Tell us about your experience (min 30 chars)…";
    bodyInput.rows = 4;
    bodyInput.style.resize = "vertical";

    body.appendChild(field("Title *", titleInput));
    body.appendChild(field("Your review *", bodyInput));

    var btnx = submitBtn("Post review");
    body.appendChild(btnx);
    btnx.onclick = function () {
      if (stars[0] < 1) {
        statusMsg(body, "Please select a rating.", false);
        return;
      }
      if (bodyInput.value.trim().length < 30) {
        statusMsg(body, "Review must be at least 30 characters.", false);
        return;
      }
      btnx.disabled = true;
      btnx.textContent = "Posting…";
      fetch(API + "/review", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
        body: JSON.stringify({
          key: key,
          rating: stars[0],
          title: titleInput.value.trim(),
          body: bodyInput.value.trim(),
          author_name: session.name,
          author_avatar_url: session.avatar || null,
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          btnx.disabled = false;
          btnx.textContent = "Post review";
          if (res.ok) {
            statusMsg(body, "Thank you! Your review was posted.", true);
            titleInput.value = "";
            bodyInput.value = "";
          } else {
            statusMsg(body, res.error || "Something went wrong.", false);
          }
        })
        .catch(function () {
          btnx.disabled = false;
          btnx.textContent = "Post review";
          statusMsg(body, "Network error. Try again.", false);
        });
    };
  }

  function escapeHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Init
  function init() {
    loadConfig(function () {
      if (!config) return;
      if (!config.enabled) return;
      renderButton();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Expose a tiny API for the host page to set the session (used on heapspark.com profile pages).
  window.HeapsparkWidget = window.HeapsparkWidget || {};
  window.HeapsparkWidget.setSession = function (token, name, avatar) {
    setSession({ token: token, name: name, avatar: avatar });
  };
  window.HeapsparkWidget.open = function () {
    if (btn) togglePanel();
  };
})();

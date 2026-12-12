/* 《茁苗》職青姊妹小組 — 答案只存本裝置 localStorage（各課用 data-prefix 分開） */
(function () {
  "use strict";

  var PREFIX = (document.body && document.body.getAttribute("data-prefix")) || "zuomiao4:";
  var STORAGE_KEY = PREFIX + "answers";

  function $(id) { return document.getElementById(id); }

  function fieldEls() {
    return Array.prototype.slice.call(document.querySelectorAll("[data-key]"));
  }

  function uniqueFields() {
    var seen = {};
    return fieldEls().filter(function (el) {
      var key = el.getAttribute("data-key");
      if (el.type === "radio") {
        if (seen[key]) return false;
        seen[key] = true;
      }
      return true;
    });
  }

  function showToast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      t.classList.remove("show");
    }, 2200);
  }

  function setFieldValue(el, value) {
    if (el.type === "checkbox") {
      el.checked = value === true || value === "1" || value === "true";
    } else if (el.type === "radio") {
      var group = document.querySelectorAll("[data-key=\"" + el.getAttribute("data-key") + "\"]");
      Array.prototype.forEach.call(group, function (r) {
        r.checked = r.value === value;
      });
    } else if (typeof value === "string") {
      el.value = value;
    }
  }

  function getFieldValue(el) {
    if (el.type === "checkbox") {
      return el.checked ? "1" : "";
    }
    if (el.type === "radio") {
      var checked = document.querySelector("[data-key=\"" + el.getAttribute("data-key") + "\"]:checked");
      return checked ? checked.value : "";
    }
    return el.value;
  }

  function loadAnswers() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      uniqueFields().forEach(function (el) {
        var key = el.getAttribute("data-key");
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          setFieldValue(el, data[key]);
        }
      });
    } catch (e) {
      console.warn("loadAnswers failed", e);
    }
  }

  function collectAnswers() {
    var data = { savedAt: new Date().toISOString() };
    uniqueFields().forEach(function (el) {
      data[el.getAttribute("data-key")] = getFieldValue(el);
    });
    return data;
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collectAnswers()));
      return true;
    } catch (e) {
      return false;
    }
  }

  function saveAnswers() {
    showToast(persist() ? "已儲存到本裝置" : "儲存失敗（本機空間可能不足）");
  }

  function clearAnswers() {
    if (!confirm("確定清除本裝置上這一課的全部答案？")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore */ }
    fieldEls().forEach(function (el) {
      if (el.type === "checkbox" || el.type === "radio") el.checked = false;
      else el.value = "";
    });
    showToast("已清除");
  }


  var COPY_FIELDS = [
    ["open-word", "一個詞形容最近的自己"],
    ["open-note", "一句感恩，或一句困難"],
    ["share-now", "我的近況"],
    ["y2026-1", "回望 2026"],
    ["y2026-2", "同行的人"],
    ["y2026-3", "慢慢明白的一句"],
    ["y2026-4", "用一個詞形容 2026"],
    ["y2026-5", "後來才看見的小事"],
    ["hope-god", "展望｜與神同行"],
    ["hope-work", "展望｜工作"],
    ["hope-family", "展望｜家庭"],
    ["hope-people", "展望｜身邊的人"],
    ["hope-body", "展望｜身心"],
    ["hope-church", "展望｜教會生活"],
    ["hope-other", "展望｜其他範疇"],
    ["song-note", "詩歌中想記下的一句"],
    ["prayer-self", "我自己的代禱事項"]
  ];

  function fieldByKey(key) {
    return document.querySelector('[data-key="' + key + '"]');
  }

  function buildShareText() {
    var lines = ["12月12日｜同行與建立關係", ""];
    var any = false;
    COPY_FIELDS.forEach(function (pair) {
      var el = fieldByKey(pair[0]);
      if (!el) return;
      var value = (el.value || "").trim();
      if (!value) return;
      any = true;
      lines.push(pair[1] + "：");
      lines.push(value);
      lines.push("");
    });
    var prayLines = [];
    for (var i = 1; i <= 5; i++) {
      var nameEl = fieldByKey("pray-name-" + i);
      var itemEl = fieldByKey("pray-item-" + i);
      var name = nameEl ? (nameEl.value || "").trim() : "";
      var item = itemEl ? (itemEl.value || "").trim() : "";
      if (!name && !item) continue;
      prayLines.push((name || "組員") + (item ? "：" + item : ""));
    }
    if (prayLines.length) {
      any = true;
      lines.push("為組員代禱：");
      prayLines.forEach(function (line) { lines.push(line); });
      lines.push("");
    }
    var other = fieldByKey("prayer-other");
    var otherVal = other ? (other.value || "").trim() : "";
    if (otherVal) {
      any = true;
      lines.push("其他記念：");
      lines.push(otherVal);
      lines.push("");
    }
    if (!any) return "";
    return lines.join("\n").trim();
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyShareText() {
    var text = buildShareText();
    if (!text) {
      showToast("還沒有寫下內容");
      return;
    }
    function done(ok) {
      showToast(ok ? "已複製，可以貼到 WhatsApp" : "複製失敗，請直接選取文字");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () {
        done(fallbackCopy(text));
      });
    } else {
      done(fallbackCopy(text));
    }
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, wait);
    };
  }

  var autoSave = debounce(function () {
    persist();
  }, 600);

  function bind() {
    var saveBtn = $("btn-save");
    var clearBtn = $("btn-clear");
    if (saveBtn) saveBtn.addEventListener("click", saveAnswers);
    if (clearBtn) clearBtn.addEventListener("click", clearAnswers);
    var copyBtn = $("btn-copy");
    if (copyBtn) copyBtn.addEventListener("click", copyShareText);

    fieldEls().forEach(function (el) {
      el.addEventListener("input", autoSave);
      el.addEventListener("change", autoSave);
    });

    var chips = Array.prototype.slice.call(document.querySelectorAll(".nav-chips a"));
    if (!chips.length) return;
    var sections = chips.map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    }).filter(Boolean);

    function updateActiveChip() {
      var y = window.scrollY + 90;
      var current = sections[0];
      sections.forEach(function (sec) {
        if (sec.offsetTop <= y) current = sec;
      });
      chips.forEach(function (a) {
        var active = current && a.getAttribute("href") === "#" + current.id;
        a.style.background = active ? "var(--sage-soft)" : "";
        a.style.borderColor = active ? "var(--sage)" : "";
      });
    }

    window.addEventListener("scroll", updateActiveChip, { passive: true });
    updateActiveChip();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      loadAnswers();
      bind();
    });
  } else {
    loadAnswers();
    bind();
  }
})();

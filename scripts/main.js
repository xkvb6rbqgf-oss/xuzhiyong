/* ============================================================
   main.js —— 入场序列、时钟、复制
   纯原生 JS，无依赖。动效只用 transform / opacity。
   ============================================================ */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 入场序列 ----------
     首屏元素带 --d 错峰延迟，由 CSS 读取。
     首屏立即触发（不等滚动），其余由 IntersectionObserver 触发。 */
  function initReveal() {
    const items = Array.from(document.querySelectorAll(".reveal"));
    if (!items.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }

    // 首屏：直接触发，保留 CSS 里的错峰延迟
    const heroItems = items.filter((el) => el.closest(".hero"));
    heroItems.forEach((el) => el.classList.add("is-in"));

    // 其余：滚动进入视口时触发
    const rest = items.filter((el) => !el.closest(".hero"));
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );

    rest.forEach((el) => io.observe(el));

    // 兜底：万一某元素在极短视口下永远进不来，2.5 秒后全部显示
    window.setTimeout(() => {
      rest.forEach((el) => el.classList.add("is-in"));
    }, 2500);
  }

  /* ---------- 2. 厦门时钟 ---------- */
  function initClock() {
    const el = document.getElementById("clock");
    if (!el) return;

    const fmt = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const tick = () => {
      try {
        el.textContent = fmt.format(new Date());
      } catch (e) {
        el.textContent = "";
      }
    };

    tick();
    window.setInterval(tick, 30000);
  }

  /* ---------- 3. 年份 ---------- */
  function initYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- 4. 复制微信 ---------- */
  function initCopy() {
    const btn = document.querySelector("[data-copy]");
    const hint = document.getElementById("copy-hint");
    if (!btn || !hint) return;

    const text = btn.getAttribute("data-copy") || "";

    const done = (msg) => {
      hint.textContent = msg;
      hint.classList.add("is-done");
      window.clearTimeout(done.timer);
      done.timer = window.setTimeout(() => {
        hint.textContent = "";
        hint.classList.remove("is-done");
      }, 2600);
    };

    const fail = () => {
      done("复制失败，请手动截图或搜索微信号");
    };

    btn.addEventListener("click", (ev) => {
      ev.preventDefault();

      const legacy = () => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (e) {
          ok = false;
        }
        document.body.removeChild(ta);
        return ok;
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          () => done("已复制：" + text),
          () => (legacy() ? done("已复制：" + text) : fail())
        );
      } else {
        legacy() ? done("已复制：" + text) : fail();
      }
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initReveal();
    initClock();
    initYear();
    initCopy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

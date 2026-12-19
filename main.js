(() => {
  "use strict";

  const root = document.documentElement;
  const themeKey = "story-realm-theme";
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  const stageData = Object.freeze({
    projects: {
      title: "项目入口",
      desc: "把选题、题材、目标时长与预算放进一个可追踪的运行，G1 选题确认随创建完成。",
      image: "assets/screens/projects.png",
      alt: "项目列表页面：一个已完成的 60 秒单集项目",
      stats: ["6 页工作台", "G1 到 G9"],
    },
    market: {
      title: "市场分析",
      desc: "题材热度、同类爆款拆解与推荐切入点，G2 之前可以打回重来。",
      image: "assets/screens/market.png",
      alt: "市场分析页面：题材热度榜、同类爆款拆解与推荐切入点",
      stats: ["15 积分 / 次", "机判 1 / 1"],
    },
    story: {
      title: "故事与剧本",
      desc: "故事梗概、人物小传、分集大纲与逐场剧本，G3 到 G5 逐门放行。",
      image: "assets/screens/story.png",
      alt: "故事与剧本页面：人物小传、分集大纲和逐场剧本",
      stats: ["4 / 4 场通过", "Mock 数据"],
    },
    board: {
      title: "分镜工作台",
      desc: "剧本被拆成 12 个镜头，38 项判据逐镜机判，全部通过后才能确认 G6。",
      image: "assets/screens/board.png",
      alt: "分镜工作台页面：12 个镜头、60 秒、38 项机判通过",
      stats: ["12 镜", "60 秒", "38 / 38 判据"],
    },
    assets: {
      title: "角色与场景资产",
      desc: "角色三视图、场景与道具版本，引用一致性校验通过后由 G7 放行。",
      image: "assets/screens/assets.png",
      alt: "角色与场景资产页面：角色三视图、场景和道具的 Mock 资产",
      stats: ["3 角色", "4 场景", "7 道具"],
    },
    cost: {
      title: "费用与时间线",
      desc: "报价、样片、全量三段式确认，整数积分与幂等记账，G9 后完成出片。",
      image: "assets/screens/cost.png",
      alt: "费用与运行时间线页面：预算总览、样片与全量出片费用明细",
      stats: ["600 预算", "510 已用", "90 剩余"],
    },
  });
  const stageOrder = ["projects", "market", "story", "board", "assets", "cost"];

  const readTheme = () => (root.dataset.theme === "dark" ? "dark" : "light");

  function syncThemeUI(theme) {
    $$("[data-set-theme]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.setTheme === theme));
    });

    const toggle = $("#theme-toggle");
    if (toggle) {
      const nextLabel = theme === "dark" ? "亮场" : "暗场";
      toggle.textContent = nextLabel;
      toggle.setAttribute("aria-label", `切换为${nextLabel}外观`);
    }

    $$("[data-token]").forEach((element) => {
      const value = getComputedStyle(root).getPropertyValue(`--${element.dataset.token}`).trim();
      element.textContent = value;
    });
  }

  function setTheme(theme, { persist = true } = {}) {
    const next = theme === "dark" ? "dark" : "light";
    root.dataset.theme = next;
    if (persist) {
      try {
        localStorage.setItem(themeKey, next);
      } catch (error) {}
    }
    syncThemeUI(next);
    window.dispatchEvent(new CustomEvent("story-theme-change", { detail: { theme: next } }));
  }

  function initTheme() {
    syncThemeUI(readTheme());

    const toggle = $("#theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        setTheme(readTheme() === "dark" ? "light" : "dark");
      });
    }

    $$("[data-set-theme]").forEach((button) => {
      button.addEventListener("click", () => setTheme(button.dataset.setTheme));
    });
  }

  function initStage() {
    const tabs = $$(".stage-tab");
    const panel = $("#stage-panel");
    const image = $("#stage-image");
    const imageButton = $("#stage-open");
    const zoomButton = $("#stage-zoom");
    const title = $("#stage-page-title");
    const desc = $("#stage-page-desc");
    const stats = $("#stage-stats");
    if (!tabs.length || !panel || !image || !title || !desc || !stats) return;

    let current = tabs.find((tab) => tab.getAttribute("aria-selected") === "true")?.dataset.stage || "board";

    function updateStage(id) {
      const data = stageData[id];
      if (!data) return;
      current = id;
      tabs.forEach((tab) => {
        const selected = tab.dataset.stage === id;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", `stage-tab-${id}`);
      image.src = data.image;
      image.alt = data.alt;
      title.textContent = data.title;
      desc.textContent = data.desc;
      stats.replaceChildren();
      data.stats.forEach((value) => {
        const item = document.createElement("li");
        item.textContent = value;
        stats.append(item);
      });
      if (imageButton) imageButton.setAttribute("aria-label", `放大查看${data.title}截图`);
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => updateStage(tab.dataset.stage));
      tab.addEventListener("keydown", (event) => {
        const currentIndex = tabs.indexOf(tab);
        let targetIndex = null;
        if (event.key === "ArrowRight") targetIndex = (currentIndex + 1) % tabs.length;
        if (event.key === "ArrowLeft") targetIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") targetIndex = 0;
        if (event.key === "End") targetIndex = tabs.length - 1;
        if (targetIndex === null) return;
        event.preventDefault();
        const target = tabs[targetIndex];
        updateStage(target.dataset.stage);
        target.focus();
      });
    });

    updateStage(current);
    stageOrder.forEach((id) => {
      const loader = new Image();
      loader.src = stageData[id].image;
    });

    const openCurrent = (trigger) => {
      if (typeof openLightbox === "function") openLightbox(current, trigger);
    };
    if (imageButton) imageButton.addEventListener("click", () => openCurrent(imageButton));
    if (zoomButton) zoomButton.addEventListener("click", () => openCurrent(zoomButton));
  }

  let openLightbox = null;

  function initLightbox() {
    const dialog = $("#lightbox");
    const image = $("#lightbox-image");
    const title = $("#lightbox-title");
    const desc = $("#lightbox-desc");
    const counter = $("#lightbox-counter");
    if (!dialog || !image || !title || !desc) return;

    let index = 0;
    let trigger = null;

    function render(id) {
      const data = stageData[id];
      if (!data) return;
      index = stageOrder.indexOf(id);
      image.src = data.image;
      image.alt = data.alt;
      title.textContent = data.title;
      desc.textContent = data.desc;
      if (counter) counter.textContent = `${index + 1} / ${stageOrder.length}`;
    }

    function step(direction) {
      const nextIndex = (index + direction + stageOrder.length) % stageOrder.length;
      render(stageOrder[nextIndex]);
    }

    openLightbox = (id, source) => {
      render(id);
      trigger = source || null;
      document.body.classList.add("is-locked");
      if (typeof dialog.showModal === "function") {
        try {
          dialog.showModal();
        } catch (error) {
          dialog.setAttribute("open", "");
        }
      } else {
        dialog.setAttribute("open", "");
      }
    };

    const closeButton = $("#lightbox-close");
    if (closeButton) closeButton.addEventListener("click", () => dialog.close());

    const prev = $("#lightbox-prev");
    const next = $("#lightbox-next");
    if (prev) prev.addEventListener("click", () => step(-1));
    if (next) next.addEventListener("click", () => step(1));

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("is-locked");
      if (trigger) trigger.focus();
      trigger = null;
    });

    document.addEventListener("keydown", (event) => {
      if (!dialog.open) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
    });
  }

  function initTilt() {
    if (prefersReduced.matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    $$("[data-tilt]").forEach((card) => {
      let frame = 0;
      let lastEvent = null;

      const reset = () => {
        card.classList.remove("is-tilting");
        card.style.removeProperty("--tilt-x");
        card.style.removeProperty("--tilt-y");
      };

      card.addEventListener("pointermove", (event) => {
        lastEvent = event;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (!lastEvent) return;
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (lastEvent.clientX - rect.left) / rect.width;
          const ny = (lastEvent.clientY - rect.top) / rect.height;
          card.classList.add("is-tilting");
          card.style.setProperty("--tilt-x", `${(0.5 - ny) * 5}deg`);
          card.style.setProperty("--tilt-y", `${(nx - 0.5) * 6}deg`);
        });
      });

      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
    });
  }

  function initOrbit() {
    const canvas = $("#orbit-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const readout = $("#orbit-readout");
    const buttons = $$(".orbit-buttons [data-orbit]");
    const modules = [
      {
        name: "控制面",
        desc: "7 态状态机、幂等键、预算与事件回放，全部收在同一条账本里。",
      },
      {
        name: "内容运行时",
        desc: "市场、故事、分镜、媒体四个阶段按任务信封进出，默认全 Mock。",
      },
      {
        name: "工作台",
        desc: "六个页面按 G1 到 G9 解锁，结果按运行缓存，刷新后可以继续。",
      },
      {
        name: "媒体网关",
        desc: "FastAPI 上的 Mock 图片 provider，保留接入真实生成服务的边界。",
      },
    ];

    let focused = 0;
    let rotation = 0.35;
    let dragging = false;
    let dragStartX = 0;
    let dragStartRotation = 0;
    let visible = true;
    let frameHandle = 0;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    const reduced = prefersReduced.matches;
    const mono = '600 10px ui-monospace, "Cascadia Code", "SFMono-Regular", Menlo, Consolas, monospace';
    const bodyFont = getComputedStyle(document.body).fontFamily || "sans-serif";

    const readPalette = () => {
      const styles = getComputedStyle(root);
      const read = (name) => styles.getPropertyValue(name).trim();
      return {
        surface: read("--surface"),
        ink: read("--ink"),
        line: read("--line"),
        line2: read("--line-2"),
        accent: read("--accent"),
        accentOn: read("--accent-on"),
        accentSoft: read("--accent-soft"),
      };
    };

    const geometry = () => {
      const rx = Math.min(width * 0.34, 390);
      const ry = Math.min(height * 0.3, rx * 0.4);
      return {
        cx: width / 2,
        cy: height * 0.52,
        rx,
        ry,
      };
    };

    const point = (angle, geo) => {
      const depth = Math.sin(angle);
      const scale = 0.86 + 0.14 * depth;
      return {
        x: geo.cx + Math.cos(angle) * geo.rx * scale,
        y: geo.cy + Math.sin(angle) * geo.ry * scale,
        depth,
        scale,
      };
    };

    function roundedRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function draw() {
      if (!width || !height) return;
      const palette = readPalette();
      const geo = geometry();
      ctx.clearRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(
        geo.cx,
        geo.cy,
        0,
        geo.cx,
        geo.cy,
        Math.min(geo.rx * 0.55, 220),
      );
      glow.addColorStop(0, palette.accentSoft);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(geo.cx, geo.cy, geo.rx * 0.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(geo.cx, geo.cy, geo.rx * 0.62, geo.ry * 0.62, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.line;
      ctx.stroke();

      ctx.beginPath();
      for (let angle = 0; angle <= Math.PI * 2 + 0.02; angle += 0.045) {
        const p = point(angle + rotation, geo);
        if (angle === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.setLineDash([3, 8]);
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = palette.line2;
      ctx.stroke();
      ctx.setLineDash([]);

      const nodes = modules
        .map((module, index) => {
          const angle = rotation + index * (Math.PI / 2);
          return { ...point(angle, geo), index, module, angle };
        })
        .sort((first, second) => first.depth - second.depth);

      nodes.forEach((node) => {
        ctx.beginPath();
        ctx.moveTo(geo.cx, geo.cy);
        ctx.lineTo(node.x, node.y);
        ctx.strokeStyle = node.index === focused ? palette.accent : palette.line;
        ctx.lineWidth = node.index === focused ? 1.5 : 1;
        ctx.globalAlpha = 0.62;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.arc(geo.cx, geo.cy, 49, 0, Math.PI * 2);
      ctx.fillStyle = palette.surface;
      ctx.fill();
      ctx.strokeStyle = palette.line2;
      ctx.lineWidth = 1;
      ctx.stroke();

      const core = ctx.createRadialGradient(geo.cx, geo.cy, 0, geo.cx, geo.cy, 38);
      core.addColorStop(0, palette.accent);
      core.addColorStop(1, palette.accent);
      ctx.beginPath();
      ctx.arc(geo.cx, geo.cy, 37, 0, Math.PI * 2);
      ctx.fillStyle = core;
      ctx.fill();

      ctx.fillStyle = palette.accentOn;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = mono;
      ctx.fillText("STATE", geo.cx, geo.cy - 6);
      ctx.fillText("LEDGER", geo.cx, geo.cy + 8);

      nodes.forEach((node) => {
        const isFocused = node.index === focused;
        const radius = (isFocused ? 11 : 7.5) * node.scale;
        if (isFocused) {
          ctx.save();
          ctx.shadowColor = palette.accent;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
          ctx.fillStyle = palette.accentSoft;
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isFocused ? palette.accent : palette.surface;
        ctx.fill();
        ctx.lineWidth = isFocused ? 2 : 1.25;
        ctx.strokeStyle = isFocused ? palette.accent : palette.line2;
        ctx.stroke();
      });

      if (width >= 540) {
        ctx.font = `600 11px ${bodyFont}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        nodes.forEach((node) => {
          const outX = Math.cos(node.angle);
          const outY = Math.sin(node.angle) * 0.4;
          const length = Math.hypot(outX, outY) || 1;
          const labelX = node.x + (outX / length) * 34;
          const labelY = node.y + (outY / length) * 25;
          const text = node.module.name;
          const labelWidth = ctx.measureText(text).width + 18;
          const labelHeight = 23;
          roundedRect(labelX - labelWidth / 2, labelY - labelHeight / 2, labelWidth, labelHeight, 11.5);
          ctx.fillStyle = node.index === focused ? palette.accentSoft : palette.surface;
          ctx.fill();
          ctx.strokeStyle = node.index === focused ? palette.accent : palette.line2;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = palette.ink;
          ctx.fillText(text, labelX, labelY + 0.5);
        });
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function updateFocus(index) {
      focused = index;
      buttons.forEach((button, buttonIndex) => {
        button.setAttribute("aria-pressed", String(buttonIndex === index));
      });
      if (readout) {
        const title = readout.querySelector("strong");
        const copy = readout.querySelector("span");
        if (title) title.textContent = modules[index].name;
        if (copy) copy.textContent = modules[index].desc;
      }
      draw();
    }

    function frame(time) {
      if (!visible || reduced) {
        frameHandle = 0;
        return;
      }
      if (!dragging) {
        const delta = lastTime ? Math.min(40, time - lastTime) : 16;
        rotation += delta * 0.00011;
      }
      lastTime = time;
      draw();
      frameHandle = requestAnimationFrame(frame);
    }

    function startAnimation() {
      if (reduced || frameHandle) return;
      lastTime = 0;
      frameHandle = requestAnimationFrame(frame);
    }

    function stopAnimation() {
      if (frameHandle) cancelAnimationFrame(frameHandle);
      frameHandle = 0;
    }

    buttons.forEach((button, index) => {
      button.addEventListener("click", () => updateFocus(index));
    });

    if (!reduced) {
      canvas.addEventListener("pointerdown", (event) => {
        dragging = true;
        dragStartX = event.clientX;
        dragStartRotation = rotation;
        if (typeof canvas.setPointerCapture === "function") {
          try {
            canvas.setPointerCapture(event.pointerId);
          } catch (error) {}
        }
      });
      canvas.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        rotation = dragStartRotation + (event.clientX - dragStartX) * 0.009;
        draw();
      });
      const stopDragging = () => {
        dragging = false;
      };
      canvas.addEventListener("pointerup", stopDragging);
      canvas.addEventListener("pointercancel", stopDragging);
      canvas.addEventListener("pointerleave", stopDragging);
    }

    window.addEventListener("story-theme-change", draw);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    if ("IntersectionObserver" in window) {
      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) {
            if (reduced) draw();
            else startAnimation();
          } else {
            stopAnimation();
          }
        },
        { threshold: 0.08 },
      );
      intersectionObserver.observe(canvas);
    }

    updateFocus(0);
    requestAnimationFrame(() => {
      resize();
      if (!reduced) startAnimation();
    });
  }

  function initReveal() {
    const elements = $$(".reveal");
    if (!elements.length) return;
    if (prefersReduced.matches || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, revealObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.12 },
    );
    elements.forEach((element) => observer.observe(element));
  }

  function initMenu() {
    const toggle = $("#menu-toggle");
    const nav = $("#primary-nav");
    if (!toggle || !nav) return;

    const close = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "菜单";
      toggle.setAttribute("aria-label", "打开导航菜单");
    };

    toggle.addEventListener("click", () => {
      const isOpen = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.textContent = isOpen ? "关闭" : "菜单";
      toggle.setAttribute("aria-label", isOpen ? "关闭导航菜单" : "打开导航菜单");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      close();
    });

    const desktop = window.matchMedia("(min-width: 961px)");
    const resetOnDesktop = () => {
      if (desktop.matches) close();
    };
    if (typeof desktop.addEventListener === "function") desktop.addEventListener("change", resetOnDesktop);
    else if (typeof desktop.addListener === "function") desktop.addListener(resetOnDesktop);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {}
    }

    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    document.body.append(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {}
    field.remove();
    return copied;
  }

  function initCopy() {
    $$(".copy-btn").forEach((button) => {
      button.addEventListener("click", async () => {
        const target = document.getElementById(button.dataset.copyTarget || "");
        if (!target) return;
        const copied = await copyText(target.textContent.replace(/\s+$/, ""));
        button.textContent = copied ? "已复制" : "复制失败";
        if (copied) button.dataset.state = "copied";
        else delete button.dataset.state;
        window.setTimeout(() => {
          button.textContent = "复制";
          delete button.dataset.state;
        }, 1600);
      });
    });
  }

  function safe(name, callback) {
    try {
      callback();
    } catch (error) {
      console.error(`[story-realm] ${name} failed`, error);
    }
  }

  function init() {
    safe("theme", initTheme);
    safe("stage", initStage);
    safe("lightbox", initLightbox);
    safe("tilt", initTilt);
    safe("orbit", initOrbit);
    safe("reveal", initReveal);
    safe("menu", initMenu);
    safe("copy", initCopy);
    window.__storyRealmReady = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

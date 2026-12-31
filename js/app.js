(function () {
  const view = document.getElementById("view");
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menuBtn");
  const lightbox = document.getElementById("lightbox");
  const lightboxMedia = document.getElementById("lightboxMedia");
  const lightboxName = document.getElementById("lightboxName");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const closeBtn = document.getElementById("closeBtn");

  const galleries = window.OBS.galleries;
  const homePhotos = [
    {
      src: "Observatory Astronomical Instrumentation/Meteor camera_Main Dome_Auxiliary Observatory.jpg",
      caption: "유성 카메라와 주 돔, 보조 천문대",
      wide: true
    },
    {
      src: "Observatory Astronomical Instrumentation/Main dome.jpg",
      caption: "주 돔 천문대"
    },
    {
      src: "Observatory Astronomical Instrumentation/Auxiliary Observatory.jpg",
      caption: "보조 천문대"
    },
    {
      src: "Observatory Astronomical Instrumentation/Dome System.png",
      caption: "돔 시뮬레이터 관제 화면"
    },
    {
      src: "Observatory Astronomical Instrumentation/CDK20OTA-ASADDM100-CCD-Spectrometer.webp",
      caption: "주 돔 CDK20 망원경과 냉각 CCD",
      feature: true
    },
    {
      src: "Observatory Astronomical Instrumentation/LHires III.png",
      caption: "Lhires III 분광기 교정 자료",
      atlas: true
    }
  ];

  const phases = [
    { id: "new-moon", en: "New Moon", ko: "삭" },
    { id: "waxing-crescent", en: "Waxing Crescent", ko: "초승달" },
    { id: "first-quarter", en: "First Quarter", ko: "상현달" },
    { id: "waxing-gibbous", en: "Waxing Gibbous", ko: "상현망간달" },
    { id: "full-moon", en: "Full Moon", ko: "망" },
    { id: "waning-gibbous", en: "Waning Gibbous", ko: "하현망간달" },
    { id: "third-quarter", en: "Third Quarter", ko: "하현달" },
    { id: "waning-crescent", en: "Waning Crescent", ko: "그믐달" }
  ];

  const pages = {
    instrumentation: { title: "세종과학고 천문대 시스템", en: "Observatory Astronomical Instrumentation", gallery: "instrumentation" },
    sun: { title: "태양", en: "Sun", gallery: "sun" },
    planets: { title: "행성·소행성·혜성", en: "Planets Asteroids Comets", gallery: "planets" },
    "meteor-monitor": { title: "유성체 감시 카메라", en: "Meteor monitoring system", gallery: "meteor-monitor" },
    "meteor-results": { title: "관측 성과", en: "Observation achievements", gallery: "meteor-results" },
    constellations: { title: "별자리", en: "Constellations", gallery: "constellations" },
    clusters: { title: "성단", en: "star clusters", gallery: "clusters" },
    nebulae: { title: "성운", en: "Nebulae", gallery: "nebulae" },
    extragalactic: { title: "은하 밖 천체", en: "Extragalactic Objects", gallery: "extragalactic" }
  };

  let currentItems = [];
  let currentIndex = 0;

  function encodePath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }

  function firstThumb(key) {
    const item = (galleries[key] || [])[0];
    if (!item) return "";
    return item.thumb || item.display || item.src;
  }

  function parseHash() {
    const raw = (location.hash || "#/").replace(/^#/, "");
    const parts = raw.split("/").filter(Boolean);
    return parts;
  }

  const navGroups = {
    solar: {
      routes: ["solar", "sun", "moon", "planets"],
      items: [
        { href: "#/sun", label: "Sun" },
        { href: "#/moon", label: "Moon" },
        { href: "#/planets", label: "Planets Asteroids Comets" }
      ]
    },
    meteor: {
      routes: ["meteor", "meteor-monitor", "meteor-results"],
      items: [
        { href: "#/meteor-monitor", label: "유성체 감시 카메라(Meteor monitoring system)" },
        { href: "#/meteor-results", label: "관측 성과(Observation achievements)" }
      ]
    },
    milky: {
      routes: ["milky", "constellations", "clusters", "nebulae"],
      items: [
        { href: "#/constellations", label: "별자리(Constellations)" },
        { href: "#/clusters", label: "성단(star clusters)" },
        { href: "#/nebulae", label: "성운(Nebulae)" }
      ]
    }
  };

  function groupForRoute(route) {
    return Object.keys(navGroups).find((key) => navGroups[key].routes.indexOf(route) !== -1) || "";
  }

  function setActiveNav(route) {
    const group = groupForRoute(route);
    nav.querySelectorAll(".nav-main a").forEach((link) => {
      const href = link.getAttribute("href");
      const active = href === "#/" + route
        || (route === "" && href === "#/")
        || (group && href === "#/" + group);
      link.classList.toggle("active", active);
    });
    const sub = document.getElementById("navSub");
    if (!sub) return;
    if (!group) {
      sub.hidden = true;
      sub.innerHTML = "";
      return;
    }
    sub.hidden = false;
    sub.innerHTML = navGroups[group].items.map((item) => {
      const active = item.href === "#/" + route || (route === "moon" && item.href === "#/moon");
      return `<a href="${item.href}" class="${active ? "active" : ""}">${item.label}</a>`;
    }).join("");
  }

  function renderNav() {
    nav.innerHTML = `
      <div class="nav-main">
        <a href="#/">홈</a>
        <a href="#/instrumentation">세종과학고 천문대 시스템</a>
        <a href="#/solar">태양계(Solar system)</a>
        <a href="#/meteor">유성 관측 시스템(All-sky meteor camera)</a>
        <a href="#/milky">우리은하(Milky Way)</a>
        <a href="#/extragalactic">은하 밖 천체(Extragalactic Objects)</a>
      </div>
      <div class="nav-sub" id="navSub" hidden></div>
    `;
  }

  function iconButton(item, index) {
    const media = item.kind === "video"
      ? `<video src="${encodePath(item.src)}" muted preload="metadata"></video>`
      : `<img src="${encodePath(item.thumb || item.display)}" alt="${item.file}">`;
    return `<button class="icon-card" type="button" data-index="${index}">${media}<span>${item.file}</span></button>`;
  }

  function bindIcons(items) {
    currentItems = items;
    view.querySelectorAll(".icon-card").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(Number(btn.dataset.index)));
    });
  }

  function renderHome() {
    view.innerHTML = `
      <section class="hero">
        <img src="${encodePath(homePhotos[0].src)}" alt="세종과학고 천문대 옥상">
        <div class="hero-copy">
          <h1>세종과학고 천문대</h1>
          <p>세종대왕의 천문학적 성과를 이어, 학생들이 우주를 직접 관측하고 탐구합니다.</p>
        </div>
      </section>
      <section class="intro">
        <p>세종천문대는 혼천의·간의·앙부일구 등 정밀한 천문 의기를 제작하고 그레고리력보다 140년 앞선 독자적인 역법서 『칠정산』을 편찬한 세종대왕의 위대한 천문학적 성과를 계승합니다.</p>
        <p>천문학적 호기심과 과학적 탐구 역량을 키우기 위해 설립된 세종천문대는 세종과학고 학생들에게 실질적인 관측 및 연구 기회를 제공합니다. 안시 관측, 천체 사진 촬영, 분광 관측을 위한 장비를 갖추고, 태양계에서부터 우리은하의 별과 성운, 그리고 머나먼 은하밖 공간까지 모든 스케일의 우주와 학생들을 연결합니다.</p>
        <p>세종대왕의 선구적 탐구 정신을 이어받아, 학생들은 이곳에서 진리 탐구의 기쁨을 배우고 미래 사회를 위한 인류 봉사를 실천해 나갑니다.</p>
      </section>
      <section class="home-grid">
        ${homePhotos.map((photo) => `
          <figure class="home-card${photo.wide ? " wide" : ""}${photo.atlas ? " atlas" : ""}${photo.feature ? " feature" : ""}">
            <img src="${encodePath(photo.src)}" alt="${photo.caption}">
            <figcaption>${photo.caption}</figcaption>
          </figure>
        `).join("")}
      </section>
    `;
  }

  function renderSection(title, en, links) {
    view.innerHTML = `
      <header class="page-head">
        <h1>${title}</h1>
        <p>${en}</p>
      </header>
      <section class="section-grid">
        ${links.map((link) => `
          <a class="section-card" href="${link.href}">
            <img src="${encodePath(link.image)}" alt="">
            <strong>${link.title}</strong>
            <small>${link.en}</small>
          </a>
        `).join("")}
      </section>
    `;
  }

  function renderGallery(title, en, items, backHref) {
    view.innerHTML = `
      ${backHref ? `<a class="back-link" href="${backHref}">이전 목록</a>` : ""}
      <header class="page-head">
        <h1>${title}</h1>
        <p>${en}</p>
      </header>
      ${items.length ? `<section class="icon-grid">${items.map(iconButton).join("")}</section>` : `<p class="empty">이 항목에 등록된 사진이 아직 없습니다.</p>`}
    `;
    bindIcons(items);
  }

  function renderMoon() {
    view.innerHTML = `
      <header class="page-head">
        <h1>달</h1>
        <p>Moon · Phases of the Moon</p>
      </header>
      <section class="phase-grid">
        ${phases.map((phase) => {
          const count = galleries.moon.filter((item) => item.phase === phase.id).length;
          return `
            <a class="phase-card" href="#/moon/${phase.id}">
              <img src="site-media/phases/${phase.id}.png?v=2" alt="${phase.en}">
              <strong>${phase.ko}</strong>
              <small>${phase.en} · ${count}장</small>
            </a>
          `;
        }).join("")}
      </section>
    `;
  }

  function render() {
    const parts = parseHash();
    const route = parts[0] || "";
    closeLightbox();
    const keepMenu = window.matchMedia("(max-width: 860px)").matches
      && (route === "solar" || route === "meteor" || route === "milky");
    nav.classList.toggle("open", keepMenu);
    menuBtn.setAttribute("aria-expanded", keepMenu ? "true" : "false");
    setActiveNav(route);

    if (!route) {
      renderHome();
      return;
    }
    if (route === "solar") {
      renderSection("태양계", "Solar system", [
        { href: "#/sun", title: "태양", en: "Sun", image: firstThumb("sun") },
        { href: "#/moon", title: "달", en: "Moon", image: "site-media/phases/full-moon.png" },
        { href: "#/planets", title: "행성·소행성·혜성", en: "Planets Asteroids Comets", image: firstThumb("planets") }
      ]);
      return;
    }
    if (route === "meteor") {
      renderSection("유성 관측 시스템", "All-sky meteor camera", [
        { href: "#/meteor-monitor", title: "유성체 감시 카메라", en: "Meteor monitoring system", image: firstThumb("meteor-monitor") },
        { href: "#/meteor-results", title: "관측 성과", en: "Observation achievements", image: firstThumb("meteor-results") }
      ]);
      return;
    }
    if (route === "milky") {
      renderSection("우리은하", "Milky Way", [
        { href: "#/constellations", title: "별자리", en: "Constellations", image: firstThumb("constellations") },
        { href: "#/clusters", title: "성단", en: "star clusters", image: firstThumb("clusters") },
        { href: "#/nebulae", title: "성운", en: "Nebulae", image: firstThumb("nebulae") }
      ]);
      return;
    }
    if (route === "moon" && !parts[1]) {
      renderMoon();
      return;
    }
    if (route === "moon" && parts[1]) {
      const phase = phases.find((item) => item.id === parts[1]);
      if (!phase) {
        renderMoon();
        return;
      }
      const items = galleries.moon.filter((item) => item.phase === phase.id);
      renderGallery(phase.ko, phase.en, items, "#/moon");
      return;
    }
    if (pages[route]) {
      const page = pages[route];
      renderGallery(page.title, page.en, galleries[page.gallery] || []);
      return;
    }
    renderHome();
  }

  function openLightbox(index) {
    currentIndex = index;
    const item = currentItems[currentIndex];
    if (!item) return;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (item.kind === "video") {
      lightboxMedia.innerHTML = `<video src="${encodePath(item.src)}" controls autoplay></video>`;
    } else {
      const showSrc = item.kind === "gif" ? item.src : (item.display || item.src);
      lightboxMedia.innerHTML = `<img src="${encodePath(showSrc)}" alt="${item.file}">`;
    }
    lightboxName.textContent = item.file;
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= currentItems.length - 1;
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxMedia.innerHTML = "";
    document.body.style.overflow = "";
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) openLightbox(currentIndex - 1);
  });
  nextBtn.addEventListener("click", () => {
    if (currentIndex < currentItems.length - 1) openLightbox(currentIndex + 1);
  });
  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft" && currentIndex > 0) openLightbox(currentIndex - 1);
    if (event.key === "ArrowRight" && currentIndex < currentItems.length - 1) openLightbox(currentIndex + 1);
  });
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  window.addEventListener("hashchange", render);

  renderNav();
  render();
})();

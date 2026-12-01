const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

const safeURL = (value = "") => {
  const url = String(value).trim();
  const isLocalAsset = /^assets\/[a-zA-Z0-9._/-]+$/.test(url) && !url.split("/").includes("..");
  return /^(https?:\/\/|mailto:|tel:)/i.test(url) || isLocalAsset ? escapeHTML(url) : "#";
};

const personValue = (person, key) => {
  document.querySelectorAll(`[data-person="${key}"]`).forEach((element) => {
    element.textContent = person[key] || "";
  });
};

function renderShared(data) {
  Object.keys(data.person).forEach((key) => personValue(data.person, key));
  document.querySelectorAll('[data-contact="email"]').forEach((link) => {
    link.href = safeURL(`mailto:${data.person.email}`);
    if (link.dataset.contactText === "email") link.textContent = data.person.email;
  });
  document.querySelectorAll("#current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
}

function renderSocials(socials = []) {
  document.querySelectorAll(".social-links").forEach((container) => {
    container.innerHTML = socials.map(({ label, url }) =>
      `<a class="social-link" href="${safeURL(url)}" target="_blank" rel="noreferrer">${escapeHTML(label)} <span aria-hidden="true">↗</span></a>`
    ).join("");
  });
}

function renderHighlights(highlights = []) {
  const container = document.querySelector("#hero-highlights");
  if (!container) return;
  container.innerHTML = highlights.map((highlight) =>
    `<span>${escapeHTML(highlight)}</span>`
  ).join("");
}

function renderExperiences(experiences = []) {
  const container = document.querySelector("#experience-list");
  if (!container) return;
  container.innerHTML = experiences.map((item) => `
    <article class="experience-card">
      <div class="experience-date">${escapeHTML(item.period)}<span>${escapeHTML(item.location)}</span></div>
      <div class="experience-main">
        <div class="experience-title"><h3>${escapeHTML(item.role)}</h3><span>${escapeHTML(item.company)}</span></div>
        <p>${escapeHTML(item.description)}</p>
        <div class="tag-list">${(item.tags || []).map((tag) => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
      </div>
      <span class="card-arrow" aria-hidden="true">↗</span>
    </article>
  `).join("");
}

function projectCard(project) {
  const detailURL = `projeto.html?slug=${encodeURIComponent(project.slug)}`;
  return `
    <article class="project-card">
      <a class="project-image-link" href="${detailURL}" aria-label="Ver detalhes de ${escapeHTML(project.name)}">
        <img class="project-image" src="${safeURL(project.image)}" alt="${escapeHTML(project.imageAlt)}" loading="lazy">
        <span class="image-index">${escapeHTML(project.year)}</span>
        <span class="image-open" aria-hidden="true">↗</span>
      </a>
      <div class="project-card-content">
        <div class="project-meta"><span>${escapeHTML(projectCategories(project).map(escapeHTML).join(" · "))}</span><span>${escapeHTML(project.year)}</span></div>
        <h3><a href="${detailURL}">${escapeHTML(project.name)}</a></h3>
        <p>${escapeHTML(project.description)}</p>
        <div class="project-card-bottom">
          <a class="button project-action" href="${detailURL}">Detalhes do projeto <span aria-hidden="true">↗</span></a>
          <a class="repo-link" href="${safeURL(project.demoUrl)}" target="_blank" rel="noreferrer">Abrir projeto externo <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>`;
}

function featuredProjectCard(project) {
  const detailURL = `projeto.html?slug=${encodeURIComponent(project.slug)}`;
  const technologies = (project.technologies || []).slice(0, 4);
  return `
    <article class="project-featured">
      <a class="project-featured-image" href="${detailURL}" aria-label="Ver estudo de caso de ${escapeHTML(project.name)}">
        <img src="${safeURL(project.image)}" alt="${escapeHTML(project.imageAlt)}">
        <span class="featured-label">PROJETO EM DESTAQUE</span>
      </a>
      <div class="project-featured-content">
        <p class="eyebrow">${escapeHTML(projectCategories(project).map(escapeHTML).join(" · "))} <span aria-hidden="true">·</span> ${escapeHTML(project.year)}</p>
        <h3>${escapeHTML(project.name)}</h3>
        <p class="featured-description">${escapeHTML(project.description)}</p>
        <div class="tag-list">${technologies.map((technology) => `<span>${escapeHTML(technology)}</span>`).join("")}</div>
        <div class="project-featured-actions">
          <a class="button" href="${detailURL}">Detalhes do projeto <span aria-hidden="true">↗</span></a>
          <a class="repo-link" href="${safeURL(project.demoUrl)}" target="_blank" rel="noreferrer">Abrir projeto externo <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>`;
}

function projectCategories(project) {
  return Array.isArray(project.category) ? project.category : [project.category];
}

function renderProjects(projects = []) {
  const filters = document.querySelector("#project-filters");
  const grid = document.querySelector("#project-grid");
  if (!filters || !grid) return;
  const categories = ["Todos", ...new Set(projects.flatMap(projectCategories))];
  filters.innerHTML = categories.map((category, index) =>
    `<button class="filter-button${index === 0 ? " is-active" : ""}" type="button" aria-pressed="${index === 0}" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`
  ).join("");
  const drawProjects = (category) => {
    const visible = category === "Todos" ? projects : projects.filter((project) => projectCategories(project).includes(category));
    const featured = visible.find((project) => project.featured === true);
    const remaining = visible.filter((project) => project !== featured);
    grid.innerHTML = `${featured ? featuredProjectCard(featured) : ""}${remaining.map(projectCard).join("")}`;
  };
  drawProjects("Todos");
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    filters.querySelectorAll(".filter-button").forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle("is-active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    drawProjects(button.dataset.category);
  });
}

function renderEducation(education = []) {
  const container = document.querySelector("#education-grid");
  if (!container) return;
  container.innerHTML = education.map((item, index) => `
    <article class="education-card">
      <div class="education-card-top"><span>${escapeHTML(item.type)}</span><span>0${index + 1}</span></div>
      <div><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.institution)}</p></div>
      <div class="education-card-bottom"><span>${escapeHTML(item.period)}</span><span>${escapeHTML(item.detail)}</span></div>
    </article>
  `).join("");
}

function renderSkills(skills = []) {
  const container = document.querySelector("#skills-grid");
  if (!container) return;
  container.innerHTML = skills.map((group) => `
    <div class="skill-group">
      <h3>${escapeHTML(group.category)}</h3>
      <ul>${group.items.map((skill) => `<li>${escapeHTML(skill)}</li>`).join("")}</ul>
    </div>
  `).join("");
}

function renderProjectDetail(project) {
  const main = document.querySelector("#project-detail");
  if (!main) return;
  if (!project) {
    main.innerHTML = `<section class="not-found section-shell"><p class="eyebrow">404 — PROJETO NÃO ENCONTRADO</p><h1>Este projeto não existe<span class="accent">.</span></h1><a class="button" href="index.html#projetos">Voltar aos projetos ↗</a></section>`;
    document.title = "Projeto não encontrado — Portfólio";
    return;
  }
  document.title = `${project.name} — Portfólio`;
  const flowCards = project.flows.map((flow) => `
    <article class="detail-card flow-card">
      <h3>${escapeHTML(flow.title)}</h3>
      <ol class="flow-steps">${flow.steps.map((step, index) =>
        `<li><span class="flow-number">0${index + 1}</span><span>${escapeHTML(step)}</span></li>`
      ).join("")}</ol>
    </article>
  `).join("");
  const facts = [
    { label: "Meu papel", value: project.role },
    { label: "Período", value: project.period || project.year },
    { label: "Principal resultado", value: project.outcome }
  ].filter((fact) => fact.value);

  main.innerHTML = `
    <section class="project-hero section-shell">
      <a class="back-link" href="index.html#projetos">← Todos os projetos</a>
      <div class="project-detail-heading">
        <div><p class="eyebrow">${escapeHTML(project.category)} · ${escapeHTML(project.year)}</p><h1>${escapeHTML(project.name)}<span class="accent">.</span></h1></div>
        <p>${escapeHTML(project.description)}</p>
      </div>
      ${facts.length ? `<div class="project-facts">${facts.map((fact) => `
        <div class="project-fact"><span>${escapeHTML(fact.label)}</span><strong>${escapeHTML(fact.value)}</strong></div>
      `).join("")}</div>` : ""}
      <img class="project-cover" src="${safeURL(project.image)}" alt="${escapeHTML(project.imageAlt)}">
      <div class="project-links">
        <a class="button" href="${safeURL(project.demoUrl)}" target="_blank" rel="noreferrer">Acessar projeto <span aria-hidden="true">↗</span></a>
        <a class="text-link" href="${safeURL(project.repoUrl)}" target="_blank" rel="noreferrer">Ver repositório <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <section class="detail-section section-shell">
      <div class="detail-section-heading"><p class="eyebrow">01 — POR QUE EXISTE</p><h2>Objetivos<span class="accent">.</span></h2></div>
      <div class="objectives-grid">${project.objectives.map((objective, index) =>
        `<article class="objective-card"><span>0${index + 1}</span><p>${escapeHTML(objective)}</p></article>`
      ).join("")}</div>
    </section>
    <section class="detail-section section-shell">
      <div class="detail-section-heading"><p class="eyebrow">02 — COMO FOI CONSTRUÍDO</p><h2>Por dentro<span class="accent">.</span></h2></div>
      <div class="detail-card-grid">
        <article class="detail-card"><div class="detail-card-heading"><span class="detail-icon">⌘</span><h3>Tecnologias</h3></div><div class="technology-list">${project.technologies.map((technology) => `<span>${escapeHTML(technology)}</span>`).join("")}</div></article>
        <article class="detail-card decisions-card"><div class="detail-card-heading"><span class="detail-icon">✳</span><h3>Decisões</h3></div><div class="decision-list">${project.decisions.map((decision) => `<div><h4>${escapeHTML(decision.title)}</h4><p>${escapeHTML(decision.description)}</p></div>`).join("")}</div></article>
        <article class="detail-card apis-card"><div class="detail-card-heading"><span class="detail-icon">⌁</span><h3>APIs & integrações</h3></div><div class="api-list">${project.apis.map((api) => `<div><span class="api-method">${escapeHTML(api.method)}</span><h4>${escapeHTML(api.name)}</h4><p>${escapeHTML(api.description)}</p></div>`).join("")}</div></article>
      </div>
    </section>
    <section class="detail-section section-shell">
      <div class="detail-section-heading"><p class="eyebrow">03 — CAMINHOS DA EXPERIÊNCIA</p><h2>Fluxos<span class="accent">.</span></h2><p class="section-intro">Etapas principais representadas em sequência.</p></div>
      <div class="flow-grid">${flowCards}</div>
    </section>
    <section class="detail-section section-shell">
      <div class="detail-section-heading"><p class="eyebrow">04 — PARA QUEM E COMO</p><h2>Casos de uso<span class="accent">.</span></h2></div>
      <div class="use-case-list">${project.useCases.map((useCase, index) => `
        <article class="use-case-row"><span class="use-case-number">0${index + 1}</span><div><span class="eyebrow">${escapeHTML(useCase.actor)}</span><h3>${escapeHTML(useCase.action)}</h3></div><p>${escapeHTML(useCase.result)}</p><span class="card-arrow" aria-hidden="true">↗</span></article>
      `).join("")}</div>
    </section>
    <section class="detail-cta section-shell"><p class="eyebrow">MAIS IDEIAS EM CONSTRUÇÃO</p><h2>Vamos criar algo<br><span>interessante?</span></h2><a class="contact-button" href="index.html#contato">Entre em contato ↗</a></section>
  `;
}

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.setAttribute("aria-label", expanded ? "Abrir navegação" : "Fechar navegação");
    nav.classList.toggle("is-open", !expanded);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir navegação");
      nav.classList.remove("is-open");
    }
  });
}

async function init() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error(`Não foi possível carregar data.json (${response.status}).`);
    const data = await response.json();
    renderShared(data);
    renderSocials(data.person.socials);
    if (document.body.dataset.page === "project") {
      const slug = new URLSearchParams(window.location.search).get("slug");
      renderProjectDetail(data.projects.find((project) => project.slug === slug));
    } else {
      renderExperiences(data.experiences);
      renderHighlights(data.person.highlights);
      renderProjects(data.projects);
      renderEducation(data.education);
      renderSkills(data.skills);
    }
    setupMenu();
  } catch (error) {
    console.error("Erro ao iniciar o portfólio:", error);
    const message = document.querySelector("#load-error");
    if (message) {
      message.hidden = false;
      message.textContent = "Não foi possível carregar o conteúdo. Inicie o site com um servidor local (consulte o README).";
    }
  }
}

init();

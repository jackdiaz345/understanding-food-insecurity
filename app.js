const concepts = {
  policy: {
    title: "Economic policy",
    number: "01 / The framework",
    body: "Choices about regulation, public investment, and social support shape who has bargaining power and which communities get resources. Since the late twentieth century, deregulation, privatization, and reduced public intervention have often expanded the influence of large firms and investors.",
    question: "Who benefits—and who carries the risk—when public needs are left to markets?",
    visual: ["rules", "markets", "power"],
    label: "POLICY"
  },
  consolidation: {
    title: "Corporate consolidation",
    number: "02 / Market structure",
    body: "Mergers and acquisitions can put a larger share of a market in fewer hands. Large grocery companies may gain purchasing leverage and control over distribution, while suppliers and smaller competitors have fewer alternatives.",
    question: "How might fewer choices for businesses affect choices for shoppers?",
    visual: ["mergers", "scale", "power"],
    label: "MARKETS"
  },
  local: {
    title: "Local businesses",
    number: "03 / The neighborhood",
    body: "Independent grocers often have less buying power, financing, and distribution reach than national chains. Closures can remove jobs and convenient food options, especially for residents who cannot easily travel to another store.",
    question: "What does a neighborhood lose when its food providers close?",
    visual: ["stores", "jobs", "place"],
    label: "LOCAL"
  },
  access: {
    title: "Food access",
    number: "04 / Geography & affordability",
    body: "Access depends on more than distance. Household budgets, transportation, work schedules, disability, and the availability of nutritious options all affect whether food can be reached and afforded.",
    question: "Is there a realistic, affordable way for everyone to get to healthy food?",
    visual: ["distance", "cost", "transit"],
    label: "ACCESS"
  },
  history: {
    title: "Structural racism",
    number: "05 / Historical context",
    body: "Redlining and segregation restricted housing, lending, and investment opportunities for many Black and minority communities. Their effects on wealth and neighborhood resources can persist, shaping access to grocery stores and other essentials today.",
    question: "How can past policy continue to shape a community’s options now?",
    visual: ["housing", "wealth", "place"],
    label: "HISTORY"
  }
};

const mapDetails = {
  policy: ["Neoliberal economic policies", "Deregulation, privatization, and reduced public intervention change how markets are governed and where public resources go. These shifts can increase the influence of large companies, though outcomes vary by policy and place."],
  consolidation: ["Corporate consolidation", "When companies merge or acquire competitors, market share can concentrate. Large firms may gain leverage over suppliers, distribution, and local competition."],
  local: ["Decline of local businesses", "Independent grocers can struggle to compete with large chains’ wholesale prices, logistics, and financial resources. Closures can weaken local economies and reduce nearby food options."],
  deserts: ["Food deserts", "Some communities have limited geographic access to affordable, nutritious food. A store closing can make this worse, particularly where transit is limited. The term is debated; some researchers prefer “low access” or “food apartheid” to emphasize policy and power."],
  insecurity: ["Food insecurity", "Households experience food insecurity when they lack consistent access to enough food for an active, healthy life. Affordability, income, housing costs, and public support matter alongside geography."]
};

const conceptTabs = [...document.querySelectorAll(".concept-tab")];
const conceptPanel = document.querySelector("#concept-panel");

function selectConcept(tab) {
  const concept = concepts[tab.dataset.concept];
  if (!concept) return;
  conceptTabs.forEach((item) => {
    const active = item === tab;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  });
  conceptPanel.setAttribute("aria-labelledby", tab.id);
  conceptPanel.innerHTML = `
    <div class="concept-visual visual-policy" aria-hidden="true">
      <span class="visual-chip chip-one">${concept.visual[0]}</span>
      <span class="visual-chip chip-two">${concept.visual[1]}</span>
      <span class="visual-chip chip-three">${concept.visual[2]}</span>
      <span class="visual-path"></span><span class="visual-center">${concept.label}</span>
    </div>
    <div class="concept-copy">
      <p class="eyebrow">${concept.number}</p>
      <h3>${concept.title}</h3>
      <p>${concept.body}</p>
      <p class="concept-question"><span aria-hidden="true">?</span> ${concept.question}</p>
    </div>`;
}

conceptTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectConcept(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0
      : event.key === "End" ? conceptTabs.length - 1
      : (index + (event.key === "ArrowDown" ? 1 : -1) + conceptTabs.length) % conceptTabs.length;
    conceptTabs[next].focus();
    selectConcept(conceptTabs[next]);
  });
});

const detailTitle = document.querySelector("#map-detail-title");
const detailText = document.querySelector("#map-detail-text");
const mapNodes = [...document.querySelectorAll(".map-node")];
mapNodes.forEach((node) => {
  node.addEventListener("click", () => {
    const detail = mapDetails[node.dataset.map];
    if (!detail) return;
    mapNodes.forEach((item) => item.classList.toggle("is-selected", item === node));
    detailTitle.textContent = detail[0];
    detailText.textContent = detail[1];
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNav.classList.toggle("is-open", !isOpen);
});
primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

const chapterIds = ["definition", "economy", "food-deserts", "systems", "history", "solutions"];
const visited = new Set(JSON.parse(localStorage.getItem("food-insecurity-progress") || "[]"));
const progressCount = document.querySelector("#progress-count");
const progressBar = document.querySelector("#progress-bar");

function updateProgress() {
  const count = chapterIds.filter((id) => visited.has(id)).length;
  progressCount.textContent = `${count} / ${chapterIds.length}`;
  progressBar.style.width = `${(count / chapterIds.length) * 100}%`;
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visited.add(entry.target.dataset.chapter);
    });
    localStorage.setItem("food-insecurity-progress", JSON.stringify([...visited]));
    updateProgress();
  }, { threshold: 0.25 });
  chapterIds.forEach((id) => {
    const section = document.querySelector(`[data-chapter="${id}"]`);
    if (section) observer.observe(section);
  });
} else {
  chapterIds.forEach((id) => {
    const section = document.querySelector(`[data-chapter="${id}"]`);
    if (section && section.getBoundingClientRect().top < window.innerHeight) visited.add(id);
  });
}
updateProgress();

document.querySelector("#reset-progress").addEventListener("click", () => {
  visited.clear();
  localStorage.removeItem("food-insecurity-progress");
  updateProgress();
});

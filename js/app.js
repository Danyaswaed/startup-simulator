const steps = [
  "intro-step",
  "step-idea",
  "step-audience",
  "step-budget",
  "result-step",
];
let currentStep = 0;

const progressBar = document.getElementById("progress-bar");
const progressLabel = document.getElementById("progress-label");
const backBtn = document.getElementById("backBtn");

const stepLabels = {
  0: "Intro",
  1: "Step 1/3: Idea",
  2: "Step 2/3: Audience",
  3: "Step 3/3: Budget",
  4: "Result",
};

function setSelected(containerSelector, selectedButton) {
  document.querySelectorAll(`${containerSelector} .options button`).forEach((b) => {
    b.classList.toggle("selected", b === selectedButton);
  });
}

function updateNav() {
  if (!backBtn) return;
  const shouldShow = currentStep > 0 && currentStep < steps.length;
  backBtn.style.visibility = shouldShow ? "visible" : "hidden";
  backBtn.disabled = currentStep === 0;
}

// Show step
function showStep(index) {
  steps.forEach((id) => document.getElementById(id).classList.remove("active"));
  document.getElementById(steps[index]).classList.add("active");
  if (progressBar) {
    progressBar.style.width = (index / (steps.length - 1)) * 100 + "%";
  }
  currentStep = index;

  if (progressLabel) progressLabel.textContent = stepLabels[index] || "";
  updateNav();
}

// Start button
const startBtn = document.getElementById("startBtn");
if (startBtn) startBtn.addEventListener("click", () => showStep(1));

// Back button
if (backBtn) {
  backBtn.addEventListener("click", () => {
    const nextIndex = Math.max(0, currentStep - 1);
    showStep(nextIndex);
  });
}

// Step 1
document.querySelectorAll("#step-idea .options button").forEach((btn) => {
  btn.addEventListener("click", () => {
    startupState.idea = btn.dataset.value;
    setSelected("#step-idea", btn);
    showStep(2);
  });
});

// Step 2
document.querySelectorAll("#step-audience .options button").forEach((btn) => {
  btn.addEventListener("click", () => {
    startupState.audience = btn.dataset.value;
    setSelected("#step-audience", btn);
    showStep(3);
  });
});

// Step 3
document.querySelectorAll("#step-budget .options button").forEach((btn) => {
  btn.addEventListener("click", () => {
    startupState.budget = btn.dataset.value;
    setSelected("#step-budget", btn);
    showResult();
    showStep(4);
  });
});

// Restart
const restartBtn = document.getElementById("restartBtn");
if (restartBtn)
  restartBtn.addEventListener("click", () => {
  startupState.idea = null;
  startupState.audience = null;
  startupState.budget = null;

  document.querySelectorAll(".options button").forEach((b) => {
    b.classList.remove("selected");
  });

  showStep(0);
  });

// Calculate & show result
function showResult() {
  const resultDiv = document.getElementById("result-content");
  if (!resultDiv) return;

  const idea = startupState.idea;
  const audience = startupState.audience;
  const budget = startupState.budget;

  const idealAudiences = rules.ideaAudience[idea] || [];
  const isMatch = idealAudiences.includes(audience);

  // Score out of 10
  // - Idea/Audience fit: 0..6
  // - Budget: 1..3 (existing)
  // - Execution bonus: 0..1
  let score = 0;
  score += isMatch ? 6 : 2;
  score += rules.budgetScore[budget] || 0;
  score += budget === "high" || isMatch ? 1 : 0;
  score = Math.max(0, Math.min(10, score));

  let verdict = "";
  if (score <= 4) verdict = "Needs more planning.";
  else if (score <= 6) verdict = "Decent foundation — refine your strategy.";
  else if (score <= 8) verdict = "Strong potential — good path forward.";
  else verdict = "Excellent setup — high chance of success if executed well.";

  const tips = [];
  if (!isMatch) {
    tips.push(
      `Your idea typically fits best with: ${idealAudiences.join(", ") || "(no data)"}. Consider adjusting your target audience or positioning.`
    );
  } else {
    tips.push("Your idea and target audience are a strong match. Double down on clear messaging and distribution.");
  }

  if (budget === "low") {
    tips.push("With a low budget, focus on a narrow MVP, organic growth channels, and fast iteration cycles.");
  } else if (budget === "medium") {
    tips.push("With a medium budget, invest in validation (ads/landing pages) and a polished MVP before scaling.");
  } else if (budget === "high") {
    tips.push("With a high budget, avoid overspending early—set milestones, measure CAC/LTV, and scale only after product-market fit.");
  }

  resultDiv.innerHTML = `
        <p><strong>Idea:</strong> ${idea}</p>
        <p><strong>Audience:</strong> ${audience}</p>
        <p><strong>Budget:</strong> ${budget}</p>
        <p><strong>Score:</strong> ${score}/10</p>
        <p>${verdict}</p>
        <div>
          <p><strong>Tips:</strong></p>
          <ul>
            ${tips.map((t) => `<li>${t}</li>`).join("")}
          </ul>
        </div>
    `;
}

// Smooth scroll for nav links
function setActiveSection(sectionId) {
  if (!sectionId) return;
  document.querySelectorAll(".section").forEach((s) => {
    s.classList.toggle("active", s.id === sectionId);
  });

  document.querySelectorAll(".nav-link").forEach((a) => {
    const href = a.getAttribute("href");
    const isActive = href === `#${sectionId}`;
    a.classList.toggle("active-link", isActive);
    if (isActive) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function scrollToSection(sectionId) {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top, behavior: "smooth" });
}

function routeFromHash() {
  const sectionId = (window.location.hash || "#home").replace("#", "");
  setActiveSection(sectionId);
}

// Handle all in-page links (nav + CTA buttons)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    const sectionId = href.replace("#", "");
    const target = document.getElementById(sectionId);
    if (!target) return;

    e.preventDefault();
    history.pushState(null, "", href);
    setActiveSection(sectionId);
    scrollToSection(sectionId);

    if (sectionId === "simulation") showStep(0);
  });
});

window.addEventListener("hashchange", () => {
  routeFromHash();
});

routeFromHash();
showStep(0);

const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");

function setContactStatus(type, message) {
  if (!contactStatus) return;
  contactStatus.classList.remove("success", "error");
  if (type) contactStatus.classList.add(type);
  contactStatus.textContent = message || "";
}

function isValidEmail(value) {
  const email = String(value || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = contactForm.name?.value?.trim();
    const email = contactForm.email?.value?.trim();
    const message = contactForm.message?.value?.trim();

    if (!name) {
      setContactStatus("error", "Please enter your name.");
      document.getElementById("contactName")?.focus();
      return;
    }

    if (!email || !isValidEmail(email)) {
      setContactStatus("error", "Please enter a valid email address.");
      document.getElementById("contactEmail")?.focus();
      return;
    }

    if (!message || message.length < 10) {
      setContactStatus("error", "Please write a message (at least 10 characters).");
      document.getElementById("contactMessage")?.focus();
      return;
    }

    setContactStatus("success", "Message sent! Thanks — I’ll reply soon.");
    contactForm.reset();

    window.setTimeout(() => {
      setContactStatus(null, "");
    }, 4000);
  });
}

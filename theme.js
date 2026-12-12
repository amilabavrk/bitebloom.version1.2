// =====================================================
// Tomorrow's Plate – look & animations (all pages)
// 1. Student look (colourful, playful) or busy look (calm, clean)
// 2. Sections slide in softly when you scroll to them
// 3. The menu shows where you are on the page
// 4. Confetti when you switch to the student look 🎉
//
// If the visitor's device is set to "reduce motion",
// Tomorrow's Plate keeps everything still (no moving animations).
// =====================================================

const THEME_KEY = "tomorrows-plate-user-type";   // same key as in script.js


// ---------- 0. Move saved data from our old name (runs once) ----------
// The site used to be called "BiteBloom". Plans and choices saved
// under the old name are copied to the new name, so nothing is lost.
(function moveOldSavedData() {
  const OLD = "bitebloom-";          // old prefix
  const NEW = "tomorrows-plate-";    // new prefix

  ["user-type", "meal-plan", "online-recipes"].forEach(function(name) {
    let value = localStorage.getItem(OLD + name);
    if (value === null) {
      return;
    }
    if (localStorage.getItem(NEW + name) === null) {
      // the check result of online recipes was renamed, too
      value = value.split('"' + "bitebloomCheck" + '"').join('"plateCheck"');
      localStorage.setItem(NEW + name, value);
    }
    localStorage.removeItem(OLD + name);
  });

  // The online catalogue is only a copy – it is simply loaded again
  localStorage.removeItem(OLD + "online-catalog");
})();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// ---------- 1. Student or busy look ----------

function getSavedUserType() {
  return localStorage.getItem(THEME_KEY) ||
         localStorage.getItem("studybites-user-type");
}

// Puts the class theme-student or theme-busy on <body>.
// style.css does the rest.
function applyTheme(type, celebrate) {
  document.body.classList.toggle("theme-student", type === "student");
  document.body.classList.toggle("theme-busy", type === "busy");

  // Highlight the right button in the small 🎓 / ⏰ switch
  document.querySelectorAll(".mode-switch button").forEach(function(button) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === type));
  });

  if (celebrate && type === "student") {
    throwConfetti();
  }
}

// The small 🎓 / ⏰ switch in the menu (on every page)
document.querySelectorAll(".mode-switch button").forEach(function(button) {
  button.addEventListener("click", function() {
    const type = button.dataset.mode;

    // On the homepage, script.js also updates the big buttons and message
    if (typeof selectUserType === "function" && document.getElementById("user-message")) {
      selectUserType(type, true);
    } else {
      localStorage.setItem(THEME_KEY, type);
      applyTheme(type, true);
    }
  });
});

applyTheme(getSavedUserType(), false);


// ---------- 2. Sections slide in when you scroll ----------

function setUpReveal() {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    return;   // everything simply stays visible
  }

  const items = document.querySelectorAll(
    "main > section, .jump-bar, .cta-banner, .recipe-page > *"
  );

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);   // only animate once
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -60px 0px" });
  // threshold 0: a section counts as soon as its top edge is on screen.
  // (A percentage would never be reached by very tall sections,
  //  e.g. a long recipe list – they would stay invisible.)

  items.forEach(function(item) {
    item.classList.add("reveal");
    observer.observe(item);
  });
}

setUpReveal();


// ---------- 3. Menu shows where you are ----------

function setUpActiveMenu() {
  if (!("IntersectionObserver" in window)) {
    return;
  }

  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) {
        return;
      }
      const id = entry.target.id;
      document.querySelectorAll(".nav-links a, .jump-link").forEach(function(link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });   // the section in the middle of the screen

  sections.forEach(function(section) {
    observer.observe(section);
  });
}

setUpActiveMenu();


// ---------- 4. Confetti 🎉 ----------

function throwConfetti() {
  if (reduceMotion) {
    return;
  }

  const emojis = ["🎉", "🍕", "🥑", "🍓", "🌱", "✨", "🍜", "🥕", "🎓", "🍋"];
  const box = document.createElement("div");
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 28; i++) {
    const piece = document.createElement("span");
    piece.textContent = emojis[i % emojis.length];
    // Random direction, distance and spin for each piece
    piece.style.setProperty("--x", (Math.random() * 100 - 50) + "vw");
    piece.style.setProperty("--y", (Math.random() * 60 + 30) + "vh");
    piece.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
    piece.style.animationDelay = (Math.random() * 0.2) + "s";
    box.appendChild(piece);
  }

  document.body.appendChild(box);
  setTimeout(function() { box.remove(); }, 1800);
}

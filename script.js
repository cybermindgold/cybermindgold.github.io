// Thème clair ou sombre
const racine = document.documentElement;
document.querySelector(".theme").addEventListener("click", () => {
  racine.dataset.theme = racine.dataset.theme === "clair" ? "sombre" : "clair";
  try { localStorage.setItem("theme", racine.dataset.theme); } catch {}
});

// Menu sur téléphone
const ouvrir = document.querySelector(".ouvrir");
const liens = document.getElementById("liens");

function basculerMenu(ouvert) {
  liens.classList.toggle("ouvert", ouvert);
  ouvrir.setAttribute("aria-expanded", ouvert);
}
ouvrir.addEventListener("click", () => basculerMenu(!liens.classList.contains("ouvert")));
liens.addEventListener("click", (e) => { if (e.target.closest("a")) basculerMenu(false); });

// Vidéos des projets : mettre data-video="fichier.mp4" sur un bouton suffit
const lecteur = document.getElementById("lecteur");
const video = lecteur.querySelector("video");
document.querySelectorAll("[data-video]").forEach((bouton) =>
  bouton.addEventListener("click", () => {
    video.src = bouton.dataset.video;
    lecteur.showModal();
    video.play().catch(() => {}); // si le navigateur bloque la lecture, les commandes restent visibles
  })
);
lecteur.addEventListener("close", () => video.pause());

// Attestations et photos agrandies
const visionneuse = document.getElementById("visionneuse");
const grande = visionneuse.querySelector("img");
document.querySelectorAll("[data-image]").forEach((bouton) =>
  bouton.addEventListener("click", () => {
    grande.src = bouton.dataset.image;
    grande.alt = bouton.querySelector("img").alt || bouton.getAttribute("aria-label");
    visionneuse.showModal();
  })
);

// Un clic en dehors ferme la fenêtre
[lecteur, visionneuse].forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

// Barre de lecture et rubrique active dans le menu
const rubriques = [...liens.querySelectorAll('a[href^="#"]')].map((lien) => [lien, document.querySelector(lien.hash)]);
let prevu = false;

function suivre() {
  prevu = false;
  const total = racine.scrollHeight - innerHeight;
  racine.style.setProperty("--lu", total > 0 ? Math.min(1, scrollY / total) : 0);
  const active = rubriques.filter(([, s]) => s.getBoundingClientRect().top < innerHeight * 0.4).pop();
  rubriques.forEach((r) => r[0].classList.toggle("ici", r === active));
}
function demander() { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } }
addEventListener("scroll", demander, { passive: true });
addEventListener("resize", demander);
suivre();

// Les blocs situés plus bas apparaissent en arrivant à l'écran
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const veilleur = new IntersectionObserver((entrees) => entrees.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    veilleur.unobserve(target);
    target.classList.add("arrive");
    target.classList.remove("attente");
    setTimeout(() => target.classList.remove("arrive"), 800); // rend la main aux effets de survol
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("main h2, .carte, .bloc, .affiches .agrandir, .postes-grille > div, .moyen").forEach((bloc) => {
    if (bloc.getBoundingClientRect().top < innerHeight) return;
    bloc.classList.add("attente");
    veilleur.observe(bloc);
  });
}

// ===== Edit your details here =====
const LINKS = { github: "https://github.com/Asma-Artan7", linkedin: "", email: "asmaartan779@gmail.com" }; // e.g. email: "you@example.com"
const PROJECTS = [
  { title:"MyDiary — Personal Diary Application", cat:"application", text:"A personal diary application designed to help users create, manage, organize, and revisit their daily journal entries. It provides features for personal organization and recording everyday memories.", tech:"JavaScript, Node.js, MongoDB", img:"mydiary", live:null, code:"https://github.com/Asma-Artan7/My-Diary" },
  { title:"KAYD — Digital Library Management System", cat:"management", text:"A digital library management project focused on organizing library resources, managing book information, and improving access to digital library records.", tech:"To be updated according to the final implementation", img:"kayd", live:null, code:"https://github.com/Asma-Artan7/KAYD" }
];
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

// Buttons only become links when a real URL is provided; null hides the button
const link = (url, label, cls="btn alt") => url === null ? "" : url ? `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}</a>` : `<span>${label}: coming soon</span>`;
$("#list").innerHTML = PROJECTS.map(p => `<article class="project" data-c="${p.cat}"><img src="images/projects/${p.img}.svg" alt="${p.title} thumbnail"><div><h3>${p.title}</h3><p>${p.text}</p><p>Category: ${p.cat}</p><p>Built with: ${p.tech}</p><div class="row">${link(p.live,"Live demo")}${link(p.code,"GitHub")}</div></div></article>`).join("");
$$("[data-link]").forEach(a => { const k=a.dataset.link, v=LINKS[k]; if(v) a.href = k==="email" ? "mailto:"+v : v; else a.title="Add this link in js/script.js"; });

$$("#filters button").forEach(b => b.onclick = () => {
  $$("#filters button").forEach(x => x.setAttribute("aria-pressed", x===b));
  $$(".project").forEach(p => p.hidden = b.dataset.f!=="all" && p.dataset.c!==b.dataset.f);
});

// Theme (remembered when the browser allows it)
try { if(localStorage.theme==="light") document.documentElement.classList.add("light"); } catch(e){}
$("#theme").onclick = () => { const l=document.documentElement.classList.toggle("light"); try{localStorage.theme=l?"light":"dark"}catch(e){} };

// Mobile menu
const toggle = open => { $("#nav").classList.toggle("open",open); $("#menu").setAttribute("aria-expanded",open); };
$("#menu").onclick = () => toggle(!$("#nav").classList.contains("open"));
$$("#nav a").forEach(a => a.onclick = () => toggle(false));

// Active navigation and scroll reveal
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && $$("#nav a").forEach(a => a.classList.toggle("on", a.hash==="#"+e.target.id))), {rootMargin:"-45% 0px -50%"});
const reveal = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("show")));
document.documentElement.classList.add("js");
$$("section").forEach(s => { spy.observe(s); s.classList.add("reveal"); reveal.observe(s); });

// Certificate preview
$$(".cert").forEach(c => c.onclick = () => { const img = $("#modal img"); img.src = c.dataset.img; img.alt = c.dataset.alt; $("#modal").showModal(); });
$("#close").onclick = () => $("#modal").close();

// Contact form opens the visitor's email app
$("#form").onsubmit = e => {
  e.preventDefault();
  if(!LINKS.email){ $("#status").textContent="No email address is set yet, so nothing was sent."; return; }
  const d = Object.fromEntries(new FormData(e.target));
  location.href = `mailto:${LINKS.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.message+"\n\n"+d.name+" ("+d.email+")")}`;
  $("#status").textContent="Opening your email app. Press send there to deliver the message.";
};
$("#year").textContent = new Date().getFullYear();
window.lucide && lucide.createIcons();

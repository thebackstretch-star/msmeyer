/* Navigation shared by every AP CSP Unit 6 page: tabs at the top, Back/Next at the bottom.
   To add a page: add one line to PAGES (in class order), then put
   <script src="unit-nav.js"></script> right after <body> on the new page.
   sub:true marks a practice that belongs to the lesson above it. */
(function(){
  var HOME = "../../ap-csp.html";
  var PAGES = [
    {file:"review-escape-room-locked-in-the-arcade.html", tab:"Before Lists: Escape Room", title:"Locked in the Arcade Escape Room"},
    {file:"lesson-1-lists-and-abstraction.html", tab:"Lesson 1", title:"Lesson 1: Lists and Abstraction"},
    {file:"practice-1-data-abstraction.html", tab:"Lesson 1 Practice", title:"Practice: Lists and Data Abstraction", sub:true}
  ];

  var name = location.pathname.split("/").pop().replace(/\.html$/, "");
  var here = PAGES.findIndex(function(p){ return p.file.replace(/\.html$/, "") === name; });

  var css = document.createElement("style");
  css.textContent =
    ".un{font-family:'Atkinson Hyperlegible','Segoe UI',system-ui,sans-serif;font-size:16px;line-height:1.3;max-width:1120px;margin:0 auto}" +
    ".un a{box-sizing:border-box;text-decoration:none;color:#17203a;background:#fff;border:1px solid #d3d9e6;border-radius:10px}" +
    ".un a:hover{border-color:#c62828}" +
    ".un a:focus-visible{outline:3px solid #ffd166;outline-offset:2px}" +
    ".un-top{display:flex;flex-wrap:wrap;gap:8px;padding:16px 0}" +
    ".un-top a{padding:9px 14px;font-weight:700}" +
    ".un-top a[aria-current]{background:#c62828;border-color:#c62828;color:#fff}" +
    ".un-end{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:24px 0 40px}" +
    ".un-end a{padding:12px 16px;font-weight:700}" +
    ".un-end small{display:block;font-size:14px;font-weight:400;color:#56607b}" +
    ".un-end .next{grid-column:2;text-align:right}" +
    "body:has(>.wrap) .un{max-width:1040px}" +
    "@media (max-width:600px){.un-top a{padding:8px 11px;font-size:15px}.un-end a{padding:10px 12px}}" +
    "@media print{.un{display:none}}";
  document.head.appendChild(css);

  function link(href, cls){
    var a = document.createElement("a");
    a.href = href;
    if(cls) a.className = cls;
    return a;
  }
  function bar(cls, label){
    var n = document.createElement("nav");
    n.className = "un " + cls;
    n.setAttribute("aria-label", label);
    return n;
  }

  var top = bar("un-top", "Unit 6 pages");
  var home = link(HOME); home.textContent = "AP CSP Home"; top.appendChild(home);
  PAGES.forEach(function(p, i){
    var a = link(p.file);
    a.textContent = p.tab;
    if(i === here) a.setAttribute("aria-current", "page");
    top.appendChild(a);
  });
  document.body.insertBefore(top, document.body.firstChild);

  document.addEventListener("DOMContentLoaded", function(){
    if(here < 0) return;
    var end = bar("un-end", "Back and next");
    function step(p, cls, word){
      var a = link(p.file, cls), s = document.createElement("small");
      s.textContent = word;
      a.appendChild(s);
      a.appendChild(document.createTextNode(p.title));
      end.appendChild(a);
    }
    if(PAGES[here-1]) step(PAGES[here-1], "back-link", "← Back");
    if(PAGES[here+1]) step(PAGES[here+1], "next", "Next →");
    document.body.appendChild(end);
  });
})();

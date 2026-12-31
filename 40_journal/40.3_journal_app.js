(async () => {
  const app = document.getElementById("app"), nav = document.getElementById("catNav");
  const isVi = (navigator.language || "en").toLowerCase().startsWith("vi");
  document.getElementById("mDate").textContent = new Date().toLocaleDateString(isVi ? "vi-VN" : "en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" });
  const raw = await (await fetch("/40_journal/40.2_articles.json?v=" + Date.now())).json();
  const items = raw.map(a => { const d = (!isVi && a.en) ? a.en : a; return { ...a, ...d }; });
  let curCat = "ALL";
  const cats = ["ALL", ...new Set(items.map(x => x.category))];
  function renderNav(){ nav.innerHTML = cats.map(c => '<a class="'+(curCat===c?"active":"")+'" data-c="'+c+'">'+(c==="ALL"?(isVi?"Trang nhất":"Front Page"):c)+'</a>').join(""); nav.querySelectorAll("a").forEach(el => el.onclick = () => { curCat = el.dataset.c; history.replaceState(null,"",location.pathname); renderFront(); }); }
  function openStory(id){
    const a = items.find(x => x.id === id) || items[0];
    app.innerHTML = '<article class="reader"><a class="back-btn" id="bk">← '+(isVi?"Quay lại Trang nhất":"Back to Front Page")+'</a><div class="kicker">'+a.category+'</div><h1>'+a.title+'</h1><div class="byline">'+a.date+' · Editorial Desk</div><img src="'+a.cover+'" alt=""><p><strong>'+a.summary+'</strong></p>'+a.body.map(p => '<p>'+p+'</p>').join("")+'</article>';
    document.getElementById("bk").onclick = () => { history.replaceState(null,"",location.pathname); renderFront(); };
    window.scrollTo(0,0);
  }
  function renderFront(){
    renderNav();
    const arr = curCat === "ALL" ? items : items.filter(x => x.category === curCat);
    const h = arr[0]; if (!h) return;
    app.innerHTML = '<section class="hero"><img src="'+h.cover+'" alt="" data-id="'+h.id+'"><div><div class="kicker">'+h.category+'</div><h2 data-id="'+h.id+'">'+h.title+'</h2><p class="lead">'+h.summary+'</p><div class="byline">'+h.date+' · '+(isVi?"Đọc tiếp →":"Continue reading →")+'</div></div></section><section class="grid">'+arr.slice(1).map(x => '<div class="card" data-id="'+x.id+'"><img src="'+x.cover+'" alt=""><div class="kicker">'+x.category+'</div><h3>'+x.title+'</h3><p class="lead" style="font-size:14px">'+x.summary+'</p><div class="byline">'+x.date+'</div></div>').join("")+'</section>';
    app.querySelectorAll("[data-id]").forEach(el => el.onclick = () => { location.hash = "story-" + el.dataset.id; openStory(el.dataset.id); });
  }
  if (location.hash.startsWith("#story-")) openStory(location.hash.replace("#story-","")); else renderFront();
})();
const API = "https://public-api.wordpress.com/rest/v1.1/sites/203151799";
const postsEl = document.getElementById("posts");
const statusEl = document.getElementById("status");
const categoriesEl = document.getElementById("categories");
const feedTitle = document.getElementById("feedTitle");
const loadMoreBtn = document.getElementById("loadMore");
const dialog = document.getElementById("articleDialog");
const articleContent = document.getElementById("articleContent");
const searchInput = document.getElementById("searchInput");
let currentCategory = "all", page = 1, busy = false, hasMore = true;
let deferredInstall = null, allLoadedPosts = [], searchTerm = "";
document.getElementById("year").textContent = new Date().getFullYear();

function cleanText(html="") {
  const d=document.createElement("div"); d.innerHTML=html;
  return (d.textContent || d.innerText || "").replace(/\s+/g," ").trim();
}
function dateLabel(date) {
  const d=new Date(date);
  return isNaN(d) ? "" : d.toLocaleDateString("en-GH",{day:"numeric",month:"short",year:"numeric"});
}
function safeImage(url) { return url || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900&q=80"; }

function applyTheme(theme) {
  document.documentElement.dataset.theme=theme;
  localStorage.setItem("ni-theme",theme);
  document.getElementById("themeBtn").textContent=theme==="dark" ? "☀" : "☾";
}
applyTheme(localStorage.getItem("ni-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
document.getElementById("themeBtn").addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));

async function loadCategories() {
  try {
    const r=await fetch(`${API}/categories?number=50&hierarchical=false`);
    if(!r.ok) throw new Error("Categories unavailable");
    const data=await r.json();
    (data.categories||[]).filter(c=>c.post_count>0).forEach(c=>{
      const b=document.createElement("button");
      b.className="chip"; b.textContent=c.name; b.dataset.category=c.slug;
      b.addEventListener("click",()=>chooseCategory(c.slug,c.name));
      categoriesEl.appendChild(b);
    });
  } catch(e) { console.warn("Category list unavailable",e); }
}
function chooseCategory(slug,name) {
  currentCategory=slug; page=1; hasMore=true; allLoadedPosts=[];
  [...categoriesEl.querySelectorAll(".chip")].forEach(b=>b.classList.toggle("active",b.dataset.category===slug));
  feedTitle.textContent=slug==="all"?"Latest stories":name;
  loadPosts(true);
}
async function loadPosts(reset=false) {
  if(busy || (!hasMore && !reset)) return;
  busy=true;
  if(reset) { postsEl.innerHTML=""; allLoadedPosts=[]; statusEl.textContent="Loading stories…"; page=1; }
  loadMoreBtn.hidden=true;
  try {
    let url=`${API}/posts?number=12&page=${page}&order_by=date&order=DESC`;
    if(currentCategory!=="all") url+=`&category=${encodeURIComponent(currentCategory)}`;
    const response=await fetch(url);
    if(!response.ok) throw new Error(`WordPress returned ${response.status}`);
    const data=await response.json(), posts=data.posts||[];
    allLoadedPosts.push(...posts);
    if(reset && posts.length===0) statusEl.textContent="No stories found in this category yet.";
    else statusEl.textContent="";
    page++; hasMore=posts.length===12;
    renderVisiblePosts();
    loadMoreBtn.hidden=!hasMore;
  } catch(err) {
    statusEl.textContent="We couldn't load stories just now. Check your connection and try again.";
    console.error(err);
  } finally { busy=false; }
}
function renderVisiblePosts() {
  postsEl.innerHTML="";
  const term=searchTerm.toLowerCase();
  const matches=allLoadedPosts.filter(p=>!term || (cleanText(p.title)+" "+cleanText(p.excerpt)+" "+Object.values(p.categories||{}).map(c=>c.name).join(" ")).toLowerCase().includes(term));
  if(!matches.length && allLoadedPosts.length) statusEl.textContent="No matching stories. Try another search.";
  else if(matches.length) statusEl.textContent="";
  matches.forEach(renderPost);
}
function renderPost(post) {
  const card=document.createElement("article"); card.className="post-card";
  const image=document.createElement("img"); image.className="post-image"; image.loading="lazy";
  image.src=safeImage(post.featured_image); image.alt=cleanText(post.title);
  const body=document.createElement("div"); body.className="post-body";
  const cat=(post.categories && Object.values(post.categories)[0]?.name)||"News";
  const meta=document.createElement("div"); meta.className="post-meta"; meta.textContent=`${cat} • ${dateLabel(post.date)}`;
  const h=document.createElement("h3"); h.textContent=cleanText(post.title);
  const p=document.createElement("p"); const excerpt=cleanText(post.excerpt); p.textContent=excerpt.slice(0,145)+(excerpt.length>145?"…":"");
  const actions=document.createElement("div"); actions.className="card-actions";
  const link=document.createElement("button"); link.className="read-link"; link.textContent="Read story →";
  link.addEventListener("click",()=>openArticle(post));
  const share=document.createElement("button"); share.className="share-link"; share.textContent="Share";
  share.addEventListener("click",()=>sharePost(post));
  actions.append(link,share); body.append(meta,h,p,actions); card.append(image,body); postsEl.appendChild(card);
}
function sharePost(post) {
  const title=cleanText(post.title), url=post.URL || location.href;
  if(navigator.share) navigator.share({title,text:title,url}).catch(()=>{});
  else window.open(`https://wa.me/?text=${encodeURIComponent(title+" "+url)}`,"_blank","noopener");
}
async function openArticle(post) {
  articleContent.innerHTML='<div class="article-inner"><p>Loading article…</p></div>';
  dialog.showModal();
  try {
    const r=await fetch(`${API}/posts/${post.ID}`);
    const data=await r.json(), p=data.post||post;
    const inner=document.createElement("div"); inner.className="article-inner";
    if(p.featured_image){const img=document.createElement("img");img.src=p.featured_image;img.alt=cleanText(p.title);inner.appendChild(img);}
    const date=document.createElement("div"); date.className="article-date"; date.textContent=dateLabel(p.date);
    const h=document.createElement("h1"); h.textContent=cleanText(p.title);
    const content=document.createElement("div"); content.className="article-text"; content.innerHTML=p.content||p.excerpt||"";
    const source=document.createElement("a"); source.className="article-source"; source.href=p.URL||post.URL; source.target="_blank"; source.rel="noopener"; source.textContent="Open original article on National Issues ↗";
    const share=document.createElement("button"); share.className="article-share"; share.textContent="Share this story"; share.addEventListener("click",()=>sharePost(p));
    inner.append(date,h,content,share,source); articleContent.replaceChildren(inner);
  } catch(e) {
    articleContent.innerHTML=`<div class="article-inner"><h2>${cleanText(post.title)}</h2><p>Unable to load the full article. Please try again.</p><a class="article-source" href="${post.URL}" target="_blank" rel="noopener">Read on National Issues ↗</a></div>`;
  }
}
document.getElementById("closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
document.getElementById("refreshBtn").addEventListener("click",()=>loadPosts(true));
loadMoreBtn.addEventListener("click",()=>loadPosts(false));
document.querySelector('[data-category="all"]').addEventListener("click",()=>chooseCategory("all","Latest"));
searchInput.addEventListener("input",()=>{searchTerm=searchInput.value.trim();renderVisiblePosts();});
document.getElementById("clearSearch").addEventListener("click",()=>{searchInput.value="";searchTerm="";renderVisiblePosts();searchInput.focus();});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;document.getElementById("installBtn").hidden=false;});
document.getElementById("installBtn").addEventListener("click",async()=>{
  if(!deferredInstall){alert("In Chrome, open the browser menu and choose Install app or Add to Home screen.");return;}
  deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall=null;
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(console.warn);
loadCategories().finally(()=>loadPosts(true));
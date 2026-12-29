
function esc(s){
  return String(s??'').replace(/[&<>"']/g,c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function showFeaturedBillboard(){
  const grid=document.querySelector('#works-grid');
  if(!grid)return;

  grid.innerHTML=`
    <article class="work-card">
      <img
        src="https://raw.githubusercontent.com/zzohreband-afk/tablosazi-erfan/main/billboard.jpg"
        alt="اجرای پروژه بیلبورد تبلیغاتی برای یک ارگان دولتی">
      <b>اجرای بیلبورد تبلیغاتی</b>
      <p>اجرای پروژه بیلبورد تبلیغاتی برای یک ارگان دولتی.</p>
    </article>
  `;
}

async function loadWorks(){
  try{
    const r=await fetch('/api/works');
    if(!r.ok){
      showFeaturedBillboard();
      return;
    }

    const a=await r.json();

    if(!Array.isArray(a)||!a.length){
      showFeaturedBillboard();
      return;
    }

    document.querySelector('#works-grid').innerHTML=a.map(w=>`
      <article class="work-card">
        <img src="/api/image/${encodeURIComponent(w.id)}" alt="${esc(w.title)}">
        <b>${esc(w.title)}</b>
        <p>${esc(w.description||'')}</p>
      </article>
    `).join('');
  }catch(e){
    showFeaturedBillboard();
  }
}

loadWorks();

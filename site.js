
function esc(s){
  return String(s??'').replace(/[&<>"']/g,c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

function showFeaturedWorks(){
  const grid=document.querySelector('#works-grid');
  if(!grid)return;

  grid.innerHTML=`
    <article class="work-card">
      <img src="https://raw.githubusercontent.com/zzohreband-afk/tablosazi-erfan/main/billboard.jpg"
           alt="بیلبورد تبلیغاتی">
      <b>اجرای بیلبورد تبلیغاتی</b>
      <p>اجرای پروژه بیلبورد تبلیغاتی برای یک ارگان دولتی.</p>
    </article>

    <article class="work-card">
      <img src="https://raw.githubusercontent.com/zzohreband-afk/tablosazi-erfan/main/sign.jpg"
           alt="تابلو تبلیغاتی">
      <b>اجرای تابلو تبلیغاتی</b>
      <p>اجرای پروژه تابلو تبلیغاتی.</p>
    </article>

    <article class="work-card">
      <img src="https://raw.githubusercontent.com/zzohreband-afk/tablosazi-erfan/main/billboard-babaei.jpg"
           alt="بیلبورد بزرگراه شهید بابایی">
      <b>اجرای بیلبورد در بزرگراه بابایی</b>
      <p>اجرای پروژه بیلبورد تبلیغاتی در بزرگراه شهید بابایی، مربوط به یک ارگان دولتی.</p>
    </article>
  `;
}

async function loadWorks(){
  try{
    const r=await fetch('/api/works');
    if(!r.ok){
      showFeaturedWorks();
      return;
    }

    const a=await r.json();

    if(!Array.isArray(a)||!a.length){
      showFeaturedWorks();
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
    showFeaturedWorks();
  }
}

loadWorks();

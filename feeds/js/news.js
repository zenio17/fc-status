(()=>{
 const list=document.querySelector('#rfs-list'),more=document.querySelector('#more-news');
 const filters=[...document.querySelectorAll('[data-news-filter]')];
 const status=document.querySelector('#feed-date');
 let data=[],club=false,limit=6,stamp=0;
 const fmt=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Moscow'});
 const card=document.querySelector('#news-card');
 const covers={"kvant__uchastnik_novogodnego_kubka_lfl_2027_znakomyy_vkus_pobed":"previews/kvant__uchastnik_novogodnego_kubka_lfl_2027_znakomyy_vkus_pobed.webp","artem_shmelkov__na_bitve_zvezd_20_golos_kotoryy_znakom_lyubitelyam_futbola_po_efiram_match_tv_snova_v_voronezhe":"previews/artem_shmelkov__na_bitve_zvezd_20_golos_kotoryy_znakom_lyubitelyam_futbola_po_efiram_match_tv_snova_v_voronezhe.webp","fk_stroygarant__uchastnik_novogodnego_kubka_lfl_2027_starye_znakomye_vozvraschayutsya_za_trofeem":"previews/fk_stroygarant__uchastnik_novogodnego_kubka_lfl_2027_starye_znakomye_vozvraschayutsya_za_trofeem.webp","vitaliy_lyscov__na_bitve_zvezd__2_0":"previews/vitaliy_lyscov__na_bitve_zvezd__2_0.webp","statusbet_6_tur-1":"previews/statusbet_6_tur-1.webp","zoloto_v_panenke_v_proshlyy_raz_obeschali_vernutsya_za_revanshem_i_vot_on_komanda_lfl_voronezh_zavara_team_vyigrala_prednovogodniy_kviz_v_gellert_bar":"previews/zoloto_v_panenke_v_proshlyy_raz_obeschali_vernutsya_za_revanshem_i_vot_on_komanda_lfl_voronezh_zavara_team_vyigrala_prednovogodniy_kviz_v_gellert_bar.webp"};
 function render(){
  const view=club?data.filter(a=>/статус|\bstatus(?:bet)?\b/i.test(a.title)):data;
  const fragment=document.createDocumentFragment();
  for(const a of view.slice(0,limit)){
   const el=card.content.firstElementChild.cloneNode(true);
   const link=el.querySelector('a');
   link.dataset.published=a.date;
   link.href='https://vmf.rfs.ru/region36/lfl36/events/news/'+encodeURIComponent(a.code);
   el.querySelector('h2').textContent=a.title;
   el.querySelector('small').textContent=fmt.format(new Date(a.date))+' · ЛФЛ Воронеж';
   const image=el.querySelector('img');
   const local=covers[a.code];
   image.width=600;image.height=400;image.decoding='async';
   image.onerror=()=>{
    if(local&&a.cover&&image.getAttribute('src')===local)image.src=a.cover;
    else image.remove();
   };
   if(local||a.cover)image.src=local||a.cover;else image.remove();
   fragment.append(el);
  }
  list.replaceChildren(fragment);
  if(!view.length)list.textContent='В последних заголовках ЛФЛ упоминаний клуба нет.';
  more.hidden=view.length<=limit;
  more.textContent='Показать ещё · '+Math.max(0,view.length-limit);
  filters.forEach((b,i)=>{b.classList.toggle('on',Boolean(i)===club);b.setAttribute('aria-pressed',String(Boolean(i)===club))});
 }
 filters.forEach((b,i)=>b.onclick=()=>{club=Boolean(i);limit=6;render()});
 more.onclick=()=>{limit+=6;render()};
 async function refresh(){
  if(document.hidden)return;
  try{
   const res=await fetch('news.json',{cache:'no-store'});
   if(!res.ok)throw Error();
   const news=await res.json();
   if(!news.items?.length)throw Error();
   if(stamp!==news.updated){
    data=news.items;stamp=news.updated;
    render();
    document.querySelector('#filters').hidden=false;
   }
   status.textContent='Проверено '+new Date(stamp).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Moscow'})+' МСК';
  }catch{if(!stamp)status.textContent='Лента временно недоступна. Попробуйте обновить страницу позже.'}
 }
 refresh();
 setInterval(refresh,15*60000);
 document.addEventListener('visibilitychange',refresh);
})();

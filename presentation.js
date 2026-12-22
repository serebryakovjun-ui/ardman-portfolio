'use strict';
(()=>{
const storeKey='ardman-deck-1', selected=new Map(), limit=30;
let heading='Реализованные проекты',busy=false, page=-1, fileURL='', seq=0;
try{
 const s=JSON.parse(localStorage.getItem(storeKey));
 if(s){heading=String(s.title||heading).slice(0,68);
 for(const [id,p] of s.items.slice(0,limit))if(Array.isArray(p)) selected.set(id,p.slice(0,3));}
}catch{}
const dlg=document.createElement('dialog');
dlg.id='deck';dlg.setAttribute('aria-labelledby','dk-heading');
dlg.innerHTML=`<div class="dk-head"><h2 id="dk-heading">Презентация</h2><button class="dk-light" id="dk-close" aria-label="Закрыть">×</button></div>
<div class="dk-body"><div id="dk-edit">
<label>Заголовок обложки<input id="dk-title" maxlength="68" placeholder="Реализованные проекты"></label>
<p class="dk-caption" id="dk-hint"></p><div id="dk-list"></div></div>
<div id="dk-view" hidden><img class="dk-preview" alt="Предпросмотр слайда"><div class="dk-nav"><button id="dk-prev" class="dk-light">← Назад</button><span id="dk-page"></span><button id="dk-next" class="dk-light">Далее →</button></div></div></div>
<div class="dk-bottom"><div id="dk-progress" role="status"></div><button id="dk-add" class="dk-light">+ Ещё объекты</button>
<div class="dk-row"><button id="dk-preview" class="dk-light">Предпросмотр</button><button id="dk-save" class="dk-primary">Скачать PDF</button></div></div>`;
document.body.append(dlg);
const msg=s=>$('dk-progress').textContent=s;
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 13l4-4 3 3 3-3"/></svg>';
function btn(label,cls,fn){let b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b;}
function launch(){return btn('','deck-btn deck-launch',open);}
let floater=launch();floater.id='dk-float';document.body.append(floater);
document.querySelector('.catalog-heading').append(launch());$('result-count').after(launch());
const list=()=>Array.from(selected.keys(),id=>objects.find(o=>o.id===id)).filter(Boolean);
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify({title:heading,items:[...selected]}));}catch{}
 if(fileURL){URL.revokeObjectURL(fileURL);fileURL='';}
 msg('');
}
function update(){
 const n=selected.size;
 floater.hidden=!n;
 document.querySelectorAll('.deck-launch').forEach(b=>b.innerHTML=icon+(n?'Презентация · '+n:'Собрать презентацию'));
 document.querySelectorAll('[data-dk]').forEach(b=>{
 const on=selected.has(b.dataset.dk);b.setAttribute('aria-pressed',String(on));
 b.textContent=on?'✓ В подборке':'+ В презентацию';
 });
}
function toggle(o){
 if(selected.has(o.id))selected.delete(o.id);
 else if(selected.size>=limit){alert('В одной презентации может быть до 30 объектов. Удалите один или скачайте текущую подборку.');return;}
 else selected.set(o.id,photos(o).slice(0,3).map((_,i)=>i));
 save();update();
}
function picker(o,cls){
 const b=btn('',cls,()=>toggle(o));b.dataset.dk=o.id;
 b.setAttribute('aria-label','В презентацию · '+o.title);
 const on=selected.has(o.id);b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓ В подборке':'+ В презентацию';return b;
}
window.ardmanDeck={
 pick(card,o){
  const wrap=document.createElement('div');wrap.className='deck-slot';card.replaceWith(wrap);wrap.append(card,picker(o,'deck-pick'));
 },
 detail(share,o){
  const pick=picker(o,'deck-btn deck-detail');
  const view=btn('Открыть подборку','deck-btn deck-detail',open);
  const bar=document.createElement('div');bar.style='display:flex;flex-wrap:wrap;gap:8px';bar.append(pick,view);
  $('detail-body').querySelector('.detail-gallery').before(bar);
 }
};
update();
$('dk-title').value=heading;
$('dk-title').oninput=e=>{heading=e.target.value;save()};
function open(){
 for(const [id,p] of selected){
 const o=objects.find(o=>o.id===id);if(!o){selected.delete(id);continue}
 const valid=p.filter(i=>photos(o)[i]);selected.set(id,valid.length?valid:[0]);
 }
 update();edit();dlg.showModal();dlg.querySelector('.dk-body').scrollTop=0;
}
function edit(){
 seq++;page=-1;msg('');$('dk-edit').hidden=false;$('dk-view').hidden=true;
 $('dk-preview').textContent='Предпросмотр';$('dk-add').textContent=selected.size?'+ Ещё объекты':'Выбрать объекты';
 $('dk-heading').textContent='Презентация'+(selected.size?' · '+selected.size:'');
 $('dk-preview').disabled=$('dk-save').disabled=!selected.size;
 $('dk-hint').textContent=selected.size?'Выберите от 1 до 3 фото для каждого объекта. Первое фото первого объекта попадёт на обложку. Стрелки меняют порядок слайдов.':'В каталоге нажмите «+ В презентацию» на нужных карточках. Можно собрать до 30 объектов из разных регионов.';
 const box=$('dk-list');box.replaceChildren();
 list().forEach((o,k)=>{
 const el=document.createElement('div');el.className='dk-item';
 const row=document.createElement('div');row.className='dk-row';
 const name=document.createElement('strong');name.textContent=(k+1)+'. '+o.title;row.append(name);
 for(const [symbol,label,d] of [['↑','Выше',-1],['↓','Ниже',1],['×','Убрать',0]]){
  const b=btn(symbol,'dk-light',()=>{
   let arr=[...selected];if(d)[arr[k],arr[k+d]]=[arr[k+d],arr[k]];else arr.splice(k,1);
   selected.clear();arr.forEach(([id,p])=>selected.set(id,p));save();update();edit();
  });b.disabled=d!==0&&(k+d<0||k+d>=selected.size);b.setAttribute('aria-label',label+' · '+o.title);row.append(b);
 }
 const gallery=document.createElement('div');gallery.className='dk-images';
 const picks=selected.get(o.id);
 function refresh(){Array.from(gallery.children).forEach((b,i)=>{const n=picks.indexOf(i);b.setAttribute('aria-pressed',String(n>=0));b.lastChild.textContent=n>=0?n+1:'';});}
 photos(o).forEach((url,i)=>{
  const b=btn('','dk-thumb',()=>{
   if(picks.includes(i)){if(picks.length===1)return msg('Для слайда нужно хотя бы одно фото.');picks.splice(picks.indexOf(i),1);}
   else{if(picks.length>=3)return msg('Сначала снимите выделение с одного из трёх фото.');picks.push(i);}
   save();refresh();
  });
  const image=new Image();image.loading='lazy';image.alt='Фото '+(i+1);image.src=url;
  b.append(image,document.createElement('span'));gallery.append(b);
 });
 refresh();el.append(row,gallery);box.append(el);
 });
}
$('dk-add').onclick=()=>{dlg.close();if($('detail').open)$('detail').close();location.hash='catalog';setMode('catalog');window.scrollTo(0,0);};
$('dk-close').onclick=()=>dlg.close();
dlg.onclose=()=>{seq++;};
dlg.oncancel=e=>{if(busy)e.preventDefault()};
$('dk-preview').onclick=()=>page<0?preview(0):edit();
$('dk-prev').onclick=()=>preview(page-1);
$('dk-next').onclick=()=>preview(page+1);
async function preview(i){
 const ticket=++seq;page=i;msg('Подготовка слайда…');
 $('dk-view').hidden=false;$('dk-edit').hidden=true;$('dk-preview').textContent='К подборке';
 $('dk-prev').disabled=i===0;$('dk-next').disabled=i===selected.size+1;
 $('dk-page').textContent=(i+1)+' / '+(selected.size+2);
 const img=dlg.querySelector('.dk-preview');img.hidden=true;
 try{const c=await slide(i);if(ticket!==seq)return;img.src=c.toDataURL('image/jpeg',.88);img.hidden=false;msg('');}
 catch(e){if(ticket===seq)msg(e.message)}
}
const green='#172f28',gold='#f3ca69',ivory='#f7f7f1',gray='#50645b';
function load(src,label){
 return new Promise((resolve,reject)=>{
 const im=new Image();const fail=()=>{clearTimeout(timer);reject(Error('Не удалось загрузить '+label+'. Проверьте соединение или выберите другое фото.'))};
 const timer=setTimeout(fail,18000);im.onerror=fail;im.onload=()=>{clearTimeout(timer);resolve(im)};im.src=src;
 });
}
function tidy(s){
 return String(s||'').replace(/^\s*\[Публикация[^\]]*\]\s*/i,'').split(/#|https?:|Более подробную информацию/i)[0].replace(/\s+/g,' ').replace(/\s*Фотографии от \d+ .*$/i,'').trim();
}
function headline(o){return tidy(o.title).split(' · ')[0].replace(/\.$/,'');}
async function slide(i){
 const rows=list(),n=rows.length,o=rows[Math.max(0,i-1)],end=i===n+1;
 const c=document.createElement('canvas');c.width=1600;c.height=900;
 const g=c.getContext('2d',{alpha:false});g.imageSmoothingQuality='high';
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const font=(size,w=500)=>{g.font=w+' '+size+'px Arial, sans-serif'};
 const line=(s,x,y,size,color=green,w=500,align='left')=>{font(size,w);g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y)};
 function block(s,x,y,width,height,max,min,ink,w=500){
 let lines=[],size=max,step;
 for(;size>=min;size--){
 font(size,w);step=Math.round(size*1.14);lines=[];let current='';
 if(size>min&&s.split(/\s+/).some(word=>g.measureText(word).width>width))continue;
 for(let word of s.split(/\s+/)){
 if(current&&g.measureText(current+' '+word).width>width){lines.push(current);current=''}
 while(g.measureText(word).width>width){let j=word.length;while(j>1&&g.measureText(word.slice(0,j)).width>width)j--;lines.push(word.slice(0,j));word=word.slice(j)}
 current+=(current?' ':'')+word;
 }
 if(current)lines.push(current);
 if(step*lines.length<=height||size===min)break;
 }
 if(lines.length*step>height){lines=lines.slice(0,Math.floor(height/step));let s=lines.pop()||'';while(g.measureText(s+'…').width>width)s=s.slice(0,-1);lines.push(s+'…')}
 for(const s of lines){line(s,x,y+size*.87,size,ink,w);y+=step}
 return y;
 }
 function cover(im,x,y,w,h){
 const scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;
 g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);
 }
 const logo=await load('ardman-logo.png','логотип');
 const brand=(x,y,w)=>g.drawImage(logo,x,y,w,w*logo.height/logo.width);
 const num=x=>String(x).padStart(2,'0');
 const rnames=new Set(rows.map(r=>r.region).filter(r=>regions.some(z=>z.path&&z.name===r)));

 const phone=document.querySelector('.contact-action a')?.innerText.replace('↗','').trim()||'+7 (831) 423-10-56';
 const getPhoto=async idx=>load(photos(o)[idx],'фото № '+(idx+1)+' для «'+headline(o).slice(0,60)+'»');
 rect(0,0,1600,900,ivory);
 if(!i){
 const im=await getPhoto(selected.get(o.id)[0]);
 cover(im,745,0,855,900);
 rect(0,0,745,900,green);rect(0,0,384,145,ivory);brand(52,21,278);
 rect(64,272,56,5,gold);line('ПОРТФОЛИО   /   ГК АРДМАН',141,282,21,gold,700);
 block(heading.trim()||'Реализованные проекты',60,339,632,330,88,40,ivory,700);
 rect(64,718,605,2,'#587066');
 line(n+' '+objectWord(n),64,786,33,ivory,700);
 line('Спортивные и детские площадки',64,840,25,'#c7d4ca');
 }else if(end){
 brand(64,35,230);line('ГЕОГРАФИЯ РАБОТ',1530,86,22,gray,700,'right');
 line('Наши проекты в России',64,182,68,green,700);
 rect(68,277,49,6,gold);line('Регионы из подборки',132,289,26,green,600);
 const names=[...new Set(rows.map(r=>r.region).filter(r=>r!=='Регион уточняется'))];
 block(names.join('  ·  ')||'Регион уточняется',66,333,510,318,33,19,gray);
 const map=regions.filter(r=>r.path);g.save();g.translate(604,208);g.scale(.9,.9);
 for(const r of map){
 const path=new Path2D(r.path);g.fillStyle=rnames.has(r.name)?'#c58a16':hasRegionWork(r)?'#416655':'#dce4db';g.fill(path);g.lineWidth=1.3;g.strokeStyle=ivory;g.stroke(path);
 }g.restore();
 rect(68,664,23,23,'#c58a16');line('В подборке',105,684,22);
 rect(290,664,23,23,'#416655');line('Другие регионы работ',327,684,22);
 rect(0,748,1600,152,green);line('Обсудить проект',65,838,35,ivory,700);
 line(phone,640,838,36,gold,700);line('Открыть карту',1530,838,32,ivory,600,'right');
 }else{
 const pics=await Promise.all(selected.get(o.id).map(getPhoto));
 const x=661,W=939;
 if(pics.length===1){
 const im=pics[0],ratio=im.width/im.height;
 if(ratio>1.45||ratio<.79){
 rect(x,0,W,900,green);const s=Math.min(W/im.width,900/im.height);
 g.drawImage(im,x+(W-im.width*s)/2,(900-im.height*s)/2,im.width*s,im.height*s);
 }else cover(im,x,0,W,900);
 }else if(pics.length===2){
 if(pics[0].width<pics[0].height){cover(pics[0],x,0,466,900);cover(pics[1],x+473,0,466,900)}
 else{cover(pics[0],x,0,W,446);cover(pics[1],x,454,W,446)}
 }else if(pics[0].width<pics[0].height){
 cover(pics[0],x,0,510,900);cover(pics[1],x+517,0,422,446);cover(pics[2],x+517,454,422,446);
 }else{
 cover(pics[0],x,0,W,565);cover(pics[1],x,573,465,327);cover(pics[2],x+473,573,466,327);
 }
 brand(50,34,205);line(num(i)+'   /   '+num(n),600,82,23,gray,700,'right');
 rect(54,149,545,2,'#d4dcd3');
 const place=[o.city,o.region].filter(Boolean).join('  ·  ');
 block(place,54,184,550,78,26,18,gray,600);
 const title=headline(o);
 let bottom=block(title,50,279,552,232,54,26,green,700);
 const desc=tidy(o.description).replace(/Объект\s+[а-я]+\s+\d{4}\s+года\.?$/i,'').trim();
 if(desc&&desc.replace(/\.$/,'')!==title&&!desc.startsWith(title+'.'))block(desc,54,bottom+26,543,635-bottom-26,26,20,gray);
 rect(54,653,545,2,'#d4dcd3');
 line(o.dateBasis==='publication_year'?'ПУБЛИКАЦИЯ':'ВЫПОЛНЕНО',54,704,18,gray,700);
 line('ПОКРЫТИЕ',312,704,18,gray,700);
 block(dateLabel(o.completedAt||''),54,719,244,76,25,18,green,700);
 block(tidy(o.coating)||'Уточняется',312,719,290,76,25,17,green,700);
 rect(0,810,661,90,green);line('Открыть объект на карте',54,865,26,gold,700);
 }
 return c;
}
// Each page is a self-contained JPEG. Links are native PDF annotations.
function buildPDF(images,rows){
 const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;
 function add(value){const bytes=typeof value==='string'?enc.encode(value):value;chunks.push(bytes);length+=bytes.length}
 function obj(id){offsets[id]=length;add(id+' 0 obj\n')}
 function finish(){add('\nendobj\n')}
 function stream(bytes,meta=''){add('<< '+meta+' /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream');finish()}
 const base=['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:'?'https://serebryakovjun-ui.github.io/ardman-portfolio/':new URL('./',location.href).href;
 function link(box,url){return '<< /Type /Annot /Subtype /Link /Rect ['+box+'] /Border [0 0 0] /A << /S /URI /URI ('+url.replace(/[()\\]/g,m=>'\\'+m)+') >> >>'}
 add('%PDF-1.4\n%âãÏÓ\n');obj(1);add('<< /Type /Catalog /Pages 2 0 R >>');finish();
 obj(2);add('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');finish();
 images.forEach((bytes,i)=>{
 const id=3+3*i;
 const links=i===images.length-1?link('300 0 535 76','tel:+78314231056')+link('550 0 800 76',base):i?link('0 0 330 45',base+'#object/'+encodeURIComponent(rows[i-1].id)):link('0 375 192 450',base);
 obj(id);add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 800 450] /Annots ['+links+'] /Resources << /XObject << /F '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');finish();
 obj(id+1);stream(bytes,'/Type /XObject /Subtype /Image /Width 1600 /Height 900 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode');
 obj(id+2);stream(enc.encode('q 800 0 0 450 0 0 cm /F Do Q'));
 });
 const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(v=>add(String(v).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
 return new Blob(chunks,{type:'application/pdf'});
}
$('dk-save').onclick=async()=>{
 if(busy||!selected.size)return;
 busy=true;seq++;
 const locked=[...dlg.querySelectorAll('button:enabled,input:enabled')];locked.forEach(b=>b.disabled=true);
 const rows=list(),images=[];
 try{
 if(!fileURL){
 for(let i=0;i<rows.length+2;i++){
 msg('Готовим слайд '+(i+1)+' из '+(rows.length+2)+'…');
 const canvas=await slide(i);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.91));
 if(!blob)throw Error('Не хватило памяти. Попробуйте уменьшить подборку.');
 images.push(new Uint8Array(await blob.arrayBuffer()));canvas.width=1;
 }
 fileURL=URL.createObjectURL(buildPDF(images,rows));
 }
 const a=document.createElement('a');a.href=fileURL;a.download='ARDMAN_portfolio_'+rows.length+'.pdf';a.textContent='Скачать ещё раз';
 const openLink=document.createElement('a');openLink.href=fileURL;openLink.target='_blank';openLink.textContent='Открыть PDF';
 msg('Готово. ');$('dk-progress').append(openLink,' · ',a);a.click();
 }catch(e){msg(e.message)}
 finally{busy=false;locked.forEach(b=>b.disabled=false)}
};
})();

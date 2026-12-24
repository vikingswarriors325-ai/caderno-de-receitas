"use strict";
/* Caderno de Receitas — aplicativo instalável (PWA), dados no aparelho */
const U = window.CADERNO_USER || {recipes:[],menus:[],categories:[],profile:{}};
const C = window.CADERNO_CONTENT || {techniques:[],celebrations:[],tips:[]};
const A = window.CADERNO_ASSETS || {tops:[],borders:[],plates:[],christmas:[],recipePhotos:{},profilePhoto:""};
const KEY = "caderno-de-receitas-v2";
const OLD_KEY = "caderno-de-receitas-github-v1";
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
/* Busca tolerante: "brigadeiro" acha "Brigadeirão", plural/singular e errinho de digitação */
function searchMatch(text,query){
 const q=norm(query).trim();if(!q)return true;
 const hay=norm(text);
 const words=hay.split(/[^a-z0-9]+/).filter(Boolean);
 const stem=w=>w.replace(/(oes|aes|os|as|es|s)$/,"");
 const lev=(a,b)=>{const d=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;
   for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}
  return d[b.length]};
 return q.split(/\s+/).every(term=>{
  if(words.some(w=>w===term))return true;
  const st=stem(term);
  return words.some(w=>{
   const ws=stem(w);
   if(st.length>=3&&ws===st)return true;
   // começo da palavra com cauda curta: "brigadeiro" acha "brigadeirao"
   if(w.startsWith(term)&&w.length-term.length<=3)return true;
   let i=0;while(i<Math.min(w.length,term.length)&&w[i]===term[i])i++;
   if(i>=5&&i>=Math.min(w.length,term.length)-2)return true;
   // errinho de digitação: mesma primeira letra e distância pequena
   if(term.length>=5&&w[0]===term[0]&&lev(w,term)<=1)return true;
   return false;
  });
 });
}
const todayKey = ()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2600)}

const FONTS=[
 ["classica","Clássica do caderno","'Playfair Display',Georgia,serif"],["elegante","Elegante","'Cormorant Garamond',Georgia,serif"],
 ["livro","Livro antigo","'EB Garamond',Georgia,serif"],["serifa","Serifa suave","Lora,Georgia,serif"],
 ["merri","Merriweather","Merriweather,Georgia,serif"],["baskerville","Baskerville","'Libre Baskerville',Georgia,serif"],
 ["moderna","Moderna e limpa","Poppins,system-ui,sans-serif"],["montserrat","Montserrat","Montserrat,system-ui,sans-serif"],
 ["redonda","Redondinha","Nunito,system-ui,sans-serif"],["quicksand","Quicksand","Quicksand,system-ui,sans-serif"],
 ["comfortaa","Comfortaa","Comfortaa,system-ui,sans-serif"],["sistema","Do celular","system-ui,sans-serif"],
 ["doce","Doce e charmosa","'Dancing Script',cursive"],["vibes","Caligrafia fina","'Great Vibes',cursive"],
 ["pacifico","Pacifico","Pacifico,cursive"],["caveat","Escrita à mão","Caveat,cursive"],
 ["patrick","Caderninho","'Patrick Hand',cursive"],["maquina","Máquina de escrever","'Special Elite',monospace"],
 ["satisfy","Satisfy","Satisfy,cursive"]];
const fontFamily=id=>(FONTS.find(f=>f[0]===id)||FONTS[0])[2];
const APP_COLORS=[["#146c38","Verde eucalipto"],["#b98a2e","Dourado vintage"],["#c2436b","Rosa morango"],["#2b6cb0","Azul azulejo"],["#6b46c1","Roxo uva"],["#dd6b20","Laranja"],["#c53030","Vermelho tomate"],["#6f4e37","Marrom café"],["#1a202c","Preto elegante"]];
const WALLPAPERS=[
 ["padrao","Padrão",""],["flores-vintage","Flores vintage","radial-gradient(circle at 18% 22%,rgba(194,67,107,.20) 0 26px,transparent 27px),radial-gradient(circle at 82% 68%,rgba(185,138,46,.18) 0 30px,transparent 31px),linear-gradient(160deg,#fbf3e2,#f3e4c8)"],
 ["xadrez","Xadrez de cozinha","repeating-linear-gradient(0deg,rgba(193,39,45,.14) 0 26px,transparent 26px 52px),repeating-linear-gradient(90deg,rgba(193,39,45,.14) 0 26px,transparent 26px 52px),#fffaf0"],
 ["folhas","Folhas","radial-gradient(ellipse 34px 14px at 22% 30%,rgba(20,108,56,.20) 60%,transparent 61%),radial-gradient(ellipse 34px 14px at 74% 72%,rgba(20,108,56,.16) 60%,transparent 61%),linear-gradient(160deg,#f4f8ec,#e6efdb)"],
 ["papel-antigo","Papel antigo","radial-gradient(circle at 50% 40%,#fdf6e0,#ecd9ae 78%,#dfc48d)"],
 ["azulejo-azul","Azulejo azul","repeating-linear-gradient(45deg,rgba(43,108,176,.16) 0 2px,transparent 2px 34px),repeating-linear-gradient(-45deg,rgba(43,108,176,.16) 0 2px,transparent 2px 34px),#eef5fb"],
 ["bolinhas","Bolinhas douradas","radial-gradient(circle,rgba(185,138,46,.35) 3px,transparent 4px) 0 0/34px 34px,#fffaf0"],
 ["azulejo-portugues","Azulejo português","repeating-conic-gradient(from 45deg,rgba(30,90,168,.18) 0 25%,transparent 0 50%) 0 0/52px 52px,#f2f7fc"],
 ["ervas","Ervas e especiarias","radial-gradient(ellipse 26px 10px at 30% 24%,rgba(72,122,52,.24) 60%,transparent 61%),radial-gradient(circle at 76% 78%,rgba(176,96,32,.20) 0 16px,transparent 17px),linear-gradient(160deg,#f7f4e6,#ece4c8)"],
 ["frutas","Frutas da estação","radial-gradient(circle at 20% 26%,rgba(214,69,65,.22) 0 24px,transparent 25px),radial-gradient(circle at 80% 70%,rgba(242,153,74,.22) 0 28px,transparent 29px),#fff8ec"],
 ["cafe","Café","radial-gradient(ellipse 20px 13px at 26% 30%,rgba(111,78,55,.28) 60%,transparent 61%),radial-gradient(ellipse 20px 13px at 74% 74%,rgba(111,78,55,.22) 60%,transparent 61%),linear-gradient(160deg,#f6ead9,#e9d5ba)"],
 ["madeira","Madeira rústica","repeating-linear-gradient(90deg,#a9744f 0 46px,#96633f 46px 50px,#b07c54 50px 96px)"],
 ["marmore","Mármore claro","linear-gradient(125deg,#fdfdfd 40%,#e8e8ea 41%,#fdfdfd 47%,#ececf0 72%,#fdfdfd 80%)"],
 ["linho","Linho","repeating-linear-gradient(0deg,rgba(160,140,110,.16) 0 2px,transparent 2px 6px),repeating-linear-gradient(90deg,rgba(160,140,110,.13) 0 2px,transparent 2px 6px),#f7f1e3"],
 ["flores-campo","Flores do campo","radial-gradient(circle at 16% 20%,rgba(236,120,160,.26) 0 18px,transparent 19px),radial-gradient(circle at 84% 64%,rgba(120,160,230,.22) 0 20px,transparent 21px),radial-gradient(circle at 52% 88%,rgba(240,200,80,.24) 0 16px,transparent 17px),#fdf8ec"],
 ["limoes","Limões","radial-gradient(ellipse 30px 20px at 24% 28%,rgba(240,205,60,.34) 60%,transparent 61%),radial-gradient(ellipse 30px 20px at 78% 74%,rgba(240,205,60,.28) 60%,transparent 61%),#fffbe9"],
 ["utensilios","Utensílios vintage","repeating-linear-gradient(90deg,rgba(120,90,50,.12) 0 3px,transparent 3px 58px),linear-gradient(160deg,#f8f1de,#eee0c2)"]];
const ROLES=["Cozinheiro","Cozinheira","Confeiteiro","Confeiteira","Padeiro","Padeira","Chefe","Subchefe","Auxiliar de cozinha","Chef executivo","Chef de partie","Saucier","Garde manger","Pâtissier","Boulanger","Chocolatier","Churrasqueiro","Pizzaiolo","Sushichef","Barista","Sommelier"];
const MENU_THEMES=[["eucalipto","Eucalipto clássico","#fffdf4"],["vintage-1","Papel vintage","#f7ecd2"],["vintage-2","Flores vintage","#fdeef2"],["vintage-3","Azulejo azul","#eaf2fa"],["vintage-4","Papel antigo","#f3e2ba"],["vintage-5","Folhas","#eef5e4"],["vintage-6","Bolinhas douradas","#fff8e6"],
 ["classico-1","Clássico marfim","#fffaf0"],["classico-2","Clássico verde","#eef4ea"],["classico-3","Clássico vinho","#f9ecec"],["classico-4","Clássico dourado","#fbf1d3"],["classico-5","Clássico azul","#eaf0f7"],["classico-6","Clássico cinza","#f1f1ee"],
 ["elegante-1","Elegante preto","#232323"],["elegante-2","Elegante champanhe","#f6ead2"],["elegante-3","Elegante esmeralda","#0f3d2e"],["elegante-4","Elegante rubi","#4a1220"],["elegante-5","Elegante safira","#16294d"],["elegante-6","Elegante lilás","#efe8f7"],
 ["chamativo-1","Chamativo coral","#ffe3d9"],["chamativo-2","Chamativo turquesa","#d9f4f1"],["chamativo-3","Chamativo amarelo","#fff3bf"],["chamativo-4","Chamativo rosa","#ffe0ec"],["chamativo-5","Chamativo laranja","#ffe8cc"],["chamativo-6","Chamativo violeta","#e9e2ff"],
 ["jovem-1","Jovem neon","#e6fff5"],["jovem-2","Jovem grafite","#2d3748"],["jovem-3","Jovem céu","#e0f2fe"],["jovem-4","Jovem menta","#dcfce7"],["jovem-5","Jovem pêssego","#ffedd5"],["jovem-6","Jovem lavanda","#ede9fe"],
 ["crianca-1","Crianças arco-íris","#fff7e6"],["crianca-2","Crianças balões","#e0f7ff"],["crianca-3","Crianças doces","#ffeef7"],["crianca-4","Crianças fazenda","#eef9e6"],["crianca-5","Crianças mar","#e6f4ff"],["crianca-6","Crianças festa","#fff3d6"]];
const SHEETS=[["pautada","Pautada","repeating-linear-gradient(#fffdf4 0 30px,#d8e4f0 30px 31px)"],["quadriculada","Quadriculada","repeating-linear-gradient(#fffdf4 0 24px,#d8e4f0 24px 25px),repeating-linear-gradient(90deg,#fffdf4 0 24px,#d8e4f0 24px 25px)"],
 ["pontilhada","Pontilhada","radial-gradient(circle,#c9b896 1.6px,transparent 2px) 0 0/24px 24px,#fffdf4"],["kraft","Kraft","repeating-linear-gradient(#e8d3ac 0 30px,#d3ba8a 30px 31px)"],
 ["vintage","Vintage","linear-gradient(160deg,#f7ecd2,#ecd9ae)"],["flores","Flores","radial-gradient(circle at 14% 18%,rgba(236,120,160,.25) 0 20px,transparent 21px),#fffaf2"],
 ["xadrez","Xadrez de cozinha","repeating-linear-gradient(0deg,rgba(193,39,45,.12) 0 24px,transparent 24px 48px),repeating-linear-gradient(90deg,rgba(193,39,45,.12) 0 24px,transparent 24px 48px),#fffdf4"],
 ["quadro","Quadro escuro","linear-gradient(160deg,#2e3b33,#22302a)"],["cor-suave","Cor suave","linear-gradient(160deg,#fdf3e3,#f7e3c3)"]];
const TECH_BGS=[["padrao","Padrão","linear-gradient(160deg,#fffdf7,#f3e8cf)"],["vintage","Papel vintage","linear-gradient(160deg,#f7ecd2,#e6cf9e)"],["verde","Verde cozinha","linear-gradient(160deg,#eef5e4,#cfdfc2)"],["azul","Azul azulejo","linear-gradient(160deg,#eaf2fa,#c9def2)"],["rosa","Rosa doce","linear-gradient(160deg,#fdeef2,#f6cfdd)"],["escuro","Escuro elegante","linear-gradient(160deg,#2a2119,#171310)"]];
const TECH_BORDERS=[["dourada-real","Dourada real","#c8a24a"],["verde","Verde eucalipto","#146c38"],["vinho","Vinho","#7b2231"],["azul","Azul azulejo","#2b6cb0"],["rosa","Rosa morango","#c2436b"],["marrom","Marrom café","#6f4e37"],["preta","Preta elegante","#1a202c"],["lilás","Lilás","#8b6cc9"]];
const LETTER_COLORS=["#33402c","#2b2118","#7b2231","#146c38","#2b6cb0","#6b46c1","#b98a2e","#c2436b","#ffffff","#f3e5c8"];

function defaultState(){
 return {
  v:2, tab:"inicio",
  recipes:JSON.parse(JSON.stringify(U.recipes||[])),
  menus:JSON.parse(JSON.stringify(U.menus||[])),
  categories:[...(U.categories||[])],
  profile:Object.assign({name:"Victor",role:"Chefe",subtitle:"",frame:"cargo-chefe",namePlate:"placa-preto-e-ouro",banner:"cozinha-azul",bannerFade:0,font:"moderna",photo:""},U.profile||{}),
  achievements:JSON.parse(JSON.stringify(U.achievements||[])),
  memoryFolders:JSON.parse(JSON.stringify(U.memoryFolders||[])),
  shoppingLists:JSON.parse(JSON.stringify(U.shoppingLists||[])),
  settings:{theme:"claro",color:"#146c38",font:"moderna",artV9:true,wallpaper:"padrao",wallpaperImg:"",wallBrightness:100,wallVisibility:100,celebrationsOn:true,christmasModel:1,letterPos:null},
  technique:{order:[],index:0,filter:"Todas",ratings:Object.assign({},U.techniqueRatings||{}),style:Object.assign({background:"padrao",border:"dourada-real",font:"classica"},U.techniqueStyle||{}),bgImg:""},
  home:{favPage:null,techId:"",tipIndex:0,previewCeleb:""},
  recipeFilter:"Todas",recipeSearch:""
 };
}
let S=defaultState();
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const objArr=x=>Array.isArray(x)?x.filter(isObj):null;
/* Normaliza qualquer estado salvo/restaurado: campo quebrado volta ao padrão
   em vez de travar o aplicativo (tela branca) a cada abertura. */
function normalizeState(saved){
 const d=defaultState();if(!isObj(saved))return d;
 const s=Object.assign(d,saved);
 s.recipes=objArr(saved.recipes)||d.recipes;
 s.menus=objArr(saved.menus)||d.menus;
 s.categories=Array.isArray(saved.categories)?saved.categories.filter(x=>typeof x==="string"):d.categories;
 s.achievements=objArr(saved.achievements)||d.achievements;
 s.memoryFolders=objArr(saved.memoryFolders)||d.memoryFolders;
 s.shoppingLists=(objArr(saved.shoppingLists)||d.shoppingLists).map(l=>Object.assign(l,{items:objArr(l.items)||[]}));
 s.profile=Object.assign(d.profile,isObj(saved.profile)?saved.profile:{});
 s.settings=Object.assign(d.settings,isObj(saved.settings)?saved.settings:{});
 if(!s.settings.artV9){if(s.settings.font==="classica")s.settings.font="moderna";s.settings.artV9=true}
 if(!s.settings.xmasV2){if(!s.settings.christmasModel)s.settings.christmasModel=1;s.settings.xmasV2=true}
 /* Receita do dia removida: dados antigos dela (curtidas etc.) são
    descartados com segurança, sem travar o aplicativo. */
 delete s.daily;
 s.memoryFolders.forEach(f=>{f.items=(Array.isArray(f.items)?f.items:[]).filter(i=>isObj(i)&&i.kind==="own")});
 s.technique=Object.assign(d.technique,isObj(saved.technique)?saved.technique:{});
 if(!Array.isArray(s.technique.order))s.technique.order=[];
 if(!isObj(s.technique.ratings))s.technique.ratings={};
 s.technique.style=Object.assign(d.technique.style,isObj(s.technique.style)?s.technique.style:{});
 s.home=Object.assign(d.home,isObj(saved.home)?saved.home:{});
 if(!["inicio","receitas","menus","tecnicas","lista","favoritos"].includes(s.tab))s.tab="inicio";
 return s;
}
try{
 const raw=localStorage.getItem(KEY);
 if(raw){
  try{S=normalizeState(JSON.parse(raw))}
  catch(e){
   /* Cópia corrompida: guarda em quarentena antes de começar do padrão,
      para nada ser sobrescrito em silêncio. */
   try{localStorage.setItem(KEY+"-corrompido-"+todayKey(),raw)}catch(_){}
   S=defaultState();
   setTimeout(()=>toast("Encontrei uma cópia danificada e guardei ela em segurança"),600);
  }
 }
 else{
  const old=localStorage.getItem(OLD_KEY);
  if(old){const o=JSON.parse(old);
   if(Array.isArray(o.recipes)&&o.recipes.length)S.recipes=o.recipes.filter(isObj).map(r=>({...r,photo:(r.photo&&String(r.photo).startsWith("data:"))?r.photo:""}));
   if(Array.isArray(o.menus)&&o.menus.length)S.menus=o.menus.filter(isObj).map(m=>Object.assign({bg:"eucalipto",brightness:100,visibility:100,vivid:50,letterColor:"#33402c",letterStrength:100,font:"classica",closing:""},m));
   if(Array.isArray(o.categories)&&o.categories.length)S.categories=o.categories;
   if(o.profile)S.profile=Object.assign(S.profile,o.profile);
   if(Array.isArray(o.lists))S.shoppingLists=o.lists.filter(isObj);
  }
 }
}catch(e){S=normalizeState(S)}
let saveWarned=false;
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(S));saveWarned=false}
 catch(e){
  /* Aparelho cheio: libera o cache de URLs de fotos e tenta de novo antes de avisar. */
  try{localStorage.removeItem("caderno-photo-urls-v2");localStorage.setItem(KEY,JSON.stringify(S));return}catch(_){}
  if(!saveWarned){saveWarned=true;toast("Espaço do aparelho cheio: baixe uma cópia em ⋮ → Meu documento")}
 }
}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
function recipePhoto(r){
 if(r.photo)return r.photo;
 const p=A.recipePhotos&&A.recipePhotos[String(r.page)];
 return p||"";
}
function dishEmoji(name){
 const n=norm(name);
 if(/sorvete|gelado/.test(n))return"🍨"; if(/bolo|pave|pudim|brigadeir|mousse|doce|chocolate|paczki|sonho/.test(n))return"🍰";
 if(/salmao|peixe|atum/.test(n))return"🐟"; if(/camarao|frutos do mar/.test(n))return"🍤";
 if(/arroz|baiao|risoto/.test(n))return"🍚"; if(/lasanha|macarrao|massa|nhoque|espaguete/.test(n))return"🍝";
 if(/pizza/.test(n))return"🍕"; if(/salada|salpicao/.test(n))return"🥗"; if(/iogurte|molho/.test(n))return"🥣";
 if(/farofa/.test(n))return"🍲"; if(/frango/.test(n))return"🍗"; if(/carne|bife|file/.test(n))return"🥩";
 if(/sopa|caldo/.test(n))return"🍜"; if(/pao/.test(n))return"🍞"; return"🍽️";
}
function photoHTML(r,cls="ph"){
 const src=typeof r==="string"?r:recipePhoto(r);
 const name=typeof r==="string"?"":r.name;
 if(src)return `<img class="${cls}" src="${esc(src)}" alt="${esc(name)}" loading="lazy">`;
 return `<div class="${cls==="ph"?"emoji-ph":cls}" aria-hidden="true">${dishEmoji(name)}</div>`;
}

/* ---------- fotos reais (Wikimedia Commons/Wikipedia, livres) ----------
   As cartas de técnica tentam carregar
   uma foto real do prato/técnica; o emoji/desenho fica como reserva
   elegante enquanto carrega, se não houver foto ou se estiver offline.
   URLs encontradas ficam salvas no aparelho e as imagens entram no cache
   do service worker, então depois de vistas funcionam offline. */
const PHOTO_SEED={"tech:brunoise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Karotten_brunoise.jpg/960px-Karotten_brunoise.jpg","tech:julienne":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Celery_julienne.JPG/960px-Celery_julienne.JPG","tech:mirepoix":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Mirepoix_on_cutting_board.jpg/960px-Mirepoix_on_cutting_board.jpg","tech:ganache":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Chocolate_ganache_layer_of_samoa_cupcake.jpg","tech:pate-a-choux":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Choux_pastry_swans.jpg","tech:tonkatsu":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Tonkatsu_of_Kimukatsu.jpg/960px-Tonkatsu_of_Kimukatsu.jpg","tech:gyoza":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Gyoza_japonais.jpg/960px-Gyoza_japonais.jpg","tech:okonomiyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Okonomiyaki_001.jpg/960px-Okonomiyaki_001.jpg","tech:takoyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Takoyaki.jpg/960px-Takoyaki.jpg","tech:teriyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Chicken_teriyaki.jpg/960px-Chicken_teriyaki.jpg","tech:sukiyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Sukiyaki_01.jpg/960px-Sukiyaki_01.jpg","tech:shabu-shabu":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Shabu_Shabu_photo_Don_Ramey_Logan.jpg/960px-Shabu_Shabu_photo_Don_Ramey_Logan.jpg","tech:veloute":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Velout%C3%A9_de_mousseron.jpg/960px-Velout%C3%A9_de_mousseron.jpg","tech:sauce-tomate-molho-mae":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Fresh_Tomato_Sauce_%28Unsplash%29.jpg/960px-Fresh_Tomato_Sauce_%28Unsplash%29.jpg","tech:hollandaise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Hollandaise_sauce.jpg/960px-Hollandaise_sauce.jpg","tech:consomme":"https://upload.wikimedia.org/wikipedia/commons/4/43/Consomme_de_volaille.jpg","tech:sous-vide":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Sous_Vide_Cooking.jpg/960px-Sous_Vide_Cooking.jpg","tech:quenelle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Quenelle_de_brochet_sauce_Nantua.jpg/960px-Quenelle_de_brochet_sauce_Nantua.jpg","tech:souffle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Bacon_and_Cheddar_Cheese_Souffl%C3%A9.jpg/960px-Bacon_and_Cheddar_Cheese_Souffl%C3%A9.jpg","tech:croissant-laminacao":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Ham_and_cheese_croissant_1119159785.jpg/960px-Ham_and_cheese_croissant_1119159785.jpg","tech:creme-brulee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg/960px-2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg","tech:ratatouille":"https://upload.wikimedia.org/wikipedia/commons/3/37/Ratatouille_home_cooked.jpg","tech:coq-au-vin":"https://upload.wikimedia.org/wikipedia/commons/5/5d/Coq_au_vin%2C_termin%C3%A9_2005-11-20.JPG","tech:boeuf-bourguignon":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Beef_bourguignon_NYT.jpg/960px-Beef_bourguignon_NYT.jpg","tech:cassoulet":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Bowl_of_cassoulet.JPG/960px-Bowl_of_cassoulet.JPG","tech:gratin-dauphinois":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Gratin_dauphinois.jpg/960px-Gratin_dauphinois.jpg","tech:quiche-lorraine":"https://upload.wikimedia.org/wikipedia/commons/7/7e/Quiche_Lorraine.jpg","tech:tarte-tatin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Tarte_tatin.jpg/960px-Tarte_tatin.jpg","tech:brioche":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Brioche_Nanterre.jpg/960px-Brioche_Nanterre.jpg","tech:chiffonade":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/BasilChiffonade.jpg/960px-BasilChiffonade.jpg","tech:macedoine":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Carottes_r%C3%A2p%C3%A9es.JPG/960px-Carottes_r%C3%A2p%C3%A9es.JPG","tech:paysanne":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Knife_cuts_Greece_French.jpg/960px-Knife_cuts_Greece_French.jpg","tech:jardiniere":"https://upload.wikimedia.org/wikipedia/commons/3/37/Ratatouille_home_cooked.jpg","tech:batonnet":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Knife_cuts_Greece_French.jpg/960px-Knife_cuts_Greece_French.jpg","tech:rondelle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Knife_cuts_Greece_French.jpg/960px-Knife_cuts_Greece_French.jpg","tech:diagonale-biais":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Knife_cuts_Greece_French.jpg/960px-Knife_cuts_Greece_French.jpg","tech:merengue-frances":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Meringues_9027.jpg/960px-Meringues_9027.jpg","tech:merengue-italiano":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Meringues_9027.jpg/960px-Meringues_9027.jpg","tech:ponto-de-calda":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Maltose_syrup.jpg/960px-Maltose_syrup.jpg","tech:chantilly":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Hot_chocolate_%282%29.jpg/960px-Hot_chocolate_%282%29.jpg","tech:creme-patissiere":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Custard.jpg/960px-Custard.jpg","tech:massa-folhada":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Pate_feuilletee_2.jpg/960px-Pate_feuilletee_2.jpg","tech:caramelo-seco":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Caramel-2.jpg/960px-Caramel-2.jpg","tech:mise-en-place":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Mise_en_place_for_hot_station.jpg/960px-Mise_en_place_for_hot_station.jpg","tech:selar":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Crowd_Cow_seared_steak_in_a_cast_iron_pan.jpg/960px-Crowd_Cow_seared_steak_in_a_cast_iron_pan.jpg","tech:deglacear":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Easy_beef_stew_recipe_-_A_Delicious_Twist_on_a_Classic_Stew-_Chinese_Irish_Beef_Stew.webm/960px-Easy_beef_stew_recipe_-_A_Delicious_Twist_on_a_Classic_Stew-_Chinese_Irish_Beef_Stew.webm.jpg","tech:refogar":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Leek-Saut%C3%A9.JPG/960px-Leek-Saut%C3%A9.JPG","tech:brasear":"https://upload.wikimedia.org/wikipedia/commons/8/88/Braised_Ox_Cheek_in_Star_Anise_and_Soy_Sauce.jpg","tech:escalfar-pocher":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Poaching_salmon.jpg/960px-Poaching_salmon.jpg","tech:branqueamento":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Blanching.jpg/960px-Blanching.jpg","tech:reducao":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Reducing_the_sauce.jpg/960px-Reducing_the_sauce.jpg","tech:emulsionar":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Mayonnaise_%281%29.jpg/960px-Mayonnaise_%281%29.jpg","tech:temperar-em-camadas":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Achiote_paste_ingredients.jpg/960px-Achiote_paste_ingredients.jpg","tech:fundo-claro-de-legumes":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Making_stock_for_pho_bo.jpg/960px-Making_stock_for_pho_bo.jpg","tech:fundo-escuro":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Making_stock_for_pho_bo.jpg/960px-Making_stock_for_pho_bo.jpg","tech:demi-glace":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/C%C3%B4te_de_Porc_Fermi%C3%A8re.jpg/960px-C%C3%B4te_de_Porc_Fermi%C3%A8re.jpg","tech:manteiga-noisette":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Beurre_noisette_sauced_halibut_with_vegetables.jpg/960px-Beurre_noisette_sauced_halibut_with_vegetables.jpg","tech:confit":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Duck_Confit_%283375036024%29.jpg/960px-Duck_Confit_%283375036024%29.jpg","tech:cura-seca":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Saucisson_02.JPG/960px-Saucisson_02.JPG","tech:defumacao-caseira":"https://upload.wikimedia.org/wikipedia/commons/a/a2/Picswiss_BE-91-01_Freilichtmuseum_Ballenberg-.jpg","tech:fermentacao-lactica":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Gherkins_and_Onions.JPG/960px-Gherkins_and_Onions.JPG","tech:coccao-em-baixa-temperatura":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Sous_Vide_Cooking.jpg/960px-Sous_Vide_Cooking.jpg","tech:selagem-reversa-reverse-sear":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Duck_Confit_%283375036024%29.jpg/960px-Duck_Confit_%283375036024%29.jpg","tech:espuma-no-sifao":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Earth_to_table_dinner_with_Gunnar_Karl_G%C3%ADslason_%28cropped%29.jpg/960px-Earth_to_table_dinner_with_Gunnar_Karl_G%C3%ADslason_%28cropped%29.jpg","tech:esferificacao-basica":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Esferificaci%C3%B3n_de_T%C3%A9.jpg/960px-Esferificaci%C3%B3n_de_T%C3%A9.jpg","tech:facas-japonesas-yanagiba-deba-e-usuba":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Yanagiba_%28front%29.jpg/960px-Yanagiba_%28front%29.jpg","tech:hira-zukuri":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/241109_Shigaraki_ware_Koga_Shiga_pref_Japan01s3.jpg/960px-241109_Shigaraki_ware_Koga_Shiga_pref_Japan01s3.jpg","tech:usuzukuri":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/241109_Shigaraki_ware_Koga_Shiga_pref_Japan01s3.jpg/960px-241109_Shigaraki_ware_Koga_Shiga_pref_Japan01s3.jpg","tech:shari-arroz-de-sushi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","tech:nigiri":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","tech:makizushi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Maki_rolls.jpg/960px-Maki_rolls.jpg","tech:uramaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","tech:temaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","tech:chirashi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","tech:dashi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Miso_Soup_001.jpg/960px-Miso_Soup_001.jpg","tech:missoshiru":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Miso_Soup_001.jpg/960px-Miso_Soup_001.jpg","tech:tempura":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Tempura_01.jpg/960px-Tempura_01.jpg","tech:karaage":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Chicken_karaage_003.jpg/960px-Chicken_karaage_003.jpg","tech:ramen-caldo-e-tare":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg/960px-Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg","tech:yakisoba":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Yakisoba_-_01.jpg/960px-Yakisoba_-_01.jpg","tech:tataki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/KatsuoTataki.jpg/960px-KatsuoTataki.jpg","tech:mochi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Mochi_002.jpg/960px-Mochi_002.jpg","tech:wagashi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Wagashi_closeup_14.jpg/960px-Wagashi_closeup_14.jpg","tech:cinco-molhos-mae":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/2021_Sos_beszamelowy.jpg/960px-2021_Sos_beszamelowy.jpg","tech:bechamel":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/2021_Sos_beszamelowy.jpg/960px-2021_Sos_beszamelowy.jpg","tech:espagnole":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Sauce_Spagnole-09.JPG/960px-Sauce_Spagnole-09.JPG","tech:beurre-blanc":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Bali_Hai_seared_ahi.jpg/960px-Bali_Hai_seared_ahi.jpg","tech:macaron":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/VanillaMacaron.jpg/960px-VanillaMacaron.jpg","tech:bouillabaisse":"https://upload.wikimedia.org/wikipedia/commons/2/24/Bullabessa.jpg","tech:blanquette":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Blanquette_de_veau_%C3%A0_l%27ancienne_04.jpg/960px-Blanquette_de_veau_%C3%A0_l%27ancienne_04.jpg","tech:pate-brisee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Vegan_Meat_Pie_01_Pengo.jpg/960px-Vegan_Meat_Pie_01_Pengo.jpg","tech:temperagem-de-chocolate":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Chocolate_ganache_layer_of_samoa_cupcake.jpg","tech:tourne":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Knife_cuts_Greece_French.jpg/960px-Knife_cuts_Greece_French.jpg","tech:emince":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Celery_julienne.JPG/960px-Celery_julienne.JPG","tech:hache":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Karotten_brunoise.jpg/960px-Karotten_brunoise.jpg","tech:concasse-de-tomate":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Karotten_brunoise.jpg/960px-Karotten_brunoise.jpg","tech:merengue-suico":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Meringues_9027.jpg/960px-Meringues_9027.jpg","tech:glacage-espelhado":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Chocolate_ganache_layer_of_samoa_cupcake.jpg","tech:descansar-a-carne":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Duck_Confit_%283375036024%29.jpg/960px-Duck_Confit_%283375036024%29.jpg","tech:empratamento":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Desserts.jpg/960px-Desserts.jpg"};
const PHOTO_GENERIC_URLS={"Ice cream":"https://upload.wikimedia.org/wikipedia/commons/f/f3/Vanilla_Ice_Cream_Cone_at_Camp_Manitoulin.jpg","Cake":"https://upload.wikimedia.org/wikipedia/commons/0/04/Pound_layer_cake.jpg","Soup":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Asparagus_soup_%28spargelsuppe%29.jpg/960px-Asparagus_soup_%28spargelsuppe%29.jpg","Salad":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Salad_platter.jpg/960px-Salad_platter.jpg","Rice":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Arroz_carreteiro.jpg/960px-Arroz_carreteiro.jpg","Pasta":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Fettuccine_Alfredo_originals.jpg/960px-Fettuccine_Alfredo_originals.jpg","Pizza":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Pizza-3007395.jpg/960px-Pizza-3007395.jpg","Bread":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Korb_mit_Br%C3%B6tchen.JPG/960px-Korb_mit_Br%C3%B6tchen.JPG","Pie":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Top_down_view_of_peach_pie_%28722379748%29.jpg/960px-Top_down_view_of_peach_pie_%28722379748%29.jpg","Shrimp":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Spicy_fried_King_Prawns.jpg/960px-Spicy_fried_King_Prawns.jpg","Roast chicken":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg/960px-Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg","Beef":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Steak_with_shitaki_mushrooms.jpg/960px-Steak_with_shitaki_mushrooms.jpg","Pork":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Pernil.1.jpg/960px-Pernil.1.jpg","Dessert":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Desserts.jpg/960px-Desserts.jpg","Juice":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Orange_juice_1.jpg/960px-Orange_juice_1.jpg","Smoothie":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Kiwi_Smoothie.jpg/960px-Kiwi_Smoothie.jpg","Sandwich":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Bacon%2C_lettuce%2C_tomato%2C_and_avocado.jpg/960px-Bacon%2C_lettuce%2C_tomato%2C_and_avocado.jpg","Stew":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Lamb-stew.jpg/960px-Lamb-stew.jpg","Curry":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Taj_Mahal_-_Lamb_Curry_Madras.jpg/960px-Taj_Mahal_-_Lamb_Curry_Madras.jpg","Sushi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Sushi_platter.jpg/960px-Sushi_platter.jpg","Chocolate":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Three_Bars_%281%29.jpg/960px-Three_Bars_%281%29.jpg","Cheese":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/International_cheese_platters.jpg/960px-International_cheese_platters.jpg","Fruit salad":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Fruktsallad_%28Fruit_salad%29.jpg/960px-Fruktsallad_%28Fruit_salad%29.jpg","Pancake":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg/960px-Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg","Omelette":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/FoodOmelete.jpg/960px-FoodOmelete.jpg","French fries":"https://upload.wikimedia.org/wikipedia/commons/8/83/French_Fries.JPG","Barbecue":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Barbecued_meats.jpg/960px-Barbecued_meats.jpg","Seafood":"https://upload.wikimedia.org/wikipedia/commons/8/84/MOQUECAB.jpg","Vegetable":"https://upload.wikimedia.org/wikipedia/commons/3/37/Ratatouille_home_cooked.jpg","Cooking":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Agdz-rosino-05.jpg/960px-Agdz-rosino-05.jpg","Knife":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Yanagiba_%28front%29.jpg/960px-Yanagiba_%28front%29.jpg","Sauce":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Lunch_sauces.jpg/960px-Lunch_sauces.jpg","Pastry":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Making_puff_pastry_%28butter_and_Water_dough_%29_5.jpg/960px-Making_puff_pastry_%28butter_and_Water_dough_%29_5.jpg","Coffee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Latte_and_dark_coffee.jpg/960px-Latte_and_dark_coffee.jpg","Tea":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Longjing_tea_steeping_in_gaiwan.jpg/960px-Longjing_tea_steeping_in_gaiwan.jpg","Cocktail":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/15-09-26-RalfR-WLC-0084.jpg/960px-15-09-26-RalfR-WLC-0084.jpg","Breakfast":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Breakfast_at_the_Black_Bear_Diner.jpg/960px-Breakfast_at_the_Black_Bear_Diner.jpg","Snack":"https://upload.wikimedia.org/wikipedia/commons/9/91/Gorp.jpg"};
const PHOTO_CACHE_KEY="caderno-photo-urls-v2";
let photoUrlCache=null;
function loadPhotoUrlCache(){
 if(photoUrlCache)return photoUrlCache;
 try{photoUrlCache=JSON.parse(localStorage.getItem(PHOTO_CACHE_KEY)||"{}")}catch(e){photoUrlCache={}}
 return photoUrlCache;
}
function savePhotoUrlCache(){try{localStorage.setItem(PHOTO_CACHE_KEY,JSON.stringify(loadPhotoUrlCache()))}catch(e){}}
function genericPhoto(item){
 const n=norm((item&&item.name)||"");
 const G=PHOTO_GENERIC_URLS;
 if(/sorvete|gelado/.test(n))return G["Ice cream"];
 if(/sopa|soupe|caldo|canja/.test(n))return G["Soup"];
 if(/salada|salade/.test(n))return G["Salad"];
 if(/pizza/.test(n))return G["Pizza"];
 if(/suco|vitamina/.test(n))return G["Juice"];
 if(/bolo|tarte|torta|gateau/.test(n))return G["Cake"];
 if(/pao|pain|brioche|croissant/.test(n))return G["Bread"];
 if(/camarao|peixe|caranguejo|siri|lula|mexilh|marisco|pescado|atum|salmao/.test(n))return G["Seafood"];
 if(/frango|galinha|peru|chester|pato/.test(n))return G["Roast chicken"];
 if(/carne|bife|file|picanha|costela/.test(n))return G["Beef"];
 if(/porco|pernil|lombo|bacon|linguica|presunto/.test(n))return G["Pork"];
 if(/massa|macarrao|lasanha|nhoque|espaguete|penne|fusilli|fettuccine/.test(n))return G["Pasta"];
 if(/arroz|risoto|baiao/.test(n))return G["Rice"];
 if(/cafe/.test(n))return G["Coffee"];
 if(/cha/.test(n))return G["Tea"];
 if(/chocolate/.test(n))return G["Chocolate"];
 if(/queijo/.test(n))return G["Cheese"];
 return G["Dessert"]||"";
}
function knownPhoto(kind,id){
 const key=kind+":"+id;
 if(PHOTO_SEED[key])return PHOTO_SEED[key];
 const c=loadPhotoUrlCache()[key];
 if(c&&c.url)return c.url;
 const item=(C.techniques||[]).find(t=>t.id===id);
 return item?genericPhoto(item):"";
}
const PHOTO_STOP=new Set(["de","do","da","dos","das","com","e","em","no","na","ao","a","o","the","of","au","aux","et","la","le","les","paraense","maranhense","caseiro","caseira","tradicional","festa","feira","classico","classica"]);
function photoTokens(s){return norm(String(s||"").replace(/\(.*?\)/g," ")).split(/[^a-z0-9]+/).filter(t=>t.length>2&&!PHOTO_STOP.has(t))}
function photoQueries(item){
 const seen=new Set(),qs=[];
 const add=q=>{q=q.trim();if(q&&!seen.has(q)){seen.add(q);qs.push(q)}};
 for(const raw of [item.name,item.pt]){
  const t=photoTokens(raw);
  if(!t.length)continue;
  const phrase=String(raw).replace(/\(.*?\)/g," ").trim().split(/\s+/).slice(0,3).join(" ");
  if(phrase.split(/\s+/).length>1)add('intitle:"'+phrase+'"');
  add("intitle:"+t.slice(0,3).join(" ")+' deepcategory:"Food"');
  add("intitle:"+t.slice(0,3).join(" "));
  if(t.length>2)add("intitle:"+t.slice(0,2).join(" "));
  if(t.length===1)add("intitle:"+t[0]);
  else if(t[0].length>=6&&!PHOTO_GENERIC.has(t[0]))add("intitle:"+t[0]+' deepcategory:"Food"');
 }
 return qs.slice(0,8);
}
const PHOTO_REJECT=/(map|logo|diagram|illustration|drawing|icon|flag|coat of arms|menu board|restaurant interior|chef portrait|maison|statue|portrait|castle|chateau|château|church|museum|magazine|painting|festival|book cover|house in|street|chien|for dog|dog chew|pet food|raw|uncooked|live|aquarium|zoo|field|farm|market|plant|tree|flower|beach|lake|stadium|package|packaging|seeds|grain|powder|flour|dried|botanical|species|landscape|micrometer|tongue)/i;
const PHOTO_GENERIC=new Set(["arroz","bolo","sopa","salada","suco","sorvete","farofa","mousse","torta","frango","peixe","carne","molho","creme","doce","pao","massa","caldo","ensopado","gratin","tarte","quiche","galette","soupe","salade"]);
const PHOTO_FOOD_CAT=/(food|cuisine|dish|dessert|cake|soup|salad|cooking|culinary|meal|drink|beverage|bread|pastry|sushi|pasta|pizza|cheese|fruit|vegetable|meat|seafood|breakfast|snack|confection|ice cream|chocolate|recipe|kitchen|broth|sauce|cream|whipped|grill|roast|fried|baked)/i;
const PHOTO_BAD_CAT=/(painting|portrait|building|castle|church|coat of arms|statue|sculpture|landscape|museum|town|village|festival|people|person|architecture|exterior|interior of|featured pictures of|maps|flags|pet food|dog food|cat food|for dogs|for cats)/i;
async function commonsPhoto(item){
 const tokens=[...new Set(photoTokens(item.name).concat(photoTokens(item.pt)))];
 for(const q of photoQueries(item)){
  const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:q,gsrnamespace:"6",gsrlimit:"8",prop:"imageinfo",iiprop:"url|size|mime|extmetadata",iiurlwidth:"800"});
  let data;
  try{
   const res=await fetch("https://commons.wikimedia.org/w/api.php?"+params.toString().replace(/\+/g,"%20"));
   if(!res.ok)continue;
   data=await res.json();
  }catch(e){
   try{
    const res2=await fetch("https://commons.wikimedia.org/w/api.php?"+params.toString().replace(/\+/g,"%20"));
    if(!res2.ok)return null;
    data=await res2.json();
   }catch(e2){return null}
  }
  if(data.error)return null; // busca ocupada/limite: tenta de novo depois, sem guardar negativo
  const pages=Object.values((data.query&&data.query.pages)||{}).sort((a,b)=>(a.index||99)-(b.index||99));
  for(const p of pages){
   const ii=(p.imageinfo||[])[0];
   if(!ii||!["image/jpeg","image/png","image/webp"].includes(ii.mime))continue;
   if((ii.width||0)<400)continue;
   const file=String(p.title||"").replace(/^File:/,"");
   if(PHOTO_REJECT.test(file))continue;
   const cats=String(((ii.extmetadata||{}).Categories||{}).value||"");
   const isFood=PHOTO_FOOD_CAT.test(cats);
   if(PHOTO_BAD_CAT.test(cats)&&!isFood)continue;
   const ft=new Set(photoTokens(file.replace(/[_-]/g," ")));
   const head=tokens.slice(0,3);
   const overlap=head.filter(t=>ft.has(t)||[...ft].some(f=>f.length>3&&(f.includes(t)||t.includes(f))));
   if(overlap.length>=2||(overlap.length===1&&isFood&&overlap[0]===head[0]&&!PHOTO_GENERIC.has(head[0]))){
    return (ii.thumburl||ii.url||"").split("?")[0];
   }
  }
 }
 return "";
}
async function wikiPhoto(item){
 const titles=[];
 const add=t=>{t=String(t||"").replace(/\(.*?\)/g," ").trim();if(t&&!titles.includes(t))titles.push(t)};
 add(item.name);add(item.pt);
 for(const lang of ["pt","en","fr"]){
  try{
   const params=new URLSearchParams({action:"query",format:"json",origin:"*",prop:"pageimages",piprop:"thumbnail",pithumbsize:"800",redirects:"1",titles:titles.join("|")});
   const res=await fetch("https://"+lang+".wikipedia.org/w/api.php?"+params.toString());
   if(!res.ok)continue;
   const data=await res.json();
   for(const p of Object.values((data.query&&data.query.pages)||{})){
    if(p.thumbnail&&p.thumbnail.width>=280&&!PHOTO_REJECT.test(decodeURIComponent(p.thumbnail.source)))return p.thumbnail.source.split("?")[0];
   }
  }catch(e){}
 }
 return "";
}
const photoInFlight={};
async function resolvePhoto(kind,item){
 const key=kind+":"+item.id;
 const known=knownPhoto(kind,item.id);
 if(known)return known;
 const cache=loadPhotoUrlCache();
 const neg=cache[key];
 if(neg&&!neg.url&&Date.now()-(neg.at||0)<7*86400000)return "";
 if(photoInFlight[key])return photoInFlight[key];
 photoInFlight[key]=(async()=>{
  let url=await wikiPhoto(item);
  if(!url)url=await commonsPhoto(item);
  if(url===null)return ""; // erro de rede: não guarda resultado negativo
  cache[key]={url:url||"",at:Date.now()};
  savePhotoUrlCache();
  return url||"";
 })();
 try{return await photoInFlight[key]}finally{delete photoInFlight[key]}
}
async function ensurePhoto(kind,item,timeoutMs=4500){
 try{
  return await Promise.race([resolvePhoto(kind,item),new Promise(r=>setTimeout(()=>r(knownPhoto(kind,item.id)),timeoutMs))]);
 }catch(e){return knownPhoto(kind,item.id)}
}
function realPhotoHTML(kind,item,cls,emoji,style){
 const known=knownPhoto(kind,item.id);
 return `<div class="${cls} has-real-photo" ${style?`style="${style}"`:""} aria-hidden="true"><span class="photo-fallback">${emoji}</span><img class="real-photo${known?" show":""}" ${known?`src="${esc(known)}"`:""} alt="${esc(item.name||"")}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-photo-kind="${kind}" data-photo-id="${esc(item.id)}"></div>`;
}
let photoObserver=null;
function hydratePhotos(root=document){
 const imgs=$$("img.real-photo[data-photo-kind]",root).filter(img=>!img.dataset.photoBound);
 if(!imgs.length)return;
 const load=async img=>{
  if(img.dataset.photoBound)return;img.dataset.photoBound="1";
  const kind=img.dataset.photoKind,id=img.dataset.photoId;
  const item=(C.techniques||[]).find(t=>t.id===id);
  if(!item)return;
  img.addEventListener("load",()=>img.classList.add("show"),{once:true});
  img.addEventListener("error",()=>{img.classList.remove("show");img.removeAttribute("src")},{once:true});
  const url=img.getAttribute("src")||await resolvePhoto(kind,item);
  if(url&&img.isConnected&&img.getAttribute("src")!==url)img.src=url;
  else if(url&&img.complete&&img.naturalWidth)img.classList.add("show");
 };
 if("IntersectionObserver" in window){
  if(!photoObserver)photoObserver=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){photoObserver.unobserve(e.target);load(e.target)}
  },{rootMargin:"320px"});
  imgs.forEach(img=>photoObserver.observe(img));
 }else imgs.forEach(load);
}

function starsHTML(value,action,id){
 const decor=action==="tech-star-behind";
 let h=`<span class="stars" ${decor?'aria-hidden="true"':'role="radiogroup" aria-label="Estrelas"'}>`;
 for(let i=1;i<=5;i++)h+=`<button type="button" class="${i<=value?"on":""}" data-action="${action}" data-value="${i}" ${id?`data-id="${esc(id)}"`:""} ${decor?'tabindex="-1" aria-hidden="true"':`aria-label="${i} estrelas"`}>${i<=value?"★":"☆"}</button>`;
 return h+"</span>";
}
function lines(txt){return String(txt||"").split("\n").map(x=>x.trim()).filter(Boolean)}
function seededIndex(seed,len){let h=2166136261;for(const ch of seed){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return Math.abs(h)%Math.max(1,len)}

/* ---------- comemorações ---------- */
function easterSunday(year){const a=year%19,b=Math.floor(year/100),cc=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(cc/4),k=cc%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;return new Date(year,month-1,day)}
function nthSunday(year,month,n){const d=new Date(year,month-1,1);d.setDate(1+((7-d.getDay())%7)+(n-1)*7);return d}
function celebDate(c,year){
 const easter=easterSunday(year),add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
 if(c.id==="carnaval")return add(easter,-47);
 if(c.id==="quarta-de-cinzas-e-quaresma")return add(easter,-46);
 if(c.id==="semana-santa")return add(easter,-2);
 if(c.id==="pascoa")return easter;
 if(c.id==="dia-das-maes")return nthSunday(year,5,2);
 if(c.id==="dia-dos-pais")return nthSunday(year,8,2);
 return new Date(year,(c.month||1)-1,c.day||1);
}
function activeCelebration(){
 const list=C.celebrations||[]; if(!list.length)return null;
 if(S.home.previewCeleb){const p=list.find(c=>c.id===S.home.previewCeleb);if(p)return{...p,days:daysUntil(p),preview:true}}
 const now=new Date();now.setHours(0,0,0,0);
 let best=null;
 for(const c of list){
  for(const y of [now.getFullYear(),now.getFullYear()+1]){
   const d=celebDate(c,y);const diff=Math.round((d-now)/86400000);
   if(diff>=0&&diff<=21&&(!best||diff<best.days))best={...c,days:diff};
  }
 }
 if(best)return best;
 let next=null;
 for(const c of list){const days=daysUntil(c);if(!next||days<next.days)next={...c,days}}
 return next;
}
function daysUntil(c){
 const now=new Date();now.setHours(0,0,0,0);
 let d=celebDate(c,now.getFullYear());
 if(d<now)d=celebDate(c,now.getFullYear()+1);
 return Math.round((d-now)/86400000);
}
function applyCelebrationFx(){
 const box=$("#celebration-fx");
 if(!S.settings.celebrationsOn){box.innerHTML="";box.dataset.theme="";return}
 const c=activeCelebration();if(!c){box.innerHTML="";box.dataset.theme="";return}
 const theme=c.theme||"";
 /* Não recria as luzinhas a cada render: só quando o tema muda. */
 if(box.dataset.theme===theme&&box.children.length)return;
 box.innerHTML="";
 box.dataset.theme=theme;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 // fio de luzinhas / bandeirinhas no topo
 const garlandThemes={natal:"lights",reveillon:"lights",junina:"bunting",carnaval:"bunting",criancas:"bunting",pascoa:"bunting"};
 if(garlandThemes[theme]){
  const g=document.createElement("div");g.className="fx-garland "+garlandThemes[theme];g.setAttribute("aria-hidden","true");
  const colors=["#e63946","#f4a261","#ffd60a","#2a9d8f","#4361ee","#ff5d8f"];
  for(let i=0;i<18;i++){
   const b=document.createElement("span");
   b.className=garlandThemes[theme]==="lights"?"fx-bulb":"fx-flag";
   b.style.setProperty("--c",colors[i%colors.length]);
   b.style.animationDelay=(i%2?0.55:0)+"s";
   g.appendChild(b);
  }
  box.appendChild(g);
 }
 if(reduced)return;
 // Natal sem neve caindo (pedido do Vitor): ficam só as luzinhas no topo.
 if(theme==="natal")return;
 // pecinhas caindo/subindo conforme o tema
 const confetti=["#e63946","#f4a261","#ffd60a","#2a9d8f","#4361ee","#ff5d8f"];
 const glyphs={reveillon:["✨","🎆","⭐"],pascoa:["🌸","🥚","🌷"],junina:["🔥","⭐","🎏"],namorados:["❤️","💕","💗"],halloween:["🎃","🦇","🕸️"],maes:["🌸","💐","🌷"],pais:["⭐","✨"],criancas:["⭐","🎈"],carnaval:["🎉","🎊"]};
 const confettiThemes=["carnaval","reveillon","criancas"];
 const riseThemes=["namorados","maes"];
 const g=glyphs[theme]||["✨",c.emoji||"🎉"];
 const n=14;
 for(let i=0;i<n;i++){
  const s=document.createElement("span");
  const isConfetti=confettiThemes.includes(theme)&&i%2===0;
  s.className="fx-piece"+(isConfetti?" fx-confetti":"")+(riseThemes.includes(theme)?" fx-rise":"");
  if(isConfetti)s.style.background=confetti[i%confetti.length];
  else s.textContent=g[i%g.length];
  s.style.left=((i*37)%100)+"vw";
  s.style.fontSize=(11+(i%5)*3)+"px";
  s.style.setProperty("--sway",((i%3)-1)*26+"px");
  s.style.animationDuration=(8+(i%6)*2.2)+"s";
  s.style.animationDelay=(-i*1.35)+"s";
  box.appendChild(s);
 }
}
function renderLetter(){
 const slot=$("#letter-slot");slot.innerHTML="";
 if(S.tab!=="inicio"||!S.settings.celebrationsOn)return;
 const c=activeCelebration();if(!c)return;
 const b=document.createElement("button");
 b.className="float-letter";b.type="button";
 // Posição padrão: cartinha pequena à esquerda, sobre o começo da
 // primeira seção do Início, sem cobrir foto, placas nem frase do perfil.
 // Posição salva antiga sobre o perfil é ignorada.
 const profileEl=document.querySelector(".profile-top");
 const cardEl=document.querySelector(".home-first");
 const profileBottom=profileEl?profileEl.getBoundingClientRect().bottom:0;
 const defaultY=cardEl?Math.round(cardEl.getBoundingClientRect().top-52):Math.round(innerHeight*0.46);
 b.setAttribute("aria-label","Abrir cartão de "+c.name);
 b.innerHTML=`<span class="env" style="display:block"><span class="letter-top"><span class="holly" aria-hidden="true">🌿🍒</span><span class="days">${c.days===0?"É hoje!":c.days===1?"Falta 1 dia":"Faltam "+c.days+" dias"}</span></span><span class="nm" style="display:block">${esc(c.name)}</span><span class="open-hint">✉ Toque para abrir</span></span>`;
 slot.appendChild(b);
 /* Limita a cartinha à tela, acima da navegação inferior e fora do
    botão Nova, usando o tamanho real dela. */
 const clampPos=(x,y)=>{
  const wdt=b.offsetWidth||136,hgt=b.offsetHeight||76;
  const nav=document.querySelector("#bottom-nav");
  const navH=nav?(nav.offsetHeight||72):72;
  x=Math.max(6,Math.min(x,Math.max(6,innerWidth-wdt-6)));
  y=Math.max(10,Math.min(y,Math.max(10,innerHeight-navH-hgt-8)));
  const nova=document.querySelector("#nova-btn");
  if(nova){
   const r=nova.getBoundingClientRect();
   if(r.width&&x<r.right+6&&x+wdt>r.left-6&&y<r.bottom+6&&y+hgt>r.top-6){
    const above=r.top-hgt-8;
    if(above>=10)y=above;else x=Math.max(6,r.left-wdt-8);
   }
  }
  return{x:Math.round(x),y:Math.round(y)};
 };
 let pos=S.settings.letterPos;
 if(!pos||typeof pos.x!=="number"||typeof pos.y!=="number")pos={x:6,y:defaultY};
 pos=clampPos(pos.x,pos.y);
 b.style.left=pos.x+"px";b.style.top=pos.y+"px";
 /* Arrastar suave: segue o dedo juntando os movimentos num desenho por
    quadro, sem abrir ao arrastar; toque rápido abre a mensagem. A posição
    onde ele solta fica salva, em qualquer lugar da tela. */
 let drag=null,raf=0,pending=null;
 const applyPending=()=>{
  raf=0;if(!pending)return;
  const p=clampPos(pending.x,pending.y);
  b.style.left=p.x+"px";b.style.top=p.y+"px";
  const tilt=Math.max(-4,Math.min(4,pending.dx*0.02));
  b.style.transform=`rotate(${tilt.toFixed(2)}deg) scale(1.04)`;
  pending=null;
 };
 const endDrag=()=>{
  if(!drag)return;
  if(raf)cancelAnimationFrame(raf);
  applyPending();
  const moved=drag.moved;drag=null;
  b.classList.remove("letter-dragging");b.style.transform="";
  if(moved){
   S.settings.letterPos={x:parseFloat(b.style.left)||0,y:parseFloat(b.style.top)||0};
   save();b._justDragged=true;setTimeout(()=>b._justDragged=false,350);
  }
 };
 b.addEventListener("pointerdown",e=>{
  if(e.isPrimary===false||(e.button!=null&&e.button>0))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,
   left:parseFloat(b.style.left)||b.offsetLeft||0,
   top:parseFloat(b.style.top)||b.offsetTop||0,moved:false};
  try{b.setPointerCapture(e.pointerId)}catch(_){}
 });
 b.addEventListener("pointermove",e=>{
  if(!drag||(drag.id!=null&&e.pointerId!==drag.id))return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)>8){drag.moved=true;b.classList.add("letter-dragging")}
  if(drag.moved){
   e.preventDefault();
   pending={x:drag.left+dx,y:drag.top+dy,dx};
   if(!raf)raf=requestAnimationFrame(applyPending);
  }
 });
 b.addEventListener("pointerup",e=>{if(drag&&(drag.id==null||e.pointerId===drag.id))endDrag()});
 /* Toque simples, clique e teclado (Enter/Espaço) abrem o cartão;
    arrastar move sem abrir. Se o gesto for cancelado, a cartinha fica
    onde está (não volta nem some). */
 b.addEventListener("pointercancel",()=>endDrag());
 b.addEventListener("dragstart",e=>e.preventDefault());
 b.addEventListener("click",()=>{if(!b._justDragged)openCelebrationCard(c)});
}
function openCelebrationCard(c){
 const models=A.christmas||[];
 const isNatal=c.id==="natal"||c.theme==="natal";
 const model=models[S.settings.christmasModel%Math.max(1,models.length)];
 const days=c.days===0?"É hoje!":c.days===1?"Falta 1 dia":("Faltam "+c.days+" dias");
 const period=isNatal?"dezembro inteiro, até o dia 26":(c.period||"");
 /* Frase do cartão de Natal aprovada pelo Vitor, exatamente como ele
    aprovou — vale mesmo se o dado salvo/cache antigo trouxer outra. */
 const message=isNatal?"Neste Natal, que cada receita vire um abraço, cada sabor conte uma história e a mesa reúna quem você ama. Feliz Natal!":(c.message||"Que esta data traga sabor, carinho e a mesa cheia de quem você ama.");
 openModal(`
  <div class="celeb-open">
   <div class="xmas-card letter-open-anim" ${isNatal&&model?`style="background-image:url('${esc(model.src)}')"`:`style="background:linear-gradient(160deg,#fdf3d8,#f3e2ba)"`}>
    <div class="xmas-inner">
     <div class="xmas-title"><span class="xmas-emoji">${c.emoji||"💌"}</span><span class="xmas-name">${esc(c.name)}</span></div>
     <div class="xmas-meta">${period?`<span class="xmas-period">${esc(period)}</span>`:""}<span class="xmas-days">${days}</span></div>
     <p class="xmas-msg">${esc(message)}</p>
     <div class="xmas-divider"><span></span><b>★</b><span></span></div>
    </div>
   </div>
   ${isNatal&&models.length?`<button type="button" class="xmas-model-btn" data-action="christmas-models">Escolher modelo do cartão</button>`:""}
   <button type="button" class="xmas-close-btn" data-close>Fechar cartão</button>
  </div>`,"celeb-sheet");
}
function openChristmasModels(c){
 const models=A.christmas||[];
 openModal(`
  <div class="modal-head"><h2>🎨 Modelo do cartão</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <div class="opt-grid xmas-models">${models.map((m,i)=>`<button type="button" class="opt-card ${i===S.settings.christmasModel?"selected":""}" data-action="christmas-model" data-value="${i}"><img src="${esc(m.src)}" alt="">${esc(m.name||("Modelo "+(i+1)))}</button>`).join("")}</div>
  <div class="btn-row" style="justify-content:center"><button type="button" class="xmas-close-btn" data-action="christmas-back">⌃&nbsp; Voltar ao cartão</button></div>`,"celeb-sheet");
}
/* ---------- perfil ---------- */
function bannerSrc(){if(S.profile.banner==="minha-foto"&&S.profile.bannerImg)return S.profile.bannerImg;const t=(A.tops||[]).find(x=>x.id===S.profile.banner);return t?t.src:""}
function frameSrc(){const f=(A.borders||[]).find(x=>x.id===S.profile.frame);return f?f.src:""}
function plateSrc(){const p=(A.plates||[]).find(x=>x.id===S.profile.namePlate);return p?p.src:""}
function profilePhotoSrc(){return S.profile.photo||A.profilePhoto||""}
function profileHTML(){
 const fade=Math.max(0,Math.min(100,Number(S.profile.bannerFade)||0));
 const top=bannerSrc();
 return `<section class="profile-top" aria-label="Seu perfil">
  ${S.profile.banner!=="sem-desenho"&&top?`<div class="banner" style="background-image:url('${esc(top)}')"></div><div class="banner-fade" style="opacity:${.35+fade/100*.65}"></div>`:""}
  <button class="dots-btn" data-action="open-menu" aria-label="Opções do aplicativo">⋮</button>
  <div class="profile-inner">
   <button type="button" class="profile-photo-wrap" data-action="edit-profile" style="border:0;background:transparent;padding:0" aria-label="Editar perfil">
    ${profilePhotoSrc()?`<img class="profile-photo" src="${esc(profilePhotoSrc())}" alt="Sua foto">`:`<span class="profile-photo" style="display:grid;place-items:center;font-size:2.6rem;background:#fff8ea">👨‍🍳</span>`}
    ${frameSrc()?`<img class="profile-frame" src="${esc(frameSrc())}" alt="">`:""}
    <span class="profile-camera" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg></span><span class="profile-stars">★<span class="mid">★</span>★</span>
   </button>
   <div class="profile-main" style="font-family:${fontFamily(S.profile.font)}">
    <button type="button" class="name-plate" data-action="edit-profile" style="border:0;background:transparent;padding:0" aria-label="Editar perfil">
     ${plateSrc()?`<img src="${esc(plateSrc())}" alt="">`:""}
     <span class="pname">${esc(S.profile.name||"Victor")}</span>
    </button>
    ${S.profile.role?`<div><span class="role-plate">${plateSrc()?`<img src="${esc(plateSrc())}" alt="">`:""}<b>${esc(S.profile.role)}</b></span></div>`:""}
    ${S.profile.subtitle?`<p class="profile-phrase">${esc(S.profile.subtitle)}</p>`:""}
   </div>
  </div>
 </section>`;
}
const HEAD_ICONS={"Receitas":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><path d=\"M12 6c-2-1.6-4.5-2-8-2v14c3.5 0 6 .4 8 2 2-1.6 4.5-2 8-2V4c-3.5 0-6 .4-8 2z\"/><path d=\"M12 6v14\"/></svg>","Menus":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><path d=\"M7 3v7M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 10v11\"/><path d=\"M17 3c-1.8 1.5-2.5 4-2.5 6.5 0 2 .8 3 2.5 3V21M17 3v18\"/></svg>","Técnicas":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"><path d=\"m12 4 9 4.5-9 4.5-9-4.5z\"/><path d=\"m3.5 12.5 8.5 4.2 8.5-4.2\"/><path d=\"m3.5 16.5 8.5 4.2 8.5-4.2\"/></svg>","Lista":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><path d=\"M5 10h14l-1.4 9a2 2 0 0 1-2 1.7H8.4a2 2 0 0 1-2-1.7z\"/><path d=\"M8.5 10 12 4l3.5 6\"/><path d=\"M9.5 14v3M14.5 14v3\"/></svg>","Favoritos":"<svg viewBox=\"0 0 24 24\" fill=\"#c62828\" stroke=\"#c62828\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><path d=\"M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z\"/></svg>"};
function pageHead(title,sub){
 return `<div class="page-head"><span class="head-ic">${HEAD_ICONS[title]||""}</span><div class="head-txt"><h1>${esc(title)}</h1>${sub?`<p class="head-sub">${sub}</p>`:""}</div></div>`;
}
/* ---------- telas ---------- */
function homeHTML(){
 const favs=S.recipes.filter(r=>r.favorite);
 let fav=null;
 if(favs.length){
  fav=favs.find(r=>r.page===S.home.favPage);
  if(!fav){fav=favs[seededIndex("fav-"+todayKey(),favs.length)];S.home.favPage=fav.page}
 }
 const techs=C.techniques||[];
 let tech=techs.find(t=>t.id===S.home.techId);
 if(!tech&&techs.length){tech=techs[seededIndex("tech-"+todayKey(),techs.length)];S.home.techId=tech.id}
 const tips=C.tips||[];
 const tip=tips.length?tips[((S.home.tipIndex%tips.length)+tips.length)%tips.length]:"";
 return `${profileHTML()}
 <h2 class="section-title home-first"><span class="heart-red">♥</span> Minha favorita</h2>
 <p class="section-sub">Uma receita marcada com o coração aparece aqui.</p>
 ${fav?`<article class="card" style="padding:0;overflow:hidden">
   ${recipePhoto(fav)?`<img src="${esc(recipePhoto(fav))}" alt="" style="width:100%;height:240px;object-fit:cover;display:block">`:`<div class="fav-emoji-photo">${dishEmoji(fav.name)}</div>`}
   <div style="padding:15px 17px">
    <span class="cat-tag">${esc(fav.category)}</span><h3 style="margin:7px 0 4px;font-size:1.4rem">${esc(fav.name)}</h3>
    <div class="meta-line"><span>⏱️ ${esc(fav.prepTime||"")}</span><span>👥 ${esc(fav.servings||"")}</span></div>
    <div class="btn-row"><button type="button" class="btn small" data-action="open-recipe" data-page="${fav.page}">Abrir receita</button>
    <button type="button" class="btn soft small" data-action="fav-outra">Outra favorita</button></div>
   </div></article>`
 :`<div class="card empty fav-empty"><span class="big heart-outline">♡</span><b class="empty-title">Nenhuma favorita ainda.</b><p>Toque no coração de uma receita para marcá-la como favorita — uma delas passa a aparecer aqui no Início, sempre à mão.</p><button type="button" class="btn" data-action="tab" data-tab="receitas">Ver minhas receitas</button></div>`}
 ${tech?`<div class="section-head-row"><h2 class="section-title">≋ Carta de técnica</h2><span class="section-side">${techs.length} cartas no baralho</span></div>
 <p class="section-sub">Toque para abrir o baralho nela.</p>
 <article class="card" style="padding:0;overflow:hidden">
  ${realPhotoHTML("tech",tech,"tech-photo",tech.emoji||"🔪","height:150px;font-size:4.6rem")}
  <div class="tech-body"><span class="cat-tag">${esc(tech.cat)}</span><h3>${esc(tech.name)}</h3><p>${esc(tech.what)}</p>
  <div class="btn-row"><button type="button" class="btn small" data-action="goto-tech" data-id="${esc(tech.id)}">Ver no baralho</button>
  <button type="button" class="btn soft small" data-action="tech-outra">Outra carta</button></div></div>
 </article>`:""}
 <h2 class="section-title">✨ Para inspirar sua cozinha</h2>
 <div class="card"><p style="line-height:1.65;margin:0">${esc(tip)}</p>
 <div class="btn-row"><button type="button" class="btn soft small" data-action="tip-outra">Outra inspiração</button></div></div>
 <h2 class="section-title">🏆 Conquistas em destaque</h2>
 ${S.achievements.length?S.achievements.slice(0,3).map(a=>achievementCardHTML(a)).join(""):`<div class="card empty"><span class="big">🏆</span>Quando você registrar uma conquista em Favoritos, ela aparece aqui.</div>`}
 <button type="button" class="cover-link" data-action="open-cover">Ver a capa do caderno</button></div>`;
}
function updateRecipesArea(){
 const area=$("#recipes-area");if(!area){render();return}
 const y=window.scrollY;
 area.outerHTML=recipesHTML();
 bindSearches();hydratePhotos($("#recipes-area"));
 const strip=$("#recipes-area .cat-strip"),act=strip&&strip.querySelector(".chip.active");
 if(strip&&act&&act.scrollIntoView)act.scrollIntoView({block:"nearest",inline:"center"});
 if(Math.abs(window.scrollY-y)>2)window.scrollTo({top:y,behavior:"instant"});
}
const SEA_WORDS=["peixe","salmao","atum","tilapia","bacalhau","sardinha","pescada","robalo","dourado do mar","camarao","caranguejo","siri","lagosta","lula","polvo","marisco","ostra","mexilhao","vieira","frutos do mar","pescado","tucunare","pirarucu","tambaqui","surubim","pintado","anchova","cavala","garoupa","linguado","truta","merluza"];
const FISH_WORDS=["peixe","salmao","atum","tilapia","bacalhau","sardinha","pescada","robalo","tucunare","pirarucu","tambaqui","surubim","pintado","anchova","cavala","garoupa","linguado","truta","merluza"];
function wordIn(text,word){
 const t=" "+norm(text).replace(/[^a-z0-9]+/g," ")+" ";
 return t.includes(" "+norm(word)+" ")||t.includes(" "+norm(word)+"s ");
}
function categoryMatches(cat,r){
 const c=norm(cat);
 const text=r.name+"\n"+(r.ingredients||"");
 if(c==="pescado"||c==="pescados"||c==="frutos do mar")return SEA_WORDS.some(w=>wordIn(text,w));
 if(c==="peixe"||c==="peixes")return FISH_WORDS.some(w=>wordIn(text,w));
 if(r.category===cat)return true;
 const singular=c.endsWith("s")?c.slice(0,-1):c;
 return wordIn(r.name,cat)||wordIn(r.ingredients||"",cat)||wordIn(r.name,singular)||wordIn(r.ingredients||"",singular)||norm(r.name).includes(singular);
}
function recipeCardHTML(r){
 return `<article class="card recipe-card">
  <button type="button" class="heart-btn" data-action="toggle-fav" data-page="${r.page}" aria-label="Favoritar">${r.favorite?"❤️":"🤍"}</button>
  <button type="button" data-action="open-recipe" data-page="${r.page}" style="border:0;background:transparent;padding:0;width:100%;text-align:left">
   ${photoHTML(r)}
   <div class="body"><div class="num">Nº ${String(r.page).padStart(2,"0")} · ${esc(r.category).toUpperCase()}</div>
   <h3>${esc(r.name)}</h3><div class="meta">◷ ${esc(r.prepTime||"")}${r.cookTime?" + "+esc(r.cookTime):""}<br>👥 ${esc(r.servings||"")}</div></div>
  </button>
 </article>`;
}
function recipesHTML(){
 const builtins=["Todas","Doces","Salgados","Acompanhamentos","Outros"];
 const cats=["Todas","Doces","Salgados","Acompanhamentos",...S.categories,"Outros"];
 const q=norm(S.recipeSearch);
 let list=[...S.recipes].sort((a,b)=>a.page-b.page);
 if(S.recipeFilter!=="Todas"){
  if(builtins.includes(S.recipeFilter))list=list.filter(r=>r.category===S.recipeFilter);
  else list=list.filter(r=>categoryMatches(S.recipeFilter,r));
 }
 if(q)list=list.filter(r=>searchMatch(r.name+" "+r.category+" "+(r.ingredients||""),q)||(q==="pescado"&&categoryMatches("Pescado",r))||(q==="peixe"&&categoryMatches("Peixe",r)));
 const counts={};
 cats.forEach(c=>{counts[c]=c==="Todas"?S.recipes.length:builtins.includes(c)?S.recipes.filter(r=>r.category===c).length:S.recipes.filter(r=>categoryMatches(c,r)).length});
 return `<div id="recipes-area">${pageHead("Receitas",`Índice do caderno · ${S.recipes.length} de 200 páginas`)}
 <div class="searchbar compact"><span>🔍</span><input id="recipe-search" type="search" placeholder="Buscar por nome ou ingrediente..." value="${esc(S.recipeSearch)}"></div>
 <div class="cat-bar"><div class="chips cat-strip">${cats.map(c=>`<button type="button" class="chip ${S.recipeFilter===c?"active":""}" data-action="recipe-filter" data-cat="${esc(c)}">${esc(c)} <span class="chip-count">${counts[c]}</span></button>`).join("")}
 <button type="button" class="chip ghost" data-action="new-category">＋ Nova</button></div>${!builtins.includes(S.recipeFilter)?`<button type="button" class="cat-edit-btn" data-action="category-options" aria-label="Editar categoria ${esc(S.recipeFilter)}" title="Editar categoria">⋮</button>`:""}</div>
 ${list.length?`<div class="grid">${list.map(recipeCardHTML).join("")}</div>`:`<div class="card empty"><span class="big">📖</span>Nenhuma receita sua aqui ainda.</div>`}
 <button type="button" class="cover-link" data-action="open-cover">Ver a capa do caderno</button>`;
}
const RP_ICONS={
 bowl:'<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h56"/><path d="M6 8c1 15 11 25 26 25S57 23 58 8"/></svg>',
 clock:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="24" cy="24" r="19"/><path d="M24 13v11l8 5"/></svg>',
 cutlery:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10M7 4v7a5 5 0 0 0 10 0V4M12 14 34 44"/><ellipse cx="36" cy="10" rx="6" ry="8" transform="rotate(28 36 10)"/><path d="M33 16 14 44"/></svg>'};
function recipePageHTML(r){
 const cookLabel=(r.cookLabel||"Tempo de cozimento").replace(/:$/,"");
 return `<article class="recipe-page" style="font-family:${fontFamily(r.font||"classica")}">
  <div class="rp-num">Receita Nº ${String(r.page).padStart(2,"0")}</div>
  <h2 class="rp-title">${esc(r.name)}</h2>
  <div class="rp-rule"></div>
  <div class="rp-meta">
   <div class="rp-meta-cell"><span class="rp-icon rp-icon-bowl">${RP_ICONS.bowl}</span><span class="rp-meta-txt"><b>Tempo de<br>preparo:</b><span>${esc(r.prepTime||"—")}</span></span></div>
   <div class="rp-meta-cell"><span class="rp-icon">${RP_ICONS.clock}</span><span class="rp-meta-txt"><b>${esc(cookLabel)}:</b><span>${esc(r.cookTime||"—")}</span></span></div>
   <div class="rp-meta-cell"><span class="rp-icon">${RP_ICONS.cutlery}</span><span class="rp-meta-txt"><b>Porções:</b><span>${esc(r.servings||"—")}</span></span></div>
  </div>
  <div class="rp-rule"></div>
  <div class="rp-cols">
   <div class="rp-left">
    <h3 class="rp-h rp-h-ing">Ingredientes</h3>
    <ul class="rp-ings">${lines(r.ingredients).map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
    ${r.notes?`<div class="rp-dots"></div><p class="rp-notes"><b>Notas:</b> ${esc(r.notes)}</p>`:""}
   </div>
   <div class="rp-right">
    ${recipePhoto(r)?`<img class="rp-photo" src="${esc(recipePhoto(r))}" alt="${esc(r.name)}">`:`<div class="rp-photo rp-emoji" aria-hidden="true">${dishEmoji(r.name)}</div>`}
    <h3 class="rp-h">Modo de preparo</h3>
    <p class="rp-prep">${esc(r.preparation||"")}</p>
   </div>
  </div>
 </article>`;
}
function openRecipe(page){
 const r=S.recipes.find(x=>x.page===page);if(!r)return;
 openModal(`
 <div class="rp-topbar">
  <button type="button" class="rp-round" data-action="toggle-fav" data-page="${r.page}" aria-label="Favoritar">${r.favorite?"❤️":"🤍"}</button>
  <button class="rp-round" data-close aria-label="Fechar">✕</button>
 </div>
 ${recipePageHTML(r)}
 <div class="btn-row rp-actions">
  <button type="button" class="btn" data-action="share-recipe" data-page="${r.page}">Enviar no WhatsApp</button>
  <button type="button" class="btn soft" data-action="print-recipe" data-page="${r.page}">🖨️ Imprimir</button>
  <button type="button" class="btn soft" data-action="edit-recipe" data-page="${r.page}">✏️ Editar</button>
  <button type="button" class="icon-circle" data-action="recipe-basket" data-page="${r.page}" aria-label="Lista de compras">🧺</button>
  <button type="button" class="btn soft" data-action="memory-keep" data-kind="own" data-id="${r.page}">Guardar em Memória</button>
  <button type="button" class="btn soft" data-action="delete-recipe" data-page="${r.page}">🗑️ Apagar</button>
 </div>`,"recipe-sheet");
}

/* ---------- menus ---------- */
function letterRGBA(hex,strength){
 const h=String(hex||"#33402c").replace("#","");
 const n=parseInt(h.length===3?h.split("").map(c=>c+c).join(""):h,16);
 if(isNaN(n))return hex;
 const a=Math.max(.15,Math.min(1,(strength??100)/100));
 return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;
}
function menuPaperHTML(m){
 const theme=MENU_THEMES.find(t=>t[0]===m.bg)||MENU_THEMES[0];
 const darkBg=["#232323","#0f3d2e","#4a1220","#16294d","#2d3748"].includes(theme[2]);
 const letter=letterRGBA(m.letterColor||(darkBg?"#f7ecd2":"#33402c"),m.letterStrength);
 const bgImg=m.bgImg?`background-image:linear-gradient(rgba(255,253,244,${1-(m.visibility??100)/160}),rgba(255,253,244,${1-(m.visibility??100)/160})),url('${m.bgImg}');`:"";
 return `<article class="menu-paper" style="background-color:${theme[2]};${bgImg}color:${letter};font-family:${fontFamily(m.font||"classica")};filter:brightness(${m.brightness||100}%) saturate(${m.vivid??50}%)">
  <span class="leaf" style="top:8px;left:10px">🌿</span><span class="leaf" style="bottom:8px;right:10px;transform:rotate(160deg)">🌿</span>
  <h2>${esc(m.title||"Menu")}</h2>
  ${m.subtitle?`<div class="sub">${esc(m.subtitle)}</div>`:""}
  ${(m.sections||[]).map(s=>`<h4>${esc(String(s.title||"").toUpperCase())}</h4><div class="items">${esc(s.items||"")}</div>`).join("")}
  ${m.closing?`<div class="closing">${esc(m.closing)}</div>`:""}
 </article>`;
}
function menuCardHTML(m){
 const theme=MENU_THEMES.find(t=>t[0]===m.bg)||MENU_THEMES[0];
 const darkBg=["#232323","#0f3d2e","#4a1220","#16294d","#2d3748"].includes(theme[2]);
 const letter=letterRGBA(m.letterColor||(darkBg?"#f7ecd2":"#33402c"),m.letterStrength);
 const dishes=(m.sections||[]).reduce((n,sec)=>n+lines(sec.items).length,0);
 const bgImg=m.bgImg?`background-image:linear-gradient(rgba(255,253,244,${1-(m.visibility??100)/160}),rgba(255,253,244,${1-(m.visibility??100)/160})),url('${m.bgImg}');background-size:cover;background-position:center;`:"";
 return `<button type="button" class="menu-mini" data-action="open-menu-view" data-id="${m.id}" style="background-color:${theme[2]};${bgImg}color:${letter};font-family:${fontFamily(m.font||"classica")}">
  <span class="leaf" style="top:6px;right:8px">🌿</span><span class="leaf" style="bottom:6px;left:8px;transform:rotate(160deg)">🌿</span>
  <span class="menu-mini-title">${esc(m.title||"Menu")}</span>
  ${(m.sections||[]).map(sec=>`<span class="menu-mini-sec">${esc(String(sec.title||"").toUpperCase())}</span>`).join("")}
  <span class="menu-mini-count">${dishes} pratos</span>
 </button>`;
}
function openMenuView(id){
 const m=S.menus.find(x=>String(x.id)===String(id));if(!m)return;
 openModal(`<div class="modal-head"><h2>${esc(m.title||"Menu")}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 ${menuPaperHTML(m)}
 <div class="btn-row" style="justify-content:center">
  <button type="button" class="btn small" data-action="share-menu" data-id="${m.id}">Enviar no WhatsApp</button>
  <button type="button" class="btn soft small" data-action="print-menu" data-id="${m.id}">🖨️ Imprimir</button>
  <button type="button" class="btn soft small" data-action="edit-menu" data-id="${m.id}">✏️ Editar</button>
  <button type="button" class="btn soft small" data-action="delete-menu" data-id="${m.id}">🗑️ Apagar</button>
 </div>`);
}
function menusHTML(){
 return `<div class="menus-head"><div>${pageHead("Menus","")}</div>
 <button type="button" class="btn" data-action="new-menu">＋ Novo menu</button></div>
 ${S.menus.length?`<div class="grid menus-grid">${S.menus.map(menuCardHTML).join("")}</div>`:`<div class="card empty"><span class="big">🍽️</span>Nenhum menu ainda. Crie o primeiro para o seu evento.</div>`}`;
}
/* ---------- técnicas ---------- */
function techOrder(){
 const all=C.techniques||[];
 if(!S.technique.order.length||S.technique.order.length!==all.length)S.technique.order=all.map(t=>t.id);
 return S.technique.order.map(id=>all.find(t=>t.id===id)).filter(Boolean);
}
function techniquesHTML(){
 const cats=["Todas","Cortes","Confeitaria","Cozinheiro","Chef","Japonesa","Francesa"];
 const all=C.techniques||[];
 let deck=techOrder();
 if(S.technique.filter!=="Todas")deck=deck.filter(t=>t.cat===S.technique.filter);
 const idx=deck.length?((S.technique.index%deck.length)+deck.length)%deck.length:0;
 const front=deck[idx],behind=deck[(idx+1)%deck.length];
 const style=S.technique.style||{};
 const bg=TECH_BGS.find(b=>b[0]===style.background)||TECH_BGS[0];
 const border=(TECH_BORDERS.find(b=>b[0]===style.border)||TECH_BORDERS[0])[2];
 const rated=Object.values(S.technique.ratings||{}).filter(v=>v>0).length;
 const card=t=>t?`<article class="card tech-card ${t===front?"front":"behind"}" ${t===front?'id="tech-front"':""} style="background:${style.bgImg?`url('${style.bgImg}') center/cover`:bg[2]};border:3px solid ${border};font-family:${fontFamily(style.font||"classica")}">
   <div class="tech-photo-wrap">${realPhotoHTML("tech",t,"tech-photo",t.emoji||"🔪")}<span class="cat-tag tech-cat">${esc(t.cat).toUpperCase()}</span></div>
   <div class="tech-body"><h3>${esc(t.name)}</h3>
   <p class="tech-what">${esc(t.what)}</p>
   <h4 class="tech-h">COMO FAZER</h4><ol class="tech-steps">${(t.steps||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
   <div class="tech-tip"><b>♨ DICA DE CHEF</b><p>${esc(t.tip||"")}</p></div>
   <h4 class="tech-h">SUA AVALIAÇÃO</h4>
   <div class="tech-rate" ${t===front?"":'aria-hidden="true"'}>${t===front?starsHTML(S.technique.ratings[t.id]||0,"tech-star"):starsHTML(S.technique.ratings[t.id]||0,"tech-star-behind")}<span class="tech-rate-label">${S.technique.ratings[t.id]?S.technique.ratings[t.id]+" de 5 estrelas":"Ainda sem avaliação"}</span></div>
   </div></article>`:"";
 return `<div class="menus-head"><div>${pageHead("Técnicas","")}</div>
 <button type="button" class="visual-btn" data-action="tech-style" aria-label="Visual da carta">◉ Visual</button></div>
 <div class="cat-bar"><div class="chips cat-strip">${cats.map(c=>`<button type="button" class="chip ${S.technique.filter===c?"active":""}" data-action="tech-filter" data-cat="${c}">${c} <span class="chip-count">${c==="Todas"?all.length:all.filter(t=>t.cat===c).length}</span></button>`).join("")}</div></div>
 <div id="tech-area">${techAreaHTML()}</div>`;
}
function techAreaHTML(){
 const all=C.techniques||[];
 let deck=techOrder();
 if(S.technique.filter!=="Todas")deck=deck.filter(t=>t.cat===S.technique.filter);
 const idx=deck.length?((S.technique.index%deck.length)+deck.length)%deck.length:0;
 const front=deck[idx],behind=deck[(idx+1)%deck.length];
 const style=S.technique.style||{};
 const bg=TECH_BGS.find(b=>b[0]===style.background)||TECH_BGS[0];
 const border=(TECH_BORDERS.find(b=>b[0]===style.border)||TECH_BORDERS[0])[2];
 const rated=Object.values(S.technique.ratings||{}).filter(v=>v>0).length;
 const card=t=>t?`<article class="card tech-card ${t===front?"front":"behind"}" ${t===front?'id="tech-front"':""} style="background:${style.bgImg?`url('${style.bgImg}') center/cover`:bg[2]};border:3px solid ${border};font-family:${fontFamily(style.font||"classica")}">
   <div class="tech-photo-wrap">${realPhotoHTML("tech",t,"tech-photo",t.emoji||"🔪")}<span class="cat-tag tech-cat">${esc(t.cat).toUpperCase()}</span></div>
   <div class="tech-body"><h3>${esc(t.name)}</h3>
   <p class="tech-what">${esc(t.what)}</p>
   <h4 class="tech-h">COMO FAZER</h4><ol class="tech-steps">${(t.steps||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
   <div class="tech-tip"><b>♨ DICA DE CHEF</b><p>${esc(t.tip||"")}</p></div>
   <h4 class="tech-h">SUA AVALIAÇÃO</h4>
   <div class="tech-rate" ${t===front?"":'aria-hidden="true"'}>${t===front?starsHTML(S.technique.ratings[t.id]||0,"tech-star"):starsHTML(S.technique.ratings[t.id]||0,"tech-star-behind")}<span class="tech-rate-label">${S.technique.ratings[t.id]?S.technique.ratings[t.id]+" de 5 estrelas":"Ainda sem avaliação"}</span></div>
   </div></article>`:"";
 return front?`<div class="tech-pos"><b>Carta ${idx+1} de ${deck.length}</b><span>${esc(front.cat)}</span><span class="tech-pos-right">Você avaliou <span data-tech-rated>${rated}</span> de ${all.length}</span></div>
 <div class="deck">${card(behind)}${card(front)}</div>
 <button type="button" class="btn whatsapp-btn" data-action="share-tech" data-id="${esc(front.id)}">✆ Enviar carta no WhatsApp</button>
 <div class="btn-row" style="justify-content:center">
  <button type="button" class="btn soft small" data-action="tech-prev">‹ Anterior</button>
  <button type="button" class="btn soft small" data-action="tech-back">↩ Voltar carta</button>
  <button type="button" class="btn soft small" data-action="tech-shuffle">🔀 Embaralhar</button>
  <button type="button" class="btn small" data-action="tech-next">Próxima ›</button>
  <button type="button" class="btn soft small" data-action="print-tech" data-id="${esc(front.id)}">🖨️ Imprimir</button>
 </div>`:`<div class="card empty"><span class="big">🃏</span>Nenhuma carta nesta categoria.</div>`;
}
/* ---------- lista de compras ---------- */
function purchaseQty(line){
 const l=line.trim();
 const m=l.match(/^([\d.,\/]+)\s*(kg|g|ml|l|litros?|xícaras?|colheres?(?:\s+de\s+(?:sopa|chá))?|unidades?|pacotes?|latas?|caixas?)?\s+(?:de\s+)?(.+)$/i);
 if(!m)return{buy:l,recipe:""};
 const qty=parseFloat(String(m[1]).replace(",","."))||0;
 const unit=(m[2]||"").toLowerCase();const item=m[3];
 let buy;
 if(unit.startsWith("xícara"))buy=qty>=3?"1 kg de "+item:qty>=1.5?"500 g de "+item:"1 pacote pequeno de "+item;
 else if(unit.startsWith("colher"))buy="1 pacote de "+item;
 else if(unit==="g")buy=(qty>=1000?String(qty/1000).replace(".",",")+" kg":Math.ceil(qty/100)*100+" g")+" de "+item;
 else if(unit==="ml")buy=(qty>=1000?String(qty/1000).replace(".",",")+" litro":"1 garrafa/caixinha")+" de "+item;
 else if(unit==="l"||unit.startsWith("litro"))buy=Math.ceil(qty)+" litro"+(qty>1?"s":"")+" de "+item;
 else if(unit==="kg")buy=m[1]+" kg de "+item;
 else if(unit.startsWith("unidade")||!unit)buy=Math.ceil(qty||1)+" "+item;
 else buy=m[1]+" "+unit+" de "+item;
 return{buy:buy.charAt(0).toUpperCase()+buy.slice(1),recipe:l};
}
function productEmoji(name){
 const n=norm(name);
 if(/arroz/.test(n))return"🍚";if(/feijao/.test(n))return"🫘";if(/leite|creme/.test(n))return"🥛";
 if(/ovo/.test(n))return"🥚";if(/frango/.test(n))return"🍗";if(/carne|bife|file|bacon/.test(n))return"🥩";
 if(/peixe|salmao/.test(n))return"🐟";if(/camarao/.test(n))return"🍤";if(/queijo/.test(n))return"🧀";
 if(/chocolate|cacau/.test(n))return"🍫";if(/acucar/.test(n))return"🍬";if(/farinha|trigo/.test(n))return"🌾";
 if(/manteiga/.test(n))return"🧈";if(/tomate/.test(n))return"🍅";if(/cebola|alho/.test(n))return"🧅";
 if(/batata/.test(n))return"🥔";if(/limao/.test(n))return"🍋";if(/morango/.test(n))return"🍓";
 if(/manga/.test(n))return"🥭";if(/maracuja/.test(n))return"🍈";if(/goiaba/.test(n))return"🍐";
 if(/mandioca/.test(n))return"🍠";if(/coco/.test(n))return"🥥";if(/cenoura/.test(n))return"🥕";
 if(/pao/.test(n))return"🍞";if(/cafe/.test(n))return"☕";return"🧺";
}
function createListFrom(name,ingredients,photo,emoji){
 const list={id:uid(),name,photo:photo||"",emoji:emoji||dishEmoji(name),sheet:"pautada",total:"",
  items:lines(Array.isArray(ingredients)?ingredients.join("\n"):ingredients).map(line=>{
   const p=purchaseQty(line);
   return{id:uid(),buy:p.buy,recipe:p.recipe,mark:"",manual:false};
  })};
 S.shoppingLists.unshift(list);save();
 return list;
}
function listsHTML(){
 return `${pageHead("Lista","")}
 ${S.shoppingLists.length?`<div class="grid">${S.shoppingLists.map(l=>`<article class="card recipe-card">
   <button type="button" data-action="open-list" data-id="${l.id}" style="border:0;background:transparent;padding:0;width:100%;text-align:left">
    ${l.photo?`<img class="ph" src="${esc(l.photo)}" alt="">`:`<div class="emoji-ph">${l.emoji||"🧺"}</div>`}
    <div class="body"><h3>${esc(l.name)}</h3><div class="meta">${l.items.length} itens · ${l.items.filter(i=>i.mark==="bought").length} comprados${l.total?` · Total: R$ ${esc(l.total)}`:""}</div></div>
   </button>
   <button type="button" class="trash-btn" data-action="delete-list" data-id="${l.id}" aria-label="Apagar lista">🗑️</button>
  </article>`).join("")}</div>`:`<div class="card empty fav-empty"><span class="big basket-big">🧺</span><b class="empty-title">Nenhuma lista ainda.</b><p>Abra uma das suas receitas e toque na cestinha redonda, ao lado da lixeira: ela cria a lista daquela receita aqui, separada das outras.</p><button type="button" class="btn" data-action="tab" data-tab="receitas">Ver minhas receitas</button></div>`}`;
}
function shopItemHTML(l,i){
 return `<div class="shop-item ${i.mark==="bought"?"done":""}" data-shop-item="${i.id}">
    <span class="prod">${productEmoji(i.buy)}</span>
    <span class="txt"><b>${esc(i.buy)}</b>${i.recipe&&norm(i.recipe)!==norm(i.buy)?`<small>na receita: ${esc(i.recipe)}</small>`:""}</span>
    <button type="button" class="mark-btn ${i.mark==="bought"?"bought":""}" data-action="mark-item" data-list="${l.id}" data-item="${i.id}" data-mark="bought" aria-label="Já comprei" aria-pressed="${i.mark==="bought"}">✓</button>
    <button type="button" class="mark-btn ${i.mark==="missed"?"missed":""}" data-action="mark-item" data-list="${l.id}" data-item="${i.id}" data-mark="missed" aria-label="Não comprei" aria-pressed="${i.mark==="missed"}">✕</button>
    <button type="button" class="mark-btn" data-action="remove-item" data-list="${l.id}" data-item="${i.id}" aria-label="Remover item" style="width:34px;height:34px;font-size:.8rem">🗑️</button>
   </div>`;
}
function listCountText(l){
 const bought=l.items.filter(i=>i.mark==="bought").length;
 return `${l.items.length} ${l.items.length===1?"item":"itens"} · ${bought} comprado${bought===1?"":"s"}`;
}
/* Atualiza só os números da lista (folha aberta e card atrás), sem reabrir nada. */
function syncListUI(l){
 const count=$("#modal-root [data-list-count]");
 if(count)count.textContent=listCountText(l);
 const card=$(`#app [data-action="open-list"][data-id="${l.id}"] .meta`);
 if(card)card.textContent=`${l.items.length} itens · ${l.items.filter(i=>i.mark==="bought").length} comprados${l.total?` · Total: R$ ${l.total}`:""}`;
 const itemsBox=$("#modal-root [data-shop-items]");
 if(itemsBox&&!l.items.length&&!itemsBox.querySelector(".shop-empty"))
  itemsBox.innerHTML=`<p class="empty shop-empty">Lista vazia.</p>`;
}
function openList(id){
 const l=S.shoppingLists.find(x=>x.id===id);if(!l)return;
 const sheet=SHEETS.find(s=>s[0]===l.sheet)||SHEETS[0];
 const dark=l.sheet==="quadro";
 openModal(`
 <div class="modal-head"><h2>🧺 Lista</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="sheet" data-shop-sheet style="background:${sheet[2]};${dark?"color:#f3e9d7":""}">
  <button type="button" class="folha-btn" data-action="list-sheet-toggle" aria-expanded="false" aria-label="Folha da lista">Folha</button>
  ${l.photo?`<img class="recipe-circle" src="${esc(l.photo)}" alt="">`:`<div class="recipe-circle-emoji">${l.emoji||"🧺"}</div>`}
  <h3 style="text-align:center;margin:4px 0 2px;font-size:1.4rem">${esc(l.name)}</h3>
  <div data-list-count style="text-align:center;margin:0 0 12px;opacity:.75;font-size:.9rem">${listCountText(l)}</div>
  <div data-shop-items>${l.items.map(i=>shopItemHTML(l,i)).join("")||`<p class="empty shop-empty">Lista vazia.</p>`}</div>
  <div class="total-box"><span>Total gasto: R$</span><input id="list-total" inputmode="decimal" placeholder="0,00" value="${esc(l.total||"")}"></div>
 </article>
 <div class="folha-picker" data-folha-picker hidden>
  <div class="folha-strip">${SHEETS.map(s=>`<button type="button" class="folha-opt ${l.sheet===s[0]?"selected":""}" data-action="list-sheet" data-list="${l.id}" data-sheet="${s[0]}" aria-label="Folha ${s[1]}"><span class="folha-swatch" style="background:${s[2]}"></span><span class="folha-name">${s[1]}</span></button>`).join("")}</div>
  <button type="button" class="folha-close" data-action="list-sheet-toggle" aria-label="Fechar folhas">✕</button>
 </div>
 <label style="display:block;margin-top:16px">Adicionar item</label>
 <div style="display:flex;gap:9px"><input id="new-item" placeholder="Ex.: 1 pacote de café" style="margin:0"><button type="button" class="btn" data-action="add-item" data-list="${l.id}">Adicionar</button></div>
 <div class="btn-row">
  <button type="button" class="btn" data-action="share-list" data-id="${l.id}">Enviar lista no WhatsApp</button>
  <button type="button" class="btn soft" data-action="print-list" data-id="${l.id}">🖨️ Imprimir</button>
  <button type="button" class="btn soft" data-action="clear-bought" data-id="${l.id}">Limpar os já comprados</button>
 </div>`);
 const total=$("#list-total");
 if(total)total.addEventListener("change",()=>{l.total=total.value.trim();save();syncListUI(l)});
}


/* ---------- favoritos / conquistas / memórias ---------- */
let favTab="favoritos",achFilter="todas",achSearch="",achSort="recentes";
function achievementScore(a){
 const vals=[a.sabor,a.textura,a.historia,a.apresentacao].filter(v=>v>0);
 return vals.length?(vals.reduce((x,y)=>x+y,0)/vals.length):0;
}
function achievementCardHTML(a){
 const score=achievementScore(a);
 return `<article class="card ach-card" style="margin-bottom:13px">
  ${a.photo?`<img class="ach-photo" src="${esc(a.photo)}" alt="">`:`<span class="ach-emoji">${dishEmoji(a.name)}</span>`}
  <div style="flex:1;min-width:0">
   <span class="seal ${a.status==="Fiz"?"fiz":"tentei"}">${esc(a.status||"Tentei")}</span>
   <h3 style="margin:6px 0 2px">${esc(a.name)}</h3>
   <div class="muted small">${esc(a.date||"")} ${esc(a.time||"")} · ⭐ ${score?score.toFixed(1):"—"}</div>
   ${a.story?`<p class="small" style="margin:6px 0 0">${esc(a.story.slice(0,110))}${a.story.length>110?"…":""}</p>`:""}
   <div class="emoji-row">${["❤️","😍","🤤","👏","🔥","🥹"].map(e=>`<button type="button" class="${(a.reactions||[]).includes(e)?"on":""}" data-action="ach-react" data-id="${a.id}" data-emoji="${e}" aria-label="Reagir ${e}">${e}</button>`).join("")}</div>
   <div class="btn-row"><button type="button" class="btn soft small" data-action="open-achievement" data-id="${a.id}">Ver avaliação</button></div>
  </div></article>`;
}
function favoritesHTML(){
 const favs=S.recipes.filter(r=>r.favorite);
 let ach=[...S.achievements];
 if(achFilter!=="todas")ach=ach.filter(a=>a.status===achFilter);
 if(achSearch)ach=ach.filter(a=>searchMatch(a.name+" "+(a.story||""),achSearch));
 ach.sort((x,y)=>achSort==="nota"?achievementScore(y)-achievementScore(x):String(y.date||"").localeCompare(String(x.date||"")));
 return `<div id="fav-area">${pageHead("Favoritos","")}
 <div class="tabs">
  <button type="button" class="${favTab==="favoritos"?"active":""}" data-action="fav-tab" data-tab="favoritos">♥ Favoritos <span class="chip-count">${favs.length}</span></button>
  <button type="button" class="${favTab==="conquistas"?"active":""}" data-action="fav-tab" data-tab="conquistas">🏆 Conquistas <span class="chip-count">${S.achievements.length}</span></button>
  <button type="button" class="${favTab==="memorias"?"active":""}" data-action="fav-tab" data-tab="memorias">▣ Memórias <span class="chip-count">${S.memoryFolders.length}</span></button>
 </div>
 ${favTab==="favoritos"?(favs.length?`<div class="grid">${favs.map(recipeCardHTML).join("")}</div>`:`<div class="card empty fav-empty"><span class="big heart-outline">♡</span><b class="empty-title">Nenhum favorito ainda.</b><p>Toque no coração de uma receita para ela aparecer aqui, sempre à mão.</p><button type="button" class="btn" data-action="tab" data-tab="receitas">Ver minhas receitas</button></div>`):""}
 ${favTab==="conquistas"?`
  <div class="searchbar"><span>🔍</span><input id="ach-search" type="search" placeholder="Buscar conquista…" value="${esc(achSearch)}"></div>
  <div class="chips">
   ${[["todas","Todas"],["Fiz","Fiz"],["Tentei","Tentei"]].map(([v,l])=>`<button type="button" class="chip ${achFilter===v?"active":""}" data-action="ach-filter" data-v="${v}">${l}</button>`).join("")}
   <button type="button" class="chip ${achSort==="recentes"?"active":""}" data-action="ach-sort" data-v="recentes">Mais recentes</button>
   <button type="button" class="chip ${achSort==="nota"?"active":""}" data-action="ach-sort" data-v="nota">Melhor nota</button>
  </div>
  <div class="btn-row" style="margin:0 0 14px"><button type="button" class="btn" data-action="new-achievement">＋ Registrar conquista</button></div>
  ${ach.length?ach.map(achievementCardHTML).join(""):`<div class="card empty"><span class="big">🏆</span>Nenhuma conquista aqui ainda. Fez ou tentou uma receita? Registre o momento!</div>`}`:""}
 ${favTab==="memorias"?`
  <div class="btn-row" style="margin:0 0 14px"><button type="button" class="btn" data-action="new-folder">＋ Nova pasta de memórias</button></div>
  ${S.memoryFolders.length?`<div class="grid">${S.memoryFolders.map(f=>`<article class="card folder-card">
    <button type="button" data-action="open-folder" data-id="${f.id}" style="border:0;background:transparent;padding:0;width:100%;text-align:left">
     <div class="folder-cover" style="background-color:${esc(f.color||"#146c38")}22;${f.cover?`background-image:url('${esc(f.cover)}')`:""}">${f.cover?"":esc(f.emoji||"🎄")}</div>
     <div class="body"><h3 style="margin:0 0 3px">${esc(f.emoji||"")} ${esc(f.name)}</h3>
     <div class="meta muted small">${(f.items||[]).length} memórias${f.date?" · "+esc(f.date):""}</div>
     ${f.description?`<div class="small">${esc(f.description)}</div>`:""}</div>
    </button>
    <button type="button" class="trash-btn" data-action="delete-folder" data-id="${f.id}" aria-label="Apagar pasta">🗑️</button>
   </article>`).join("")}</div>`:`<div class="card empty"><span class="big">🎄</span>Crie uma pasta para guardar as receitas de uma data especial, tipo “Natal 2026”.</div>`}`:""}</div>`;
}
function updateFavArea(){
 const area=$("#fav-area");if(!area){render();return}
 const y=window.scrollY;
 area.outerHTML=favoritesHTML();
 bindSearches();hydratePhotos($("#fav-area"));
 if(Math.abs(window.scrollY-y)>2)window.scrollTo({top:y,behavior:"instant"});
}
function openAchievement(id){
 const a=S.achievements.find(x=>String(x.id)===String(id));if(!a)return;
 const row=(label,v)=>`<div class="rate-grid"><span>${label}</span><span>${"★".repeat(v||0)}${"☆".repeat(5-(v||0))}</span></div>`;
 openModal(`
 <div class="modal-head"><h2>🏆 ${esc(a.name)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="paper-card" style="font-family:${fontFamily(a.font||"classica")};${a.bg?`background:${a.bg}`:""}">
  <div style="text-align:center">${a.photo?`<img class="ach-photo" style="width:150px;height:150px" src="${esc(a.photo)}" alt="">`:`<span class="ach-emoji" style="width:150px;height:150px;font-size:4.4rem;margin:0 auto">${dishEmoji(a.name)}</span>`}
  <div style="margin-top:10px"><span class="seal ${a.status==="Fiz"?"fiz":"tentei"}">${esc(a.status||"Tentei")}</span></div>
  <div class="muted small" style="margin-top:6px">${esc(a.date||"")} ${esc(a.time||"")}</div>
  <h3 style="font-size:1.6rem;margin:8px 0">Nota geral: ${achievementScore(a)?achievementScore(a).toFixed(1):"—"} ⭐</h3></div>
  ${a.story?`<p style="line-height:1.65">${esc(a.story)}</p>`:""}
  ${row("Dificuldade (1 fácil · 5 difícil)",a.dificuldade)}${row("Sabor",a.sabor)}${row("Textura",a.textura)}${row("História",a.historia)}${row("Apresentação",a.apresentacao)}
 </article>
 <div class="btn-row">
  <button type="button" class="btn" data-action="share-achievement" data-id="${a.id}">Enviar no WhatsApp</button>
  <button type="button" class="btn soft" data-action="print-achievement" data-id="${a.id}">🖨️ Imprimir</button>
  <button type="button" class="btn soft photo-mini-btn" data-action="edit-achievement" data-id="${a.id}">📷 ${a.photo?"Trocar foto":"Adicionar foto"}</button>
  <button type="button" class="btn soft" data-action="edit-achievement" data-id="${a.id}">✏️ Editar</button>
  <button type="button" class="btn soft" data-action="delete-achievement" data-id="${a.id}">🗑️ Apagar</button>
 </div>`);
}
function memoryItemHTML(item,folderId){
 if(item.kind==="own"){
  const r=S.recipes.find(x=>x.page===item.page);
  if(!r)return"";
  return `<article class="card recipe-card">
   <button type="button" data-action="open-recipe" data-page="${r.page}" style="border:0;background:transparent;padding:0;width:100%;text-align:left">
    ${photoHTML(r)}<div class="body"><div class="num">Receita Nº ${String(r.page).padStart(2,"0")} · ${esc(r.category)}</div><h3>${esc(r.name)}</h3></div>
   </button>
   <button type="button" class="trash-btn" data-action="remove-memory" data-folder="${folderId}" data-key="own-${r.page}" aria-label="Apagar memória">🗑️</button>
  </article>`;
 }
 return"";
}
function openFolder(id){
 const f=S.memoryFolders.find(x=>String(x.id)===String(id));if(!f)return;
 openModal(`
 <div class="modal-head"><h2>${esc(f.emoji||"🎄")} ${esc(f.name)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 ${f.cover?`<div class="folder-cover" style="border-radius:18px;margin-bottom:12px;background-image:url('${esc(f.cover)}')"></div>`:""}
 ${f.description?`<p class="muted">${esc(f.description)}</p>`:""}
 ${(f.items||[]).length?`<div class="grid">${f.items.map(i=>memoryItemHTML(i,f.id)).join("")}</div>`:`<div class="card empty"><span class="big">🎄</span>Nenhuma memória guardada aqui ainda. Use “Guardar em Memória” numa receita.</div>`}
 <div class="btn-row">
  <button type="button" class="btn soft photo-mini-btn" data-action="edit-folder" data-id="${f.id}">📷 ${f.cover?"Trocar foto":"Adicionar foto"}</button>
  <button type="button" class="btn soft" data-action="edit-folder" data-id="${f.id}">✏️ Editar pasta</button>
  <button type="button" class="btn soft" data-action="clear-folder" data-id="${f.id}">Apagar todas as memórias desta pasta</button>
  <button type="button" class="btn soft" data-action="delete-folder" data-id="${f.id}">🗑️ Apagar pasta</button>
 </div>
 <p class="muted small">Apagar a memória ou a pasta não apaga a receita do Caderno.</p>`);
}

/* ---------- modal e formulários ---------- */
function openModal(html,sheetClass){
 const oldSheet=$("#modal-root .modal-sheet");
 const keepScroll=oldSheet?oldSheet.scrollTop:0;
 $("#modal-root").innerHTML=`<div class="modal-back" data-back><div class="modal-sheet ${sheetClass||""}" role="dialog" aria-modal="true">${html}</div></div>`;
 const back=$("[data-back]");
 back.addEventListener("click",e=>{if(e.target===back)closeModal()});
 $$("[data-close]",back).forEach(b=>b.addEventListener("click",closeModal));hydratePhotos(back);
 if(keepScroll){const sh=$("#modal-root .modal-sheet");if(sh)sh.scrollTop=keepScroll}
}
document.addEventListener("keydown",e=>{
 if(e.key!=="Escape")return;
 const cr=$("#confirm-root");
 if(cr&&cr.innerHTML){cr.innerHTML="";return}
 if($("#modal-root").innerHTML)closeModal();
});
function closeModal(){$("#modal-root").innerHTML=""}
function confirmBox(title,text,actionLabel,onYes){
 /* Confirmação por cima do modal atual: "Manter" volta para a tela de baixo,
    sem fechar a receita/menu/pasta que estava aberta. */
 let root=$("#confirm-root");
 if(!root){root=document.createElement("div");root.id="confirm-root";document.body.appendChild(root)}
 root.innerHTML=`<div class="modal-back confirm-back"><div class="modal-sheet" role="alertdialog" aria-modal="true">
 <div class="modal-head"><h2>${esc(title)}</h2><button class="close-x" data-confirm-no aria-label="Fechar">✕</button></div>
 <p style="line-height:1.6">${esc(text)}</p>
 <div class="btn-row"><button type="button" class="btn danger" id="confirm-yes">${esc(actionLabel)}</button>
 <button type="button" class="btn soft" data-confirm-no>Manter</button></div></div></div>`;
 const close=()=>{root.innerHTML=""};
 root.querySelector(".confirm-back").addEventListener("click",e=>{if(e.target===e.currentTarget)close()});
 root.querySelectorAll("[data-confirm-no]").forEach(b=>b.addEventListener("click",close));
 root.querySelector("#confirm-yes").addEventListener("click",()=>{close();onYes()});
}
function readPhoto(file,max=900){
 return new Promise((resolve,reject)=>{
  const img=new Image();const url=URL.createObjectURL(file);
  img.onload=()=>{
   const scale=Math.min(1,max/Math.max(img.width,img.height));
   const cv=document.createElement("canvas");
   cv.width=Math.round(img.width*scale);cv.height=Math.round(img.height*scale);
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
   URL.revokeObjectURL(url);
   resolve(cv.toDataURL("image/jpeg",.82));
  };
  img.onerror=reject;img.src=url;
 });
}
function fontOptions(selected){
 return `<div class="opt-grid font-grid">${FONTS.map(([id,name,fam])=>`<button type="button" class="opt-card font-card ${selected===id?"selected":""}" data-font-pick="${id}" style="font-family:${fam}"><b>${name}</b><i>Victor</i><span>${id==="classica"?"A serifada elegante de sempre":id==="moderna"?"Letra de aplicativo, fácil de ler":"Estilo de letra do seu caderno"}</span></button>`).join("")}</div>`;
}
function recipeForm(r){
 const isNew=!r;
 r=r||{page:nextPage(),name:"",category:"Doces",prepTime:"",cookLabel:"Tempo de forno",cookTime:"",servings:"",ingredients:"",preparation:"",notes:"",photo:"",font:S.settings.font};
 openModal(`
 <div class="modal-head"><h2>${isNew?"Nova receita":"Editar receita Nº "+String(r.page).padStart(2,"0")}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <label>Nome da receita</label><input id="f-name" value="${esc(r.name)}" placeholder="Ex.: Bolo de cenoura">
 <label>Categoria</label><select id="f-cat">${["Doces","Salgados","Acompanhamentos","Outros",...S.categories].map(c=>`<option ${r.category===c?"selected":""}>${esc(c)}</option>`).join("")}</select>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
  <div><label>Tempo de preparo</label><input id="f-prep" value="${esc(r.prepTime||"")}" placeholder="30 min"></div>
  <div><label>Rende</label><input id="f-serv" value="${esc(r.servings||"")}" placeholder="8 pessoas"></div>
  <div><label>Tipo do outro tempo</label><select id="f-cooklabel">${["Tempo de forno","Tempo de cozimento","Tempo de geladeira","Tempo de congelador"].map(c=>`<option ${r.cookLabel===c?"selected":""}>${c}</option>`).join("")}</select></div>
  <div><label>Esse tempo</label><input id="f-cook" value="${esc(r.cookTime||"")}" placeholder="40 min"></div>
 </div>
 <label>Foto do prato</label>
 <div id="f-photo-preview">${recipePhoto(r)?`<img src="${esc(recipePhoto(r))}" style="width:100%;height:200px;object-fit:cover;border-radius:14px;margin-bottom:10px" alt="">`:`<div style="border:2px dashed rgba(160,135,95,.55);border-radius:14px;padding:26px 12px;text-align:center;margin-bottom:10px">📷<br><small>Sem foto ainda</small></div>`}</div>
 <label class="btn soft editor-photo-btn">📷 <span id="f-photo-btn-txt">${recipePhoto(r)?"Trocar foto":"Adicionar foto"}</span><input id="f-photo" type="file" accept="image/*" hidden></label>
 <label>Ingredientes (um por linha)</label><textarea id="f-ing" style="min-height:150px">${esc(r.ingredients||"")}</textarea>
 <label>Modo de preparo</label><textarea id="f-preparation" style="min-height:150px">${esc(r.preparation||"")}</textarea>
 <label>Notas</label><textarea id="f-notes">${esc(r.notes||"")}</textarea>
 <label>Fonte das letras desta receita</label><div id="f-font">${fontOptions(r.font||"classica")}</div>
 <div class="sticky-save"><button type="button" class="btn" id="f-save">${isNew?"Salvar receita":"Salvar alterações"}</button></div>`);
 let font=r.font||"classica",photo=r.photo||"";
 $$("[data-font-pick]").forEach(b=>b.addEventListener("click",()=>{font=b.dataset.fontPick;$$("[data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b))}));
 $("#f-photo").addEventListener("change",async e=>{
  if(e.target.files[0]){photo=await readPhoto(e.target.files[0]);$("#f-photo-preview").innerHTML=`<img src="${photo}" style="width:100%;height:200px;object-fit:cover;border-radius:14px;margin-bottom:10px" alt="">`;$("#f-photo-btn-txt").textContent="Trocar foto"}
 });
 $("#f-save").addEventListener("click",()=>{
  const name=$("#f-name").value.trim();
  if(!name){toast("Dê um nome à receita");return}
  const data={page:r.page,name,category:$("#f-cat").value,prepTime:$("#f-prep").value.trim(),cookLabel:$("#f-cooklabel").value,cookTime:$("#f-cook").value.trim(),servings:$("#f-serv").value.trim(),ingredients:$("#f-ing").value.trim(),preparation:$("#f-preparation").value.trim(),notes:$("#f-notes").value.trim(),photo,font,favorite:!!r.favorite};
  const i=S.recipes.findIndex(x=>x.page===r.page);
  if(i>=0)S.recipes[i]=data;else S.recipes.push(data);
  closeModal();S.tab="receitas";save();render();
  toast(isNew?`Receita Nº ${String(r.page).padStart(2,"0")} salva no seu caderno 📖`:"Receita atualizada 📖");
 });
}
function nextPage(){
 const used=new Set(S.recipes.map(r=>r.page));
 for(let i=1;i<=200;i++)if(!used.has(i))return i;
 return S.recipes.length+1;
}
function menuForm(m){
 const isNew=!m;
 m=m||{id:uid(),title:"Menu",subtitle:"",sections:[{title:"Entrada",items:""},{title:"Prato principal",items:""},{title:"Sobremesa",items:""}],closing:"",bg:"eucalipto",bgImg:"",brightness:100,visibility:100,vivid:50,letterColor:"#33402c",letterStrength:100,font:"classica"};
 openModal(`
 <div class="modal-head"><h2>${isNew?"Novo menu":"Editar menu"}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div id="menu-preview">${menuPaperHTML(m)}</div>
 <label style="display:block;margin-top:16px">Título</label><input id="m-title" value="${esc(m.title)}">
 <label>Evento, data e lugar</label><input id="m-sub" value="${esc(m.subtitle||"")}" placeholder="Ex.: Aniversário · 20 de dezembro · Salão">
 <div id="m-sections"></div>
 <button type="button" class="btn soft small" id="m-add-section">＋ Adicionar seção</button>
 <label style="display:block;margin-top:14px">Frase de encerramento</label><textarea id="m-closing">${esc(m.closing||"")}</textarea>
 <h3>Imagem do menu</h3>
 <div class="opt-grid" id="m-themes">${MENU_THEMES.map(t=>`<button type="button" class="opt-card ${m.bg===t[0]?"selected":""}" data-theme="${t[0]}"><span class="swatch" style="display:block;background:${t[2]}"></span>${t[1]}</button>`).join("")}</div>
 <label style="display:block;margin-top:12px">Ou foto da galeria</label><label class="btn soft editor-photo-btn">📷 Adicionar foto<input id="m-bgimg" type="file" accept="image/*" hidden></label>
 <div class="range-row"><span style="flex:1">Brilho do fundo</span><input type="range" id="m-bright" min="55" max="120" value="${m.brightness||100}"><b id="m-bright-v">${m.brightness||100}%</b></div>
 <div class="range-row"><span style="flex:1">Visibilidade do fundo</span><input type="range" id="m-vis" min="0" max="100" value="${m.visibility??100}"><b id="m-vis-v">${m.visibility??100}%</b></div>
 <div class="range-row"><span style="flex:1">Cor viva</span><input type="range" id="m-vivid" min="0" max="100" value="${m.vivid??50}"><b id="m-vivid-v">${m.vivid??50}%</b></div>
 <label>Cor das letras</label>
 <div id="m-letters" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${LETTER_COLORS.map(c=>`<button type="button" data-letter="${c}" style="width:42px;height:42px;border-radius:50%;background:${c};border:3px solid ${m.letterColor===c?"var(--accent)":"var(--line)"}" aria-label="Cor ${c}"></button>`).join("")}</div>
 <div class="range-row"><span style="flex:1">Força da cor das letras</span><input type="range" id="m-letter-strength" min="0" max="100" value="${m.letterStrength??100}"><b id="m-letter-strength-v">${m.letterStrength??100}%</b></div>
 <label>Fonte das letras do menu</label><div id="m-font">${fontOptions(m.font||"classica")}</div>
 <div class="btn-row"><button type="button" class="btn soft small" id="m-reset">Voltar ao padrão</button></div>
 <div class="sticky-save"><button type="button" class="btn" id="m-save">Salvar menu</button></div>`);
 let sections=JSON.parse(JSON.stringify(m.sections||[]));
 const drawSections=()=>{
  $("#m-sections").innerHTML=sections.map((s,i)=>`<div class="card" style="margin-bottom:11px">
   <label>Seção ${i+1}</label><input data-sec-title="${i}" value="${esc(s.title)}">
   <label>Pratos (um por linha)</label><textarea data-sec-items="${i}">${esc(s.items)}</textarea>
   <button type="button" class="btn soft small" data-sec-del="${i}">Remover seção</button></div>`).join("");
  $$("[data-sec-del]").forEach(b=>b.addEventListener("click",()=>{syncSections();sections.splice(+b.dataset.secDel,1);drawSections();preview()}));
  $$("#m-sections input,#m-sections textarea").forEach(el=>el.addEventListener("input",preview));
 };
 const syncSections=()=>{sections=sections.map((s,i)=>({title:$(`[data-sec-title="${i}"]`)?.value??s.title,items:$(`[data-sec-items="${i}"]`)?.value??s.items}))};
 let bg=m.bg,bgImg=m.bgImg||"",letter=m.letterColor,font=m.font||"classica";
 const current=()=>{syncSections();return{...m,title:$("#m-title").value,subtitle:$("#m-sub").value,sections,closing:$("#m-closing").value,bg,bgImg,brightness:+$("#m-bright").value,visibility:+$("#m-vis").value,vivid:+$("#m-vivid").value,letterColor:letter,letterStrength:+$("#m-letter-strength").value,font}};
 const preview=()=>{$("#menu-preview").innerHTML=menuPaperHTML(current())};
 drawSections();
 ["m-title","m-sub","m-closing"].forEach(id=>$("#"+id).addEventListener("input",preview));
 [["m-bright","m-bright-v"],["m-vis","m-vis-v"],["m-vivid","m-vivid-v"],["m-letter-strength","m-letter-strength-v"]].forEach(([id,v])=>$("#"+id).addEventListener("input",e=>{$("#"+v).textContent=e.target.value+"%";preview()}));
 $("#m-add-section").addEventListener("click",()=>{syncSections();sections.push({title:"Nova seção",items:""});drawSections();preview()});
 $$("[data-theme]").forEach(b=>b.addEventListener("click",()=>{bg=b.dataset.theme;bgImg="";$$("[data-theme]").forEach(x=>x.classList.toggle("selected",x===b));preview()}));
 $$("[data-letter]").forEach(b=>b.addEventListener("click",()=>{letter=b.dataset.letter;$$("[data-letter]").forEach(x=>x.style.borderColor=x===b?"var(--accent)":"var(--line)");preview()}));
 $$("#m-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{font=b.dataset.fontPick;$$("#m-font [data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b));preview()}));
 $("#m-bgimg").addEventListener("change",async e=>{if(e.target.files[0]){bgImg=await readPhoto(e.target.files[0],1100);preview()}});
 $("#m-reset").addEventListener("click",()=>{bg="eucalipto";bgImg="";letter="#33402c";$("#m-bright").value=100;$("#m-vis").value=100;$("#m-vivid").value=50;$("#m-letter-strength").value=100;["m-bright-v","m-vis-v","m-letter-strength-v"].forEach(id=>$("#"+id).textContent="100%");$("#m-vivid-v").textContent="50%";$$("[data-letter]").forEach(x=>x.style.borderColor=x.dataset.letter===letter?"var(--accent)":"var(--line)");$$("[data-theme]").forEach(x=>x.classList.toggle("selected",x.dataset.theme===bg));preview()});
 $("#m-save").addEventListener("click",()=>{
  const data=current();
  const i=S.menus.findIndex(x=>String(x.id)===String(m.id));
  if(i>=0)S.menus[i]=data;else S.menus.unshift(data);
  closeModal();S.tab="menus";save();render();toast("Menu salvo 🍽️");
 });
}

let profileDraft=null,profileTab="foto";
function profilePreviewHTML(p){
 const top=p.banner==="minha-foto"&&p.bannerImg?{src:p.bannerImg}:(A.tops||[]).find(x=>x.id===p.banner);
 const frame=(A.borders||[]).find(x=>x.id===p.frame);
 const plate=(A.plates||[]).find(x=>x.id===p.namePlate);
 const fade=Math.max(0,Math.min(100,Number(p.bannerFade)||0));
 return `<section class="profile-top" style="margin:0 0 6px;border-radius:22px">
  ${p.banner!=="sem-desenho"&&top?`<div class="banner" style="background-image:url('${esc(top.src)}')"></div><div class="banner-fade" style="opacity:${.35+fade/100*.65}"></div>`:""}
  <div class="profile-inner">
   <div class="profile-photo-wrap">
    ${(p.photo||A.profilePhoto)?`<img class="profile-photo" src="${esc(p.photo||A.profilePhoto)}" alt="">`:`<span class="profile-photo" style="display:grid;place-items:center;font-size:2.6rem;background:#fff8ea">👨‍🍳</span>`}
    ${frame?`<img class="profile-frame" src="${esc(frame.src)}" alt="">`:""}
    <span class="profile-stars">★<span class="mid">★</span>★</span>
   </div>
   <div class="profile-main" style="font-family:${fontFamily(p.font)}">
    <span class="name-plate">${plate?`<img src="${esc(plate.src)}" alt="">`:""}<span class="pname">${esc(p.name||"Victor")}</span></span>
    ${p.role?`<div><span class="role-plate">${plate?`<img src="${esc(plate.src)}" alt="">`:""}<b>${esc(p.role)}</b></span></div>`:""}
    ${p.subtitle?`<p class="profile-phrase">${esc(p.subtitle)}</p>`:""}
   </div>
  </div></section>`;
}
function openProfileEditor(tab="foto"){
 profileTab=tab;
 if(!profileDraft)profileDraft=JSON.parse(JSON.stringify(S.profile));
 const p=profileDraft;
 const tabs=[["foto","📷","Foto e nome"],["borda","🖼️","Borda"],["placa","🏷️","Placa do nome"],["topo","🏡","Desenho do topo"],["degrade","🌅","Degradê"],["fonte","T","Fonte"]];
 let body="";
 if(profileTab==="foto"){
  const pframe=(A.borders||[]).find(x=>x.id===p.frame);
  body=`<h3 class="editor-h">Foto e nome</h3>
  <p class="editor-desc">Sua foto redonda, seu nome, seu cargo e a frase embaixo dele. Guarde no botão Salvar perfil.</p>
  <div class="editor-photo">
   <span class="profile-photo-wrap editor-photo-wrap">
    ${(p.photo||A.profilePhoto)?`<img class="profile-photo" src="${esc(p.photo||A.profilePhoto)}" alt="">`:`<span class="profile-photo" style="display:grid;place-items:center;font-size:2.6rem;background:#fff8ea">👨‍🍳</span>`}
    ${pframe?`<img class="profile-frame" src="${esc(pframe.src)}" alt="">`:""}
    <span class="profile-camera" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg></span><span class="profile-stars">★<span class="mid">★</span>★</span>
   </span>
  </div>
  <label class="btn soft editor-photo-btn">📷 Trocar foto<input id="p-photo" type="file" accept="image/*" hidden></label>
  <div class="btn-row" style="justify-content:center;margin:0 0 8px"><button type="button" class="btn soft small photo-mini-btn" id="p-photo-remove">Remover foto</button></div>
  <label>Seu nome</label><input id="p-name" value="${esc(p.name)}">
  <label>Cargo embaixo do nome</label>
  <div class="chips wrap role-chips">
   ${ROLES.map(r=>`<button type="button" class="chip ${p.role===r?"active":""}" data-role="${esc(r)}">${esc(r)}</button>`).join("")}
   <button type="button" class="chip ${!p.role?"active":""}" data-role="">Sem cargo</button>
  </div>
  <label>Outro cargo...</label><input id="p-role-custom" value="${ROLES.includes(p.role)?"":esc(p.role||"")}" placeholder="Outro cargo...">
  <label>Frase embaixo do nome</label><input id="p-subtitle" value="${esc(p.subtitle||"")}">`;
 }else if(profileTab==="borda"){
  const groups=[...new Set((A.borders||[]).map(b=>b.group))];
  body=`<h3 class="editor-h">Borda do perfil</h3><p class="editor-desc">Toque numa borda para ver na prévia. Depois toque em Salvar perfil.</p>`+groups.map(g=>`<h4 class="editor-group">${esc(g).toUpperCase()}</h4><div class="opt-grid">${(A.borders||[]).filter(b=>b.group===g).map(b=>`<button type="button" class="opt-card ${p.frame===b.id?"selected":""}" data-frame="${esc(b.id)}"><img class="ring-img" src="${esc(b.src)}" alt="">${esc(b.name)}${g==="Bordas dos cargos"&&norm(b.name)===norm(p.role)?`<div style="color:#b98a2e;font-weight:900">Do seu cargo</div>`:""}</button>`).join("")}</div>`).join("");
 }else if(profileTab==="placa"){
  const groups=[...new Set((A.plates||[]).map(x=>x.group))];
  body=`<h3 class="editor-h">Placa do nome</h3><p class="editor-desc">Seu nome escrito na placa, do lado da foto. Toque numa para ver na prévia. Depois toque em Salvar perfil.</p>`+groups.map(g=>`<h4 class="editor-group">${esc(g).toUpperCase()}</h4><div class="opt-grid" style="grid-template-columns:1fr 1fr">${(A.plates||[]).filter(x=>x.group===g).map(x=>`<button type="button" class="opt-card plate-card ${p.namePlate===x.id?"selected":""}" data-plate="${esc(x.id)}"><span class="plate-preview"><img class="plate-img" src="${esc(x.src)}" alt=""><b>${esc(p.name||"Victor")}</b></span>${esc(x.name)}</button>`).join("")}</div>`).join("");
 }else if(profileTab==="topo"){
  body=`<h3 class="editor-h">Desenho do topo</h3><p class="editor-desc">Uma cozinha ilustrada ou uma foto sua atrás do perfil, sem bordas. Toque numa opção para ver na prévia. Depois toque em Salvar perfil.</p>
  <div class="opt-grid" style="grid-template-columns:1fr 1fr">
   ${(A.tops||[]).map(t=>`<button type="button" class="opt-card top-card ${p.banner===t.id?"selected":""}" data-top="${esc(t.id)}"><img src="${esc(t.src)}" alt=""><span class="top-card-name">${esc(t.name)}</span></button>`).join("")}
   <button type="button" class="opt-card ${p.banner==="sem-desenho"?"selected":""}" data-top="sem-desenho"><span class="swatch" style="display:grid;place-items:center;background:var(--card)">🚫</span>Sem desenho</button>
  </div>
  <label style="display:block;margin-top:14px">Minha foto no topo</label><label class="btn soft editor-photo-btn">📷 Adicionar foto<input id="p-banner-photo" type="file" accept="image/*" hidden></label>`;
 }else if(profileTab==="degrade"){
  body=`<h3 class="editor-h">Degradê do topo</h3><p class="editor-desc">Você mesmo aumenta ou diminui o degradê do desenho do topo, até ele sumir no fundo do seu jeito.</p>
  <div class="range-row"><span>Suave</span><input type="range" id="p-fade" min="0" max="100" value="${p.bannerFade||0}"><b id="p-fade-v">${p.bannerFade||0}%</b><span>Forte</span></div>
  <button type="button" class="btn soft small" id="p-fade-reset">Voltar ao padrão</button>`;
 }else{
  body=`<h3 class="editor-h">Fonte das letras do perfil</h3><p class="editor-desc">O estilo das letras do seu nome e da frase. Toque num estilo e guarde no botão Salvar perfil.</p><div id="p-font">${fontOptions(p.font)}</div>`;
 }
 openModal(`
 <div class="modal-head"><h2>Meu perfil</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <p class="muted" style="margin-top:-8px">Toque numa opção abaixo para mudar.</p>
 <div id="profile-preview">${profilePreviewHTML(p)}</div>
 <div class="profile-tabs">${tabs.map(([id,ic,label])=>`<button type="button" class="${profileTab===id?"active":""}" data-profile-tab="${id}"><span class="ic">${ic}</span>${label}</button>`).join("")}</div>
 <div>${body}</div>
 <div class="sticky-save"><button type="button" class="btn" id="p-save">Salvar perfil</button></div>`);
 const refresh=()=>{$("#profile-preview").innerHTML=profilePreviewHTML(profileDraft)};
 $$("[data-profile-tab]").forEach(b=>b.addEventListener("click",()=>{syncProfileInputs();openProfileEditor(b.dataset.profileTab)}));
 function syncProfileInputs(){
  if($("#p-name"))profileDraft.name=$("#p-name").value;
  if($("#p-subtitle"))profileDraft.subtitle=$("#p-subtitle").value;
  if($("#p-role-custom")&&$("#p-role-custom").value.trim())profileDraft.role=$("#p-role-custom").value.trim();
 }
 if($("#p-name"))$("#p-name").addEventListener("input",e=>{profileDraft.name=e.target.value;refresh()});
 if($("#p-subtitle"))$("#p-subtitle").addEventListener("input",e=>{profileDraft.subtitle=e.target.value;refresh()});
 if($("#p-role-custom"))$("#p-role-custom").addEventListener("input",e=>{profileDraft.role=e.target.value;refresh()});
 $$("[data-role]").forEach(b=>b.addEventListener("click",()=>{profileDraft.role=b.dataset.role;openProfileEditor("foto")}));
 if($("#p-photo"))$("#p-photo").addEventListener("change",async e=>{if(e.target.files[0]){profileDraft.photo=await readPhoto(e.target.files[0],700);refresh()}});
 if($("#p-photo-remove"))$("#p-photo-remove").addEventListener("click",()=>{profileDraft.photo="";refresh()});
 $$("[data-frame]").forEach(b=>b.addEventListener("click",()=>{profileDraft.frame=b.dataset.frame;openProfileEditor("borda")}));
 $$("[data-plate]").forEach(b=>b.addEventListener("click",()=>{profileDraft.namePlate=b.dataset.plate;openProfileEditor("placa")}));
 $$("[data-top]").forEach(b=>b.addEventListener("click",()=>{profileDraft.banner=b.dataset.top;openProfileEditor("topo")}));
 if($("#p-banner-photo"))$("#p-banner-photo").addEventListener("change",async e=>{
  if(e.target.files[0]){const src=await readPhoto(e.target.files[0],1100);
   A.tops=A.tops.filter(t=>t.id!=="minha-foto");A.tops.push({id:"minha-foto",name:"Minha foto",src});
   profileDraft.banner="minha-foto";profileDraft.bannerImg=src;openProfileEditor("topo")}
 });
 if($("#p-fade"))$("#p-fade").addEventListener("input",e=>{profileDraft.bannerFade=+e.target.value;$("#p-fade-v").textContent=e.target.value+"%";refresh()});
 if($("#p-fade-reset"))$("#p-fade-reset").addEventListener("click",()=>{profileDraft.bannerFade=0;openProfileEditor("degrade")});
 $$("#p-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{profileDraft.font=b.dataset.fontPick;openProfileEditor("fonte")}));
 $("#p-save").addEventListener("click",()=>{
  syncProfileInputs();
  S.profile=JSON.parse(JSON.stringify(profileDraft));
  profileDraft=null;save();closeModal();render();toast("Perfil atualizado 👨‍🍳");
 });
}
/* ---------- menu ⋮ / aparência / documento ---------- */
function openAppMenu(){
 openModal(`
 <div class="modal-head"><h2>Opções</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="menu-list">
  <button type="button" data-action="menu-font"><span class="ic">T</span>Fonte das letras</button>
  <button type="button" data-action="menu-color"><span class="ic">🎨</span>Cor do aplicativo</button>
  <button type="button" data-action="menu-wallpaper"><span class="ic">🖼️</span>Papel de fundo</button>
  <button type="button" data-action="menu-theme"><span class="ic">${S.settings.theme==="escuro"?"☀️":"🌙"}</span>Tema ${S.settings.theme==="escuro"?"claro":"escuro"}</button>
  <button type="button" data-action="menu-celebrations"><span class="ic">🎉</span>Comemorações</button>
  <button type="button" data-action="menu-document"><span class="ic">📜</span>Meu documento</button>
  ${installPrompt?`<button type="button" data-action="menu-install"><span class="ic">📲</span>Instalar aplicativo</button>`:""}
 </div>`);
}
function openFontMenu(){
 openModal(`<div class="modal-head"><h2>Fonte das letras</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <p class="muted">Vale para o aplicativo todo. Cada receita, menu e carta também pode ter a sua fonte.</p>
 <div id="app-font">${fontOptions(S.settings.font)}</div>`);
 $$("#app-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{S.settings.font=b.dataset.fontPick;save();applySettings();
  $$("#app-font [data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b))}));
}
function openColorMenu(){
 openModal(`<div class="modal-head"><h2>Cor do aplicativo</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="opt-grid">${APP_COLORS.map(([hex,name])=>`<button type="button" class="opt-card ${S.settings.color===hex?"selected":""}" data-color="${hex}"><span class="swatch" style="display:block;background:${hex}"></span>${name}</button>`).join("")}</div>`);
 $$("[data-color]").forEach(b=>b.addEventListener("click",()=>{S.settings.color=b.dataset.color;save();applySettings();
  $$("[data-color]").forEach(x=>x.classList.toggle("selected",x===b))}));
}
function openWallpaperMenu(){
 openModal(`<div class="modal-head"><h2>Papel de fundo</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="opt-grid">${WALLPAPERS.map(([id,name,css])=>`<button type="button" class="opt-card ${S.settings.wallpaper===id?"selected":""}" data-wall="${id}"><span class="swatch" style="display:block;background:${css||"var(--bg)"}"></span>${name}</button>`).join("")}</div>
 <label style="display:block;margin-top:14px">Minha foto de fundo</label><label class="btn soft editor-photo-btn">📷 Adicionar foto<input id="wall-img" type="file" accept="image/*" hidden></label>
 <div class="range-row"><span style="flex:1">Brilho</span><input type="range" id="wall-bright" min="40" max="130" value="${S.settings.wallBrightness}"><b id="wall-bright-v">${S.settings.wallBrightness}%</b></div>
 <div class="range-row"><span style="flex:1">Visibilidade</span><input type="range" id="wall-vis" min="0" max="100" value="${S.settings.wallVisibility}"><b id="wall-vis-v">${S.settings.wallVisibility}%</b></div>
 <button type="button" class="btn soft small" id="wall-reset">Voltar ao padrão</button>`);
 $$("[data-wall]").forEach(b=>b.addEventListener("click",()=>{S.settings.wallpaper=b.dataset.wall;save();applySettings();
  $$("[data-wall]").forEach(x=>x.classList.toggle("selected",x===b))}));
 $("#wall-img").addEventListener("change",async e=>{if(e.target.files[0]){S.settings.wallpaperImg=await readPhoto(e.target.files[0],1200);S.settings.wallpaper="minha-foto";save();applySettings();
  $$("[data-wall]").forEach(x=>x.classList.remove("selected"))}});
 $("#wall-bright").addEventListener("input",e=>{S.settings.wallBrightness=+e.target.value;$("#wall-bright-v").textContent=e.target.value+"%";save();applySettings()});
 $("#wall-vis").addEventListener("input",e=>{S.settings.wallVisibility=+e.target.value;$("#wall-vis-v").textContent=e.target.value+"%";save();applySettings()});
 $("#wall-reset").addEventListener("click",()=>{S.settings.wallpaper="padrao";S.settings.wallBrightness=100;S.settings.wallVisibility=100;save();applySettings();
  $$("[data-wall]").forEach(x=>x.classList.toggle("selected",x.dataset.wall==="padrao"));
  $("#wall-bright").value=100;$("#wall-bright-v").textContent="100%";
  $("#wall-vis").value=100;$("#wall-vis-v").textContent="100%"});
}
function openCelebrationsMenu(){
 const year=new Date().getFullYear();
 const list=[...(C.celebrations||[])].map(c=>({...c,_date:celebDate(c,year)})).sort((a,b)=>a._date-b._date);
 openModal(`<div class="modal-head"><h2>🎉 Comemorações</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="toggle-row"><span>Tema automático das datas</span><button type="button" class="toggle ${S.settings.celebrationsOn?"on":""}" data-action="toggle-celebrations" aria-label="Ligar ou desligar comemorações"></button></div>
 <p class="muted">Toque numa data para ver o tema e o cartão dela. Depois volte para o automático.</p>
 <div class="menu-list">
  <button type="button" data-action="celeb-auto"><span class="ic">📅</span>Automático (data de hoje)</button>
  ${list.map(c=>`<button type="button" data-action="celeb-preview" data-id="${esc(c.id)}"><span class="ic">${c.emoji||"🎉"}</span>${esc(c.name)}<span class="muted" style="margin-left:auto">${String(c._date.getDate()).padStart(2,"0")}/${String(c._date.getMonth()+1).padStart(2,"0")}</span></button>`).join("")}
 </div>`);
}
function openDocument(){
 openModal(`<div class="modal-head"><h2>Meu documento</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="doc-sheet">
  <img src="${window.CADERNO_ASSETS.cover}" alt="" style="width:150px;border-radius:18px;box-shadow:var(--shadow);margin-bottom:8px">
  <h2>Caderno de Receitas</h2>
  <p><b>Proprietário e autor: Luan Victor Silva Lima</b></p>
  <p>Programa criado em 16 de dezembro de 2026.<br>Obra original, feita com a criatividade do dono<br>e guardada com carinho neste caderno.</p>
  <p>${S.recipes.length} receitas · ${S.menus.length} menus · ${S.achievements.length} conquistas · ${S.memoryFolders.length} pastas de memórias</p>
  <div class="signature">Luan Victor Silva Lima</div>
 </article>
 <div class="btn-row">
  <button type="button" class="btn" data-action="backup-download">Baixar cópia do meu programa</button>
  <label class="btn soft" style="display:inline-block">Restaurar cópia<input id="restore-file" type="file" accept="application/json,.json" hidden></label>
 </div>
 <p class="muted small">Os dados do aplicativo ficam salvos neste celular. Baixe uma cópia de vez em quando para guardar suas receitas em segurança.</p>`);
 $("#restore-file").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
   const data=JSON.parse(await f.text());
   const valid=data&&typeof data==="object"&&Array.isArray(data.recipes)&&data.recipes.length>0&&data.profile&&typeof data.profile==="object";
   if(!valid){toast("Esse arquivo não é uma cópia válida do Caderno");return}
   confirmBox("Restaurar cópia?","Isso troca os dados atuais do aplicativo pelos da cópia escolhida ("+data.recipes.length+" receitas). Guardo os dados atuais em segurança antes de trocar.","Restaurar",()=>{
    try{localStorage.setItem(KEY+"-antes-de-restaurar",JSON.stringify(S))}catch(_){}
    S=normalizeState(data);save();applySettings();render();toast("Cópia restaurada 📖");
   });
  }catch(err){toast("Esse arquivo não é uma cópia válida")}
 });
}

function achievementForm(a){
 const isNew=!a;
 a=a||{id:uid(),name:"",status:"Fiz",date:todayKey(),time:new Date().toTimeString().slice(0,5),story:"",photo:"",dificuldade:0,sabor:0,textura:0,historia:0,apresentacao:0,reactions:[],font:"classica",bg:""};
 const rates={dificuldade:a.dificuldade,sabor:a.sabor,textura:a.textura,historia:a.historia,apresentacao:a.apresentacao};
 openModal(`
 <div class="modal-head"><h2>${isNew?"Registrar conquista":"Editar conquista"}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <label>Nome do momento / prato</label><input id="a-name" value="${esc(a.name)}" placeholder="Ex.: Meu primeiro brigadeirão">
 <label>Receita do caderno (opcional)</label><select id="a-recipe"><option value="">Nome livre</option>${S.recipes.map(r=>`<option value="${r.page}" ${a.page===r.page?"selected":""}>Nº ${String(r.page).padStart(2,"0")} · ${esc(r.name)}</option>`).join("")}</select>
 <div class="tabs"><button type="button" id="a-fiz" class="${a.status==="Fiz"?"active":""}">👨‍🍳 Fiz</button><button type="button" id="a-tentei" class="${a.status!=="Fiz"?"active":""}">😋 Tentei</button></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
  <div><label>Data</label><input id="a-date" type="date" value="${esc(a.date||todayKey())}"></div>
  <div><label>Hora</label><input id="a-time" type="time" value="${esc(a.time||"")}"></div>
 </div>
 <label>Foto do momento</label>
 <div class="ach-photo-pick" id="a-photo-preview"></div>
 <label class="btn soft editor-photo-btn" id="a-photo-btn">📷 <span id="a-photo-btn-txt">Adicionar foto</span><input id="a-photo" type="file" accept="image/*" hidden></label>
 <div style="text-align:center;margin-top:8px"><button type="button" class="btn soft small photo-mini-btn" id="a-photo-remove" style="display:none">Remover foto</button></div>
 <label>História desse momento</label><textarea id="a-story">${esc(a.story||"")}</textarea>
 ${[["dificuldade","Dificuldade (1 muito fácil · 5 muito difícil)"],["sabor","Sabor"],["textura","Textura"],["historia","História"],["apresentacao","Apresentação"]].map(([k,label])=>`<div class="rate-grid"><span>${label}</span><span data-rate="${k}">${starsHTML(rates[k],"ach-rate")}</span></div>`).join("")}
 <label>Fundo da avaliação</label>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${["","#f7ecd2","#eef5e4","#fdeef2","#eaf2fa","#2a2119"].map(c=>`<button type="button" data-ach-bg="${c}" style="width:44px;height:44px;border-radius:13px;background:${c||"#fffaf0"};border:3px solid ${a.bg===c?"var(--accent)":"var(--line)"}" aria-label="Fundo"></button>`).join("")}</div>
 <label>Fonte das letras</label><div id="a-font">${fontOptions(a.font||"classica")}</div>
 <div class="sticky-save"><button type="button" class="btn" id="a-save">Salvar conquista</button></div>`);
 let status=a.status||"Fiz",photo=a.photo||"",font=a.font||"classica",bg=a.bg||"";
 $("#a-fiz").addEventListener("click",()=>{status="Fiz";$("#a-fiz").classList.add("active");$("#a-tentei").classList.remove("active")});
 $("#a-tentei").addEventListener("click",()=>{status="Tentei";$("#a-tentei").classList.add("active");$("#a-fiz").classList.remove("active")});
 $$("[data-rate]").forEach(wrap=>{
  wrap.addEventListener("click",e=>{
   const b=e.target.closest("[data-value]");if(!b)return;
   rates[wrap.dataset.rate]=+b.dataset.value;
   wrap.innerHTML=starsHTML(rates[wrap.dataset.rate],"ach-rate");
  });
 });
 const showPhoto=()=>{
  $("#a-photo-preview").innerHTML=photo?`<img src="${esc(photo)}" alt="Foto da conquista">`:`<span class="ach-photo-empty">📷<small>Sem foto ainda</small></span>`;
  $("#a-photo-btn-txt").textContent=photo?"Trocar foto":"Adicionar foto";
  $("#a-photo-remove").style.display=photo?"":"none";
 };
 showPhoto();
 $("#a-photo-preview").addEventListener("click",()=>$("#a-photo").click());
 $("#a-photo").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";
  if(!f)return;
  try{photo=await readPhoto(f,800);showPhoto();toast("Foto adicionada 📷")}
  catch(_){toast("Não consegui abrir essa foto")}
 });
 $("#a-photo-remove").addEventListener("click",()=>{photo="";showPhoto();toast("Foto removida")});
 $$("[data-ach-bg]").forEach(b=>b.addEventListener("click",()=>{bg=b.dataset.achBg;$$("[data-ach-bg]").forEach(x=>x.style.borderColor=x===b?"var(--accent)":"var(--line)")}));
 $$("#a-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{font=b.dataset.fontPick;$$("#a-font [data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b))}));
 $("#a-save").addEventListener("click",()=>{
  const page=$("#a-recipe").value?+$("#a-recipe").value:null;
  const linked=page?S.recipes.find(r=>r.page===page):null;
  const name=$("#a-name").value.trim()||(linked?linked.name:"");
  if(!name){toast("Dê um nome à conquista");return}
  const data={...a,name,page,status,date:$("#a-date").value,time:$("#a-time").value,story:$("#a-story").value.trim(),photo,font,bg,...rates};
  const i=S.achievements.findIndex(x=>String(x.id)===String(a.id));
  if(i>=0)S.achievements[i]=data;else S.achievements.unshift(data);
  closeModal();favTab="conquistas";S.tab="favoritos";save();render();toast("Conquista registrada 🏆");
 });
}
function folderForm(f,keepItem){
 const isNew=!f;
 f=f||{id:uid(),name:"",emoji:"🎄",color:"#146c38",date:"",description:"",cover:"",items:[]};
 openModal(`
 <div class="modal-head"><h2>${isNew?"Nova pasta de memórias":"Editar pasta"}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <label>Nome da pasta</label><input id="fo-name" value="${esc(f.name)}" placeholder="Ex.: Natal 2026">
 <label>Emoji</label><div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px">${["🎄","🎂","🎉","❤️","🌽","🐰","🎃","🍕","🍫","👨‍👩‍👧","✈️","⭐"].map(e=>`<button type="button" data-fo-emoji="${e}" style="width:46px;height:46px;border-radius:14px;font-size:1.4rem;background:var(--card);border:3px solid ${f.emoji===e?"var(--accent)":"var(--line)"}">${e}</button>`).join("")}</div>
 <label>Cor da pasta</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${APP_COLORS.map(([hex])=>`<button type="button" data-fo-color="${hex}" style="width:42px;height:42px;border-radius:50%;background:${hex};border:3px solid ${f.color===hex?"var(--gold)":"var(--line)"}" aria-label="Cor"></button>`).join("")}</div>
 <label>Data</label><input id="fo-date" type="date" value="${esc(f.date||"")}">
 <label>Descrição</label><textarea id="fo-desc">${esc(f.description||"")}</textarea>
 <label>Foto de capa da pasta</label>
 <div class="folder-photo-pick" id="fo-cover-preview"></div>
 <label class="btn soft editor-photo-btn" id="fo-cover-btn">📷 <span id="fo-cover-btn-txt">Adicionar foto</span><input id="fo-cover" type="file" accept="image/*" hidden></label>
 <div style="text-align:center;margin-top:8px"><button type="button" class="btn soft small photo-mini-btn" id="fo-cover-remove" style="display:none">Remover foto</button></div>
 <label>Ou capa de uma receita sua</label><select id="fo-cover-recipe"><option value="">Sem capa de receita</option>${S.recipes.map(r=>`<option value="${r.page}">Nº ${String(r.page).padStart(2,"0")} · ${esc(r.name)}</option>`).join("")}</select>
 <div class="sticky-save"><button type="button" class="btn" id="fo-save">Salvar pasta</button></div>`);
 let emoji=f.emoji,color=f.color,cover=f.cover||"";
 $$("[data-fo-emoji]").forEach(b=>b.addEventListener("click",()=>{emoji=b.dataset.foEmoji;$$("[data-fo-emoji]").forEach(x=>x.style.borderColor=x===b?"var(--accent)":"var(--line)")}));
 $$("[data-fo-color]").forEach(b=>b.addEventListener("click",()=>{color=b.dataset.foColor;$$("[data-fo-color]").forEach(x=>x.style.borderColor=x===b?"var(--gold)":"var(--line)")}));
 const showCover=()=>{
  $("#fo-cover-preview").innerHTML=cover?`<img src="${esc(cover)}" alt="Foto de capa da pasta">`:`<span class="folder-photo-empty">📷<small>Sem foto ainda</small></span>`;
  $("#fo-cover-btn-txt").textContent=cover?"Trocar foto":"Adicionar foto";
  $("#fo-cover-remove").style.display=cover?"":"none";
 };
 showCover();
 $("#fo-cover-preview").addEventListener("click",()=>$("#fo-cover").click());
 $("#fo-cover").addEventListener("change",async e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file)return;
  try{cover=await readPhoto(file,900);$("#fo-cover-recipe").value="";showCover();toast("Foto adicionada 📷")}
  catch(_){toast("Não consegui abrir essa foto")}
 });
 $("#fo-cover-remove").addEventListener("click",()=>{cover="";$("#fo-cover-recipe").value="";showCover();toast("Foto removida")});
 $("#fo-cover-recipe").addEventListener("change",e=>{
  const r=S.recipes.find(x=>x.page===+e.target.value);
  if(r&&recipePhoto(r)){cover=recipePhoto(r);showCover();toast("Capa da receita escolhida 📷")}
 });
 $("#fo-save").addEventListener("click",()=>{
  const name=$("#fo-name").value.trim();
  if(!name){toast("Dê um nome à pasta");return}
  const coverPage=$("#fo-cover-recipe").value;
  if(coverPage){const r=S.recipes.find(x=>x.page===+coverPage);if(r&&recipePhoto(r))cover=recipePhoto(r)}
  const data={...f,name,emoji,color,date:$("#fo-date").value,description:$("#fo-desc").value.trim(),cover};
  const i=S.memoryFolders.findIndex(x=>String(x.id)===String(f.id));
  if(i>=0)S.memoryFolders[i]=data;else S.memoryFolders.unshift(data);
  if(keepItem)addMemoryItem(data.id,keepItem);
  closeModal();favTab="memorias";S.tab="favoritos";save();render();toast("Pasta salva 🎄");
 });
}
function addMemoryItem(folderId,item){
 const f=S.memoryFolders.find(x=>String(x.id)===String(folderId));if(!f)return false;
 f.items=f.items||[];
 const key="own-"+item.page;
 if(f.items.some(i=>i.kind==="own"&&"own-"+i.page===key))return false;
 f.items.push(item);return true;
}
function openKeepMemory(item){
 openModal(`<div class="modal-head"><h2>Guardar em Memória</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="menu-list">
  ${S.memoryFolders.map(f=>`<button type="button" data-keep-folder="${f.id}"><span class="ic">${esc(f.emoji||"🎄")}</span>${esc(f.name)}<span class="muted" style="margin-left:auto">${(f.items||[]).length} memórias</span></button>`).join("")}
  <button type="button" id="keep-new"><span class="ic">＋</span>Criar nova pasta</button>
 </div>`);
 $$("[data-keep-folder]").forEach(b=>b.addEventListener("click",()=>{
  const added=addMemoryItem(b.dataset.keepFolder,item);
  save();closeModal();toast(added?"Guardado na memória 🎄":"Essa receita já está nessa pasta");
 }));
 $("#keep-new").addEventListener("click",()=>folderForm(null,item));
}
function openCover(){
 openModal(`<div class="modal-head"><h2>Capa do caderno</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="doc-sheet" style="padding:30px 26px 40px">
  <img src="${window.CADERNO_ASSETS.cover}" alt="Capa do Caderno de Receitas: caderno espiral verde com colher de pau e louro dourado" style="width:min(100%,380px);border-radius:22px;box-shadow:var(--shadow);margin-bottom:18px">
  <h2 style="font-size:2rem;letter-spacing:.08em">LIVRO DE RECEITAS</h2>
  <p><i>Minhas receitas mais amadas</i></p>
  <p>“Porque comida boa nunca deve ser esquecida”</p>
  <div class="signature">Luan Victor Silva Lima</div>
 </article>`);
}
/* ---------- compartilhar como imagem ---------- */
function wrapText(ctx,text,x,y,maxWidth,lineHeight,maxLines){
 const words=String(text||"").split(/\s+/);let line="",lines=0;
 for(const w of words){
  const test=line?line+" "+w:w;
  if(ctx.measureText(test).width>maxWidth&&line){
   ctx.fillText(line,x,y);y+=lineHeight;line=w;lines++;
   if(maxLines&&lines>=maxLines)return y;
  }else line=test;
 }
 if(line)ctx.fillText(line,x,y);
 return y+lineHeight;
}
async function shareCardImage({title,subtitle,photo,emoji,lines:bodyLines,footer,letterColor,bgColor}){
 const W=900,H=1250;
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;
 const ctx=cv.getContext("2d");
 ctx.fillStyle=bgColor||"#fffaf0";ctx.fillRect(0,0,W,H);
 ctx.strokeStyle="#c8a24a";ctx.lineWidth=4;ctx.strokeRect(28,28,W-56,H-56);
 ctx.fillStyle=letterColor||"#2b2118";ctx.textAlign="center";
 ctx.font="700 58px Georgia,serif";
 let y=wrapText(ctx,title,W/2,118,W-150,66,2);
 if(subtitle){ctx.font="italic 34px Georgia,serif";ctx.fillStyle="#7a6a58";y=wrapText(ctx,subtitle,W/2,y+8,W-170,42,2)}
 y+=18;
 if(photo){
  try{
   const img=await new Promise((res,rej)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=rej;i.src=photo});
   const h=430;ctx.save();
   ctx.beginPath();ctx.roundRect(90,y,W-180,h,24);ctx.clip();
   const scale=Math.max((W-180)/img.width,h/img.height);
   ctx.drawImage(img,(W-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
   ctx.restore();y+=h+42;
  }catch(e){ctx.font="170px serif";ctx.fillText(emoji||"🍽️",W/2,y+190);y+=250}
 }else{ctx.font="170px serif";ctx.fillText(emoji||"🍽️",W/2,y+190);y+=250}
 ctx.fillStyle=letterColor||"#2b2118";ctx.font="34px Georgia,serif";
 for(const line of bodyLines||[]){
  if(y>H-130)break;
  y=wrapText(ctx,line,W/2,y,W-170,45,3)+8;
 }
 ctx.font="italic 30px Georgia,serif";ctx.fillStyle="#7a6a58";
 ctx.fillText(footer||"Caderno de Receitas · Luan Victor Silva Lima",W/2,H-62);
 const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.92));
 await shareImageBlob(blob,title);
}
async function shareImageBlob(blob,title){
 const file=new File([blob],"caderno-de-receitas.jpg",{type:"image/jpeg"});
 if(navigator.canShare&&navigator.canShare({files:[file]})){
  try{await navigator.share({files:[file],title})}catch(e){if(e&&e.name!=="AbortError")toast("Não consegui abrir o compartilhamento")}
 }else{
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="caderno-de-receitas.jpg";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Imagem baixada — é só enviar no WhatsApp 📷");
 }
}
/* compartilhar a receita desenhada igual à página do card: só o papel */
function canvasWrap(ctx,text,maxWidth){
 const words=String(text||"").split(/\s+/).filter(Boolean);const out=[];let line="";
 for(const w of words){
  const test=line?line+" "+w:w;
  if(ctx.measureText(test).width>maxWidth&&line){out.push(line);line=w}else line=test;
 }
 if(line)out.push(line);
 return out.length?out:[""];
}
async function shareRecipeImage(r){
 const W=1080,PAD=72,INK="#141210";
 const serif='"Playfair Display",Georgia,serif';
 const meas=document.createElement("canvas").getContext("2d");
 /* título: encolhe até caber em até 2 linhas */
 let titleSize=64,titleLines=[];
 const titleWords=String(r.name||"").toUpperCase().split(/\s+/).filter(Boolean)
  .map(w=>w.split("").join("\u2009"));
 while(titleSize>34){
  meas.font=`500 ${titleSize}px ${serif}`;
  titleLines=[];let cur="";
  for(const w of titleWords){
   const test=cur?cur+"   "+w:w;
   if(meas.measureText(test).width>W-PAD*2&&cur){titleLines.push(cur);cur=w}else cur=test;
  }
  if(cur)titleLines.push(cur);
  if(titleLines.length===1||(titleSize<=46&&titleLines.length<=2))break;
  titleSize-=6;
 }
 const cookLabel=(r.cookLabel||"Tempo de cozimento").replace(/:$/,"")+":";
 const meta=[["Tempo de preparo:",r.prepTime||"—"],[cookLabel,r.cookTime||"—"],["Porções:",r.servings||"—"]];
 const leftW=330,rightW=W-PAD*2-leftW-44;
 meas.font=`34px ${serif}`;
 const ingLines=lines(r.ingredients).map(i=>canvasWrap(meas,i,leftW-34));
 meas.font=`32px ${serif}`;
 const noteLines=r.notes?canvasWrap(meas,"Notas: "+r.notes,leftW):[];
 meas.font=`35px ${serif}`;
 const prepLines=canvasWrap(meas,r.preparation||"",rightW);
 const photoH=Math.round(rightW*0.78);
 const leftH=72+ingLines.reduce((n,l)=>n+l.length*46+10,0)+(r.notes?78+noteLines.length*44:0);
 const rightH=photoH+72+58+prepLines.length*50;
 meas.font=`700 31px ${serif}`;
 const metaH=Math.max(...meta.map(m=>{
  const lab=canvasWrap(meas,m[0],(W-PAD*2)/3-104).length;
  meas.font=`32px ${serif}`;
  const val=canvasWrap(meas,m[1],(W-PAD*2)/3-104).length;
  meas.font=`700 31px ${serif}`;
  return 22+lab*38+val*40;
 }))+26;
 const colsY=PAD+6+(titleSize+22)+titleLines.length*(titleSize+14)+6+34+metaH+58;
 const H=Math.ceil(Math.max(colsY+leftH,colsY-38+rightH)+PAD);
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;
 const ctx=cv.getContext("2d");
 ctx.fillStyle="#f8f4ec";ctx.fillRect(0,0,W,H);
 ctx.fillStyle=INK;ctx.strokeStyle=INK;ctx.textBaseline="alphabetic";
 let y=PAD+6;
 ctx.textAlign="center";ctx.font=`34px ${serif}`;
 ctx.fillText(`Receita Nº ${String(r.page).padStart(2,"0")}`,W/2,y);y+=titleSize+22;
 ctx.font=`500 ${titleSize}px ${serif}`;
 for(const l of titleLines){ctx.fillText(l,W/2,y);y+=titleSize+14}
 y+=6;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(PAD,y);ctx.lineTo(W-PAD,y);ctx.stroke();
 /* faixa de tempos: 3 colunas com pontinhos verticais */
 const metaY=y+34,cellW=(W-PAD*2)/3;
 meta.forEach((m,i)=>{
  const x=PAD+i*cellW;
  if(i>0){ctx.save();ctx.setLineDash([1,9]);ctx.lineWidth=3;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(x-14,metaY-6);ctx.lineTo(x-14,metaY+metaH-24);ctx.stroke();ctx.restore()}
  const ix=x+8,iy=metaY+30;
  ctx.lineWidth=3;ctx.lineCap="round";
  if(i===0){ctx.beginPath();ctx.moveTo(ix,iy);ctx.lineTo(ix+74,iy);ctx.stroke();
   ctx.beginPath();ctx.moveTo(ix+3,iy);ctx.bezierCurveTo(ix+8,iy+34,ix+24,iy+46,ix+37,iy+46);
   ctx.bezierCurveTo(ix+50,iy+46,ix+66,iy+34,ix+71,iy);ctx.stroke()}
  else if(i===1){ctx.beginPath();ctx.arc(ix+30,iy+16,29,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(ix+30,iy+16);ctx.lineTo(ix+30,iy-4);ctx.moveTo(ix+30,iy+16);ctx.lineTo(ix+44,iy+24);ctx.stroke()}
  else{ctx.beginPath();ctx.moveTo(ix+14,iy-26);ctx.lineTo(ix+14,iy-8);ctx.moveTo(ix+4,iy-26);ctx.lineTo(ix+4,iy-12);
   ctx.quadraticCurveTo(ix+4,iy-2,ix+14,iy-2);ctx.quadraticCurveTo(ix+24,iy-2,ix+24,iy-12);ctx.lineTo(ix+24,iy-26);
   ctx.moveTo(ix+14,iy-2);ctx.lineTo(ix+52,iy+52);ctx.stroke();
   ctx.beginPath();ctx.ellipse(ix+54,iy-16,11,16,.5,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(ix+48,iy-2);ctx.lineTo(ix+16,iy+52);ctx.stroke()}
  ctx.textAlign="left";
  const tx=x+96,tw=cellW-104;
  ctx.font=`700 31px ${serif}`;
  let ty=metaY+22;
  for(const l of canvasWrap(ctx,m[0],tw)){ctx.fillText(l,tx,ty);ty+=38}
  ctx.font=`32px ${serif}`;
  for(const l of canvasWrap(ctx,m[1],tw)){ctx.fillText(l,tx,ty+2);ty+=40}
 });
 y=metaY+metaH;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(PAD,y);ctx.lineTo(W-PAD,y);ctx.stroke();
 /* colsY já calculado na medição */
 /* esquerda: ingredientes + notas */
 ctx.textAlign="left";ctx.font=`46px ${serif}`;
 ctx.fillText("Ingredientes",PAD,colsY);
 ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(PAD,colsY+16);
 ctx.bezierCurveTo(PAD+70,colsY+30,PAD+170,colsY+2,PAD+238,colsY+14);ctx.stroke();
 let ly=colsY+72;ctx.font=`34px ${serif}`;
 for(const ls of ingLines){
  ctx.fillText("•",PAD+2,ly);
  ls.forEach((l,j)=>ctx.fillText(l,PAD+34,ly+j*46));
  ly+=ls.length*46+10;
 }
 if(r.notes){
  ly+=22;ctx.save();ctx.setLineDash([1,9]);ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(PAD,ly);ctx.lineTo(PAD+leftW,ly);ctx.stroke();ctx.restore();
  ly+=56;ctx.font=`32px ${serif}`;
  noteLines.forEach((l,j)=>{
   if(j===0){ctx.font=`700 32px ${serif}`;ctx.fillText("Notas:",PAD,ly);
    const nw=ctx.measureText("Notas: ").width;ctx.font=`32px ${serif}`;
    ctx.fillText(l.replace(/^Notas:\s*/,""),PAD+nw,ly)}
   else ctx.fillText(l,PAD,ly+j*44);
  });
 }
 /* direita: foto + modo de preparo */
 const rx=PAD+leftW+44;
 const photo=recipePhoto(r);
 if(photo){
  try{
   const img=await new Promise((res,rej)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=rej;i.src=photo});
   ctx.save();ctx.beginPath();ctx.rect(rx,colsY-38,rightW,photoH);ctx.clip();
   const scale=Math.max(rightW/img.width,photoH/img.height);
   ctx.drawImage(img,rx+(rightW-img.width*scale)/2,colsY-38+(photoH-img.height*scale)/2,img.width*scale,img.height*scale);
   ctx.restore();
  }catch(e){ctx.font="150px serif";ctx.textAlign="center";ctx.fillText(dishEmoji(r.name),rx+rightW/2,colsY+photoH/2)}
 }else{ctx.font="150px serif";ctx.textAlign="center";ctx.fillText(dishEmoji(r.name),rx+rightW/2,colsY+photoH/2)}
 ctx.textAlign="left";ctx.fillStyle=INK;ctx.font=`46px ${serif}`;
 let ry=colsY-38+photoH+72;
 ctx.fillText("Modo de preparo",rx,ry);ry+=58;
 ctx.font=`35px ${serif}`;
 for(const l of prepLines){ctx.fillText(l,rx,ry);ry+=50}
 const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.92));
 await shareImageBlob(blob,r.name);
}


/* ---------- imprimir: só o card/papel do item ---------- */
function printCard(html,footer){
 const area=$("#print-area");if(!area)return;
 area.innerHTML=html+(footer===false?"":`<div class="print-footer">Caderno de Receitas · Luan Victor Silva Lima</div>`);
 const cleanup=()=>{area.innerHTML="";window.removeEventListener("afterprint",cleanup)};
 window.addEventListener("afterprint",cleanup);
 setTimeout(()=>window.print(),80);
}
function recipePrintHTML(r){return recipePageHTML(r)}
function techPrintHTML(t){
 const style=S.technique.style||{};
 const bg=TECH_BGS.find(b=>b[0]===style.background)||TECH_BGS[0];
 const border=(TECH_BORDERS.find(b=>b[0]===style.border)||TECH_BORDERS[0])[2];
 const rating=S.technique.ratings[t.id]||0;
 return `<article class="card tech-card" style="background:${style.bgImg?`url('${style.bgImg}') center/cover`:bg[2]};border:3px solid ${border};font-family:${fontFamily(style.font||"classica")}">
  ${knownPhoto("tech",t.id)?`<div class="tech-photo has-real-photo"><img class="real-photo show" src="${esc(knownPhoto("tech",t.id))}" alt="${esc(t.name)}"></div>`:`<div class="tech-photo">${t.emoji||"🔪"}</div>`}
  <div class="tech-body"><span class="cat-tag">${esc(t.cat)}</span><h3>${esc(t.name)}</h3>
  <p style="line-height:1.6">${esc(t.what)}</p>
  <h4>Como fazer</h4><ol style="line-height:1.65">${(t.steps||[]).map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
  <div class="history-box">👨‍🍳 <b>Dica do chef:</b> ${esc(t.tip||"")}</div>
  ${rating?`<div style="margin-top:12px">${"⭐".repeat(rating)}</div>`:""}
  </div></article>`;
}
function listPrintHTML(l){
 const sheet=SHEETS.find(s=>s[0]===l.sheet)||SHEETS[0];
 const dark=l.sheet==="quadro";
 return `<article class="sheet" style="background:${sheet[2]};${dark?"color:#f3e9d7":""}">
  ${l.photo?`<img class="recipe-circle" src="${esc(l.photo)}" alt="">`:`<div class="recipe-circle-emoji">${l.emoji||"🧺"}</div>`}
  <h3 style="text-align:center;margin:4px 0 14px;font-size:1.4rem">Lista de compras — ${esc(l.name)}</h3>
  ${l.items.map(i=>`<div class="shop-item ${i.mark==="bought"?"done":""}">
    <span class="prod">${productEmoji(i.buy)}</span>
    <span class="txt"><b>${esc(i.buy)}</b>${i.recipe&&norm(i.recipe)!==norm(i.buy)?`<small>na receita: ${esc(i.recipe)}</small>`:""}</span>
    <span style="font-weight:900;font-size:1.05rem">${i.mark==="bought"?"✓":i.mark==="missed"?"✕":"☐"}</span>
   </div>`).join("")||`<p class="empty">Lista vazia.</p>`}
  ${l.total?`<div class="total-box"><span>Total gasto: R$ ${esc(l.total)}</span></div>`:""}
 </article>`;
}
function achievementPrintHTML(a){
 const row=(label,v)=>`<div class="rate-grid"><span>${label}</span><span>${"★".repeat(v||0)}${"☆".repeat(5-(v||0))}</span></div>`;
 return `<article class="paper-card" style="font-family:${fontFamily(a.font||"classica")};${a.bg?`background:${a.bg}`:""}">
  <div style="text-align:center">${a.photo?`<img class="ach-photo" style="width:150px;height:150px" src="${esc(a.photo)}" alt="">`:`<span class="ach-emoji" style="width:150px;height:150px;font-size:4.4rem;margin:0 auto">${dishEmoji(a.name)}</span>`}
  <h2>${esc(a.name)}</h2>
  <div style="margin-top:6px"><span class="seal ${a.status==="Fiz"?"fiz":"tentei"}">${esc(a.status||"Tentei")}</span></div>
  <div class="muted small" style="margin-top:6px">${esc(a.date||"")} ${esc(a.time||"")}</div>
  <h3 style="font-size:1.6rem;margin:8px 0">Nota geral: ${achievementScore(a)?achievementScore(a).toFixed(1):"—"} ⭐</h3></div>
  ${a.story?`<p style="line-height:1.65">${esc(a.story)}</p>`:""}
  ${row("Dificuldade (1 fácil · 5 difícil)",a.dificuldade)}${row("Sabor",a.sabor)}${row("Textura",a.textura)}${row("História",a.historia)}${row("Apresentação",a.apresentacao)}
  ${(a.reactions||[]).length?`<div style="text-align:center;font-size:1.3rem;margin-top:12px">${a.reactions.join(" ")}</div>`:""}
 </article>`;
}

/* ---------- render e navegação ---------- */
const NAV_ICONS={"inicio": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 11 12 4l8 7\"/><path d=\"M6 9.5V20h12V9.5\"/><path d=\"M10 20v-5h4v5\"/></svg>", "receitas": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6c-2-1.6-4.5-2-8-2v14c3.5 0 6 .4 8 2 2-1.6 4.5-2 8-2V4c-3.5 0-6 .4-8 2z\"/><path d=\"M12 6v14\"/></svg>", "menus": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><path d=\"M7 3v7M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 10v11\"/><path d=\"M17 3c-1.8 1.5-2.5 4-2.5 6.5 0 2 .8 3 2.5 3V21M17 3v18\"/></svg>", "tecnicas": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"><path d=\"m12 4 9 4.5-9 4.5-9-4.5z\"/><path d=\"m3.5 12.5 8.5 4.2 8.5-4.2\"/><path d=\"m3.5 16.5 8.5 4.2 8.5-4.2\"/></svg>", "lista": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 10h14l-1.4 9a2 2 0 0 1-2 1.7H8.4a2 2 0 0 1-2-1.7z\"/><path d=\"M8.5 10 12 4l3.5 6\"/><path d=\"M9.5 14v3M14.5 14v3\"/></svg>", "favoritos": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"><path d=\"M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7z\"/></svg>"};
const TABS=[["inicio","","Início"],["receitas","","Receitas"],["menus","","Menus"],["tecnicas","","Técnicas"],["lista","","Lista"],["favoritos","","Favoritos"]];
function applySettings(){
 document.body.classList.toggle("dark",S.settings.theme==="escuro");
 document.documentElement.style.setProperty("--accent",S.settings.color||"#146c38");
 document.body.style.fontFamily=fontFamily(S.settings.font);
 const wp=$("#wallpaper");
 if(S.settings.wallpaper==="minha-foto"&&S.settings.wallpaperImg){
  wp.style.backgroundImage=`url('${S.settings.wallpaperImg}')`;wp.style.backgroundSize="cover";
 }else{
  const w=WALLPAPERS.find(x=>x[0]===S.settings.wallpaper);
  wp.style.background=w&&w[2]?w[2]:"transparent";
 }
 wp.style.opacity=(S.settings.wallVisibility??100)/100;
 wp.style.filter=`brightness(${S.settings.wallBrightness||100}%)`;
}
function renderNav(){
 $("#bottom-nav").innerHTML=TABS.map(([id,ic,label])=>`<button type="button" class="${S.tab===id?"active":""}" data-action="tab" data-tab="${id}"><span class="ic">${NAV_ICONS[id]||ic}</span>${label}${id==="lista"&&S.shoppingLists.length?`<span class="badge">${S.shoppingLists.length}</span>`:""}</button>`).join("");
 $("#nova-btn").style.display="flex";
}
function render(){
 applySettings();
 const app=$("#app");
 if(S.tab==="inicio")app.innerHTML=homeHTML();
 else if(S.tab==="receitas")app.innerHTML=profileHTML()+recipesHTML();
 else if(S.tab==="menus")app.innerHTML=profileHTML()+menusHTML();
 else if(S.tab==="tecnicas")app.innerHTML=profileHTML()+techniquesHTML();
 else if(S.tab==="lista")app.innerHTML=profileHTML()+listsHTML();
 else app.innerHTML=profileHTML()+favoritesHTML();
 renderNav();renderLetter();applyCelebrationFx();
 const tabChanged=app.dataset.tab!==S.tab;
 app.dataset.tab=S.tab;
 if(tabChanged){
  app.classList.remove("screen-enter");void app.offsetWidth;app.classList.add("screen-enter");
  [...app.children].forEach((el,i)=>{el.style.setProperty("--rise-delay",Math.min(i,14)*55+"ms");el.classList.add("rise-in")});
 }
 bindSearches();
 bindTechDrag();hydratePhotos(app);
}
function bindSearches(){
 const search=$("#recipe-search");
 if(search&&!search.dataset.bound){search.dataset.bound="1";search.addEventListener("input",e=>{
  S.recipeSearch=e.target.value;
  const pos=e.target.selectionStart;updateRecipesArea();
  const again=$("#recipe-search");again.focus();again.setSelectionRange(pos,pos);
 });}
 const achSearchEl=$("#ach-search");
 if(achSearchEl&&!achSearchEl.dataset.bound){achSearchEl.dataset.bound="1";achSearchEl.addEventListener("input",e=>{
  achSearch=e.target.value;const pos=e.target.selectionStart;updateFavArea();
  const again=$("#ach-search");again.focus();again.setSelectionRange(pos,pos);
 });}
}
function bindTechDrag(){
 const card=$("#tech-front");if(!card||card.dataset.dragBound)return;
 card.dataset.dragBound="1";
 const behind=card.parentElement?card.parentElement.querySelector(".tech-card.behind"):null;
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let start=null,raf=0,pending=null,returnTimer=0;
 // pinta a carta seguindo o dedo: inclinação leve, sobe um pouquinho e a
 // carta de trás vai se ajeitando conforme a da frente sai
 const paint=dx=>{
  const lift=clamp(Math.abs(dx)/160,0,1);
  card.style.transform=`translate3d(${dx}px,${(-4*lift).toFixed(1)}px,0) rotate(${(-1.1+clamp(dx/30,-7,7)).toFixed(2)}deg) scale(${(1+0.012*lift).toFixed(3)})`;
  if(behind){
   const p=clamp(Math.abs(dx)/150,0,1);
   behind.style.transform=`rotate(${(2.2-1.6*p).toFixed(2)}deg) translateY(${(10-6*p).toFixed(1)}px) scale(${(0.97+0.025*p).toFixed(3)})`;
   behind.style.opacity=(0.65+0.3*p).toFixed(2);
  }
 };
 // junta os movimentos do dedo num desenho por quadro: sem atraso nem tremida
 const schedule=dx=>{
  pending=dx;
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(pending!==null&&start&&start.lock==="x")paint(pending);pending=null});
 };
 const stopPaint=()=>{pending=null;if(raf){cancelAnimationFrame(raf);raf=0}};
 const clearBehind=animate=>{
  if(!behind)return;
  if(animate&&!reduced()){
   behind.style.transition="transform .5s cubic-bezier(.22,1,.36,1),opacity .5s ease";
   behind.style.transform="";behind.style.opacity="";
   setTimeout(()=>{behind.style.transition="";behind.style.animation=""},540);
  }else{behind.style.transition="";behind.style.transform="";behind.style.opacity="";behind.style.animation=""}
 };
 // soltou antes do limite: volta macia ao lugar, com elástico leve
 const settleBack=()=>{
  start=null;stopPaint();
  card.classList.remove("tech-dragging");
  if(reduced()){card.style.transform="";clearBehind(false);return}
  card.classList.add("tech-returning");
  void card.offsetWidth;
  card.style.transform="";
  clearBehind(true);
  clearTimeout(returnTimer);
  returnTimer=setTimeout(()=>card.classList.remove("tech-returning"),560);
 };
 // soltou além do limite (ou com um flick rápido): desliza macia para trás
 // do baralho a partir de onde o dedo soltou, sem salto
 const throwCard=dir=>{
  start=null;stopPaint();
  card.classList.remove("tech-dragging");
  if(reduced()){techAdvanceCard();return}
  const w=card.offsetWidth||340;
  card.classList.add("tech-throwing");
  void card.offsetWidth;
  card.style.transform=`translate3d(${dir*(w*1.18)}px,14px,0) rotate(${(dir*15-1.1).toFixed(1)}deg) scale(.98)`;
  card.style.opacity=".1";
  if(behind){
   behind.style.transition="transform .38s cubic-bezier(.22,1,.36,1),opacity .38s ease";
   behind.style.transform="rotate(.6deg) translateY(4px) scale(.995)";
   behind.style.opacity=".95";
  }
  setTimeout(techAdvanceCard,370);
 };
 card.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;
  if(card.classList.contains("tech-throwing"))return;
  if(e.target.closest&&e.target.closest("button,a,input,textarea,select,label"))return;
  // se pegar a carta no meio da volta elástica, continua de onde ela está
  let baseX=0;
  if(card.classList.contains("tech-returning")){
   clearTimeout(returnTimer);
   const m=/matrix\(([^)]+)\)/.exec(getComputedStyle(card).transform||"");
   if(m)baseX=parseFloat(m[1].split(",")[4])||0;
   card.classList.remove("tech-returning");
   card.classList.add("tech-dragging");
   if(behind){behind.style.animation="none";behind.style.transition="none"}
   paint(baseX);
  }
  start={id:e.pointerId,x:e.clientX,y:e.clientY,lock:null,baseX,samples:[{x:e.clientX,t:performance.now()}]};
  try{card.setPointerCapture(e.pointerId)}catch(_){}
 });
 card.addEventListener("pointermove",e=>{
  if(!start||e.pointerId!==start.id)return;
  const rawDx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!start.lock){
   if(Math.abs(rawDx)<8&&Math.abs(dy)<8)return;
   // rolagem vertical continua rolando: solta o gesto sem mover a carta
   if(Math.abs(dy)>Math.abs(rawDx)){if(start.baseX)settleBack();else start=null;return}
   start.lock="x";card.classList.add("tech-dragging");
   if(behind){behind.style.animation="none";behind.style.transition="none"}
  }
  if(e.cancelable)e.preventDefault();
  const now=performance.now();
  start.samples.push({x:e.clientX,t:now});
  while(start.samples.length>2&&now-start.samples[0].t>120)start.samples.shift();
  schedule(start.baseX+rawDx);
 });
 card.addEventListener("pointerup",e=>{
  if(!start||e.pointerId!==start.id)return;
  const dx=start.baseX+(e.clientX-start.x),wasDrag=start.lock==="x";
  if(!wasDrag){if(start.baseX)settleBack();else start=null;return}
  const now=performance.now();
  start.samples.push({x:e.clientX,t:now});
  while(start.samples.length>1&&now-start.samples[0].t>120)start.samples.shift();
  const s=start.samples,dt=s.length>1?s[s.length-1].t-s[0].t:0;
  const vx=dt>0?(s[s.length-1].x-s[0].x)/dt:0;
  const threshold=clamp((card.offsetWidth||340)*0.22,56,84);
  const flick=Math.abs(vx)>0.45&&Math.abs(dx)>24&&Math.sign(vx)===Math.sign(dx);
  if(Math.abs(dx)>threshold||flick)throwCard(dx<0?-1:1);
  else settleBack();
 });
 card.addEventListener("pointercancel",()=>{
  if(start&&(start.lock==="x"||start.baseX))settleBack();else start=null;
 });
 card.addEventListener("dragstart",e=>e.preventDefault());
}
let techHistory=[];
function techDeck(){
 let deck=techOrder();
 if(S.technique.filter!=="Todas")deck=deck.filter(t=>t.cat===S.technique.filter);
 return deck;
}
let lastPointerScrollY=null,lastPointerAt=0;
document.addEventListener("pointerdown",e=>{lastPointerScrollY=window.scrollY;lastPointerAt=Date.now();if(e.target.closest&&e.target.closest("#tech-area button"))e.preventDefault()});
function updateTechArea(){
 const area=$("#tech-area");
 if(!area){render();return}
 const y=(typeof lastPointerScrollY==="number"&&lastPointerScrollY>0&&Date.now()-lastPointerAt<3000)?lastPointerScrollY:window.scrollY;
 if(document.activeElement&&area.contains(document.activeElement))document.activeElement.blur();
 area.innerHTML=techAreaHTML();
 $$("[data-action=tech-filter]").forEach(b=>b.classList.toggle("active",b.dataset.cat===S.technique.filter));
 bindTechDrag();hydratePhotos(area);
 // mantém a rolagem onde estava (o botão focado some na troca e o navegador voltaria ao topo)
 const restore=()=>{if(Math.abs(window.scrollY-y)>2)window.scrollTo({top:y,behavior:"instant"})};
 restore();requestAnimationFrame(restore);setTimeout(restore,60);setTimeout(restore,320);setTimeout(restore,700);
}
function techAdvanceCard(){
 const deck=techDeck();if(!deck.length)return;
 const card=$("#tech-front");
 if(card){if(card.dataset.techAdvancing)return;card.dataset.techAdvancing="1"}
 if(Date.now()-lastPointerAt>=3000){lastPointerScrollY=window.scrollY;lastPointerAt=Date.now()}
 techHistory.push(S.technique.index);S.technique.index=(S.technique.index+1)%deck.length;save();updateTechArea();
}
function techNext(){
 const deck=techDeck();if(!deck.length)return;
 const card=$("#tech-front");
 if(card&&card.classList.contains("tech-throwing"))return;
 if(card&&!matchMedia("(prefers-reduced-motion: reduce)").matches){card.classList.add(card.dataset.throwDir==="left"?"tech-throw-left":"tech-throw");setTimeout(techAdvanceCard,340)}
 else techAdvanceCard();
}
function openTechStyle(){
  const st=S.technique.style;
  openModal(`<div class="modal-head"><h2>Carta de técnica</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <h3>Fundo da carta</h3><div class="opt-grid">${TECH_BGS.map(([id,name,css])=>`<button type="button" class="opt-card ${st.background===id?"selected":""}" data-tech-bg="${id}"><span class="swatch" style="display:block;background:${css}"></span>${name}</button>`).join("")}</div>
  <label style="display:block;margin-top:12px">Foto da galeria no fundo</label><label class="btn soft editor-photo-btn">📷 Adicionar foto<input id="tech-bgimg" type="file" accept="image/*" hidden></label>
  <h3>Borda da carta</h3><div class="opt-grid">${TECH_BORDERS.map(([id,name,color])=>`<button type="button" class="opt-card ${st.border===id?"selected":""}" data-tech-border="${id}"><span class="swatch" style="display:block;background:#fffdf7;border:5px solid ${color}"></span>${name}</button>`).join("")}</div>
  <h3>Fonte das letras</h3><div id="tech-font">${fontOptions(st.font||"classica")}</div>`);
  const pick=(sel,btn)=>$$(sel).forEach(x=>x.classList.toggle("selected",x===btn));
  $$("[data-tech-bg]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.background=b.dataset.techBg;S.technique.style.bgImg="";save();updateTechArea();pick("[data-tech-bg]",b)}));
  $$("[data-tech-border]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.border=b.dataset.techBorder;save();updateTechArea();pick("[data-tech-border]",b)}));
  $$("#tech-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.font=b.dataset.fontPick;save();updateTechArea();pick("#tech-font [data-font-pick]",b)}));
  $("#tech-bgimg").addEventListener("change",async e=>{if(e.target.files[0]){S.technique.style.bgImg=await readPhoto(e.target.files[0],1000);save();updateTechArea()}});
 }
/* ---------- ações ---------- */
document.addEventListener("click",async e=>{
 const el=e.target.closest("[data-action]");
 if(!el)return;
 const action=el.dataset.action;
 const page=+el.dataset.page;
 if(action==="tab"){buzz();S.tab=el.dataset.tab;save();render();scrollTo({top:0})}
 else if(action==="open-menu")openAppMenu();
 else if(action==="edit-profile"){profileDraft=null;openProfileEditor("foto")}
 else if(action==="open-menu-view")openMenuView(el.dataset.id);
 else if(action==="menu-font")openFontMenu();
 else if(action==="menu-color")openColorMenu();
 else if(action==="menu-wallpaper")openWallpaperMenu();
 else if(action==="menu-theme"){S.settings.theme=S.settings.theme==="escuro"?"claro":"escuro";save();closeModal();render()}
 else if(action==="menu-celebrations")openCelebrationsMenu();
 else if(action==="menu-document")openDocument();
 else if(action==="menu-install"){closeModal();if(installPrompt){installPrompt.prompt();installPrompt.userChoice.finally(()=>installPrompt=null)}}
 else if(action==="toggle-celebrations"){S.settings.celebrationsOn=!S.settings.celebrationsOn;save();
  el.classList.toggle("on",S.settings.celebrationsOn);renderLetter();applyCelebrationFx()}
 else if(action==="celeb-auto"){S.home.previewCeleb="";closeModal();S.tab="inicio";save();render()}
 else if(action==="celeb-preview"){S.home.previewCeleb=el.dataset.id;S.settings.celebrationsOn=true;closeModal();S.tab="inicio";save();render();scrollTo({top:0})}
 else if(action==="christmas-models"){openChristmasModels(activeCelebration())}
 else if(action==="christmas-back"){openCelebrationCard(activeCelebration())}
 else if(action==="christmas-model"){S.settings.christmasModel=+el.dataset.value;save();openCelebrationCard(activeCelebration())}
 else if(action==="backup-download"){
  const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="copia-caderno-de-receitas-luan-victor.json";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Cópia baixada 📜");
 }
 else if(action==="open-cover")openCover();
 else if(action==="fav-outra"){
  const favs=S.recipes.filter(r=>r.favorite);
  if(favs.length>1){let n;do{n=favs[Math.floor(Math.random()*favs.length)]}while(n.page===S.home.favPage);S.home.favPage=n.page;save();render()}
  else toast("Marque mais receitas como favoritas ❤️");
 }
 else if(action==="tech-outra"){
  const techs=C.techniques||[];
  if(techs.length>1){let n;do{n=techs[Math.floor(Math.random()*techs.length)]}while(n.id===S.home.techId);S.home.techId=n.id;save();render()}
 }
 else if(action==="goto-tech"){
  S.technique.filter="Todas";
  const deck=techOrder();const i=deck.findIndex(t=>t.id===el.dataset.id);
  if(i>=0)S.technique.index=i;
  S.tab="tecnicas";save();render();scrollTo({top:0});
 }
 else if(action==="tip-outra"){S.home.tipIndex++;save();render()}
 /* receitas */
 else if(action==="recipe-filter"){S.recipeFilter=el.dataset.cat;save();updateRecipesArea()}
 else if(action==="open-recipe")openRecipe(page);
 else if(action==="edit-recipe"){const r=S.recipes.find(x=>x.page===page);if(r)recipeForm(r)}
 else if(action==="toggle-fav"){
  const r=S.recipes.find(x=>x.page===page);
  if(r){r.favorite=!r.favorite;save();
   $$("[data-action='toggle-fav']").forEach(b=>{
    if(+b.dataset.page===page){b.textContent=r.favorite?"❤️":"🤍";b.setAttribute("aria-pressed",r.favorite)}
   });
   /* desfavoritou dentro de Favoritos: só o card sai, sem piscar a tela */
   if(!r.favorite&&S.tab==="favoritos"&&favTab==="favoritos"&&!$("#modal-root").innerHTML){
    const card=el.closest(".recipe-card");if(card)card.remove();
    const count=$("#app [data-action='fav-tab'][data-tab='favoritos'] .chip-count");
    if(count)count.textContent=S.recipes.filter(x=>x.favorite).length;
    if(!S.recipes.some(x=>x.favorite))updateFavArea();
   }
  }
 }
 else if(action==="delete-recipe"){
  const r=S.recipes.find(x=>x.page===page);if(!r)return;
  confirmBox("Apagar receita?",`A Receita Nº ${String(r.page).padStart(2,"0")} — ${r.name} sai do seu caderno.`,"Apagar receita",()=>{
   S.recipes=S.recipes.filter(x=>x.page!==page);save();render();toast("Receita apagada");
  });
 }
 else if(action==="recipe-basket"){
  const r=S.recipes.find(x=>x.page===page);if(!r)return;
  createListFrom(r.name,r.ingredients,recipePhoto(r),dishEmoji(r.name));
  closeModal();S.tab="lista";save();render();toast("Lista criada na Lista 🧺");
 }
 else if(action==="share-recipe"){
  const r=S.recipes.find(x=>x.page===page);if(!r)return;
  await shareRecipeImage(r);
 }
 else if(action==="print-recipe"){
  const r=S.recipes.find(x=>x.page===page);if(r)printCard(recipePrintHTML(r),false);
 }
 else if(action==="new-category"){
  openModal(`<div class="modal-head"><h2>Nova categoria</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <p class="muted">Ela procura sozinha nas suas receitas. Ex.: “Sorvete” encontra seus sorvetes; “Pescado” encontra tudo que vem da água.</p>
  <label>Nome da categoria</label><input id="cat-name" placeholder="Ex.: Sorvetes">
  <div class="btn-row"><button type="button" class="btn" id="cat-create">Criar categoria</button></div>`);
  $("#cat-create").addEventListener("click",()=>{
   const name=$("#cat-name").value.trim();
   if(!name){toast("Dê um nome à categoria");return}
   if([...S.categories,"Doces","Salgados","Acompanhamentos","Outros"].some(c=>norm(c)===norm(name))){toast("Essa categoria já existe");return}
   S.categories.push(name);S.recipeFilter=name;save();closeModal();render();
   const found=S.recipes.filter(r=>categoryMatches(name,r)).length;
   toast(`Categoria “${name}” criada. Encontrei ${found} receita${found===1?"":"s"} sua${found===1?"":"s"} nela.`);
  });
 }
 else if(action==="category-options"){
  openModal(`<div class="modal-head"><h2>“${esc(S.recipeFilter)}”</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <div class="menu-list">
   <button type="button" data-action="rename-category"><span class="ic">✏️</span>Renomear categoria</button>
   <button type="button" data-action="delete-category"><span class="ic">🗑️</span>Apagar categoria</button>
  </div>`);
 }
 else if(action==="rename-category"){
  const old=S.recipeFilter;
  openModal(`<div class="modal-head"><h2>Renomear categoria</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <label>Novo nome</label><input id="cat-name" value="${esc(old)}">
  <div class="btn-row"><button type="button" class="btn" id="cat-rename">Salvar nome</button></div>`);
  $("#cat-rename").addEventListener("click",()=>{
   const name=$("#cat-name").value.trim();if(!name){toast("Escreva o novo nome da categoria");return}
   S.categories=S.categories.map(c=>c===old?name:c);
   S.recipes.forEach(r=>{if(r.category===old)r.category=name});
   S.recipeFilter=name;save();closeModal();render();toast("Categoria renomeada");
  });
 }
 else if(action==="delete-category"){
  const cat=S.recipeFilter;
  confirmBox("Apagar categoria?",`A categoria “${cat}” some. Suas receitas não são apagadas.`,"Apagar categoria",()=>{
   S.categories=S.categories.filter(c=>c!==cat);
   S.recipes.forEach(r=>{if(r.category===cat)r.category="Outros"});
   S.recipeFilter="Todas";save();closeModal();render();toast("Categoria apagada");
  });
 }
 /* menus */
 else if(action==="new-menu")menuForm(null);
 else if(action==="edit-menu")menuForm(S.menus.find(m=>String(m.id)===String(el.dataset.id)));
 else if(action==="delete-menu"){
  confirmBox("Apagar menu?","Esse menu sai do seu caderno.","Apagar menu",()=>{
   S.menus=S.menus.filter(m=>String(m.id)!==String(el.dataset.id));save();render();toast("Menu apagado");
  });
 }
 else if(action==="share-menu"){
  const m=S.menus.find(x=>String(x.id)===String(el.dataset.id));if(!m)return;
  await shareCardImage({title:m.title||"Menu",subtitle:m.subtitle||"",emoji:"🍽️",letterColor:m.letterColor,bgColor:(MENU_THEMES.find(t=>t[0]===m.bg)||MENU_THEMES[0])[2],
   lines:(m.sections||[]).flatMap(s=>[String(s.title||"").toUpperCase(),...lines(s.items)]).concat(m.closing?[m.closing]:[])});
 }
 else if(action==="print-menu"){
  const m=S.menus.find(x=>String(x.id)===String(el.dataset.id));if(m)printCard(menuPaperHTML(m));
 }
 /* técnicas */
 else if(action==="tech-filter"){S.technique.filter=el.dataset.cat;S.technique.index=0;techHistory=[];save();updateTechArea()}
 else if(action==="tech-next")techNext();
 else if(action==="tech-prev"){
  const deck=techDeck();if(deck.length){techHistory.push(S.technique.index);S.technique.index=(S.technique.index-1+deck.length)%deck.length;save();updateTechArea()}
 }
 else if(action==="tech-back"){
  const prev=techHistory.pop();
  if(prev!==undefined){S.technique.index=prev;save();updateTechArea()}
  else toast("Nenhuma carta para voltar ainda 🃏");
 }
 else if(action==="tech-shuffle"){
  const order=techOrder().map(t=>t.id);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  S.technique.order=order;S.technique.index=0;techHistory=[];save();updateTechArea();toast("Baralho embaralhado 🔀");
 }
 else if(action==="tech-star"){
  const deck=techDeck();const front=deck[((S.technique.index%deck.length)+deck.length)%deck.length];
  if(front){S.technique.ratings[front.id]=+el.dataset.value;save();
   const rate=el.closest(".tech-rate");
   if(rate){rate.querySelectorAll("[data-action='tech-star']").forEach(b=>{
     const on=+b.dataset.value<=+el.dataset.value;
     b.classList.toggle("on",on);b.textContent=on?"★":"☆";});
    const label=rate.querySelector(".tech-rate-label");
    if(label)label.textContent=el.dataset.value+" de 5 estrelas";}
   const rated=Object.keys(S.technique.ratings).length;
   $$("[data-tech-rated]").forEach(n=>n.textContent=rated);
  }
 }
 else if(action==="tech-style"){openTechStyle()} else if(action==="share-tech"){
  const t=(C.techniques||[]).find(x=>x.id===el.dataset.id);if(!t)return;
  await shareCardImage({title:t.name,subtitle:"Técnica · "+t.cat,photo:await ensurePhoto("tech",t),emoji:t.emoji||"🔪",
   lines:[t.what,...(t.steps||[]).map((s,i)=>(i+1)+". "+s),"👨‍🍳 Dica do chef: "+(t.tip||"")]});
 }
 else if(action==="print-tech"){
  const t=(C.techniques||[]).find(x=>x.id===el.dataset.id);if(t){await ensurePhoto("tech",t);printCard(techPrintHTML(t))}
 }
 /* lista */
 else if(action==="open-list")openList(el.dataset.id);
 else if(action==="delete-list"){
  confirmBox("Apagar lista?","Essa lista de compras sai da Lista.","Apagar lista",()=>{
   S.shoppingLists=S.shoppingLists.filter(l=>String(l.id)!==String(el.dataset.id));save();render();toast("Lista apagada");
  });
 }
 else if(action==="mark-item"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  const item=l&&l.items.find(i=>String(i.id)===String(el.dataset.item));
  if(item){
   item.mark=item.mark===el.dataset.mark?"":el.dataset.mark;save();
   /* só este item muda no lugar: folha, rolagem e animações ficam como estão */
   const row=el.closest("[data-shop-item]");
   if(row){
    row.classList.toggle("done",item.mark==="bought");
    row.querySelectorAll("[data-action='mark-item']").forEach(b=>{
     const on=item.mark===b.dataset.mark;
     b.classList.toggle("bought",on&&b.dataset.mark==="bought");
     b.classList.toggle("missed",on&&b.dataset.mark==="missed");
     b.setAttribute("aria-pressed",on);
    });
   }
   syncListUI(l);
  }
 }
 else if(action==="remove-item"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  if(l){l.items=l.items.filter(i=>String(i.id)!==String(el.dataset.item));save();
   const row=el.closest("[data-shop-item]");if(row)row.remove();syncListUI(l)}
 }
 else if(action==="add-item"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  const input=$("#new-item");const txt=input.value.trim();
  if(l&&txt){
   const item={id:uid(),buy:txt,recipe:"",mark:"",manual:true};
   l.items.push(item);save();
   const box=$("#modal-root [data-shop-items]");
   if(box){const empty=box.querySelector(".shop-empty");if(empty)empty.remove();
    box.insertAdjacentHTML("beforeend",shopItemHTML(l,item));}
   input.value="";input.focus();syncListUI(l);
  }
  else toast("Escreva o item primeiro 🧺");
 }
 else if(action==="clear-bought"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.id));
  if(l){l.items=l.items.filter(i=>i.mark!=="bought");save();
   $$("#modal-root .shop-item.done").forEach(row=>row.remove());syncListUI(l);toast("Comprados limpos ✓")}
 }
 else if(action==="list-sheet-toggle"){
  const picker=$("#modal-root [data-folha-picker]");
  if(picker){picker.hidden=!picker.hidden;
   $$("#modal-root [data-action='list-sheet-toggle']").forEach(b=>b.setAttribute("aria-expanded",!picker.hidden));}
 }
 else if(action==="list-sheet"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  if(l){l.sheet=el.dataset.sheet;save();
   const sheet=SHEETS.find(x=>x[0]===l.sheet)||SHEETS[0];
   const art=$("#modal-root [data-shop-sheet]");
   if(art){art.style.background=sheet[2];art.style.color=l.sheet==="quadro"?"#f3e9d7":""}
   $$("#modal-root [data-action='list-sheet']").forEach(b=>b.classList.toggle("selected",b.dataset.sheet===l.sheet));
  }
 }
 else if(action==="share-list"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.id));if(!l)return;
  await shareCardImage({title:"Lista de compras",subtitle:l.name,photo:l.photo,emoji:l.emoji||"🧺",
   lines:l.items.map(i=>(i.mark==="bought"?"✓ ":i.mark==="missed"?"✕ ":"• ")+i.buy).concat(l.total?["Total gasto: R$ "+l.total]:[])});
 }
 else if(action==="print-list"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.id));if(l)printCard(listPrintHTML(l));
 }
 /* favoritos / conquistas / memórias */
 else if(action==="fav-tab"){favTab=el.dataset.tab;updateFavArea()}
 else if(action==="ach-filter"){achFilter=el.dataset.v;updateFavArea()}
 else if(action==="ach-sort"){achSort=el.dataset.v;updateFavArea()}
 else if(action==="new-achievement")achievementForm(null);
 else if(action==="edit-achievement")achievementForm(S.achievements.find(a=>String(a.id)===String(el.dataset.id)));
 else if(action==="open-achievement")openAchievement(el.dataset.id);
 else if(action==="delete-achievement"){
  confirmBox("Apagar conquista?","Esse registro sai das suas Conquistas.","Apagar conquista",()=>{
   S.achievements=S.achievements.filter(a=>String(a.id)!==String(el.dataset.id));save();render();toast("Conquista apagada");
  });
 }
 else if(action==="ach-react"){
  const a=S.achievements.find(x=>String(x.id)===String(el.dataset.id));
  if(a){a.reactions=a.reactions||[];const e=el.dataset.emoji;
   a.reactions=a.reactions.includes(e)?a.reactions.filter(x=>x!==e):[...a.reactions,e];
   save();el.classList.toggle("on",a.reactions.includes(e))}
 }
 else if(action==="share-achievement"){
  const a=S.achievements.find(x=>String(x.id)===String(el.dataset.id));if(!a)return;
  await shareCardImage({title:a.name,subtitle:`${a.status} · ${a.date||""} ${a.time||""}`,photo:a.photo,emoji:dishEmoji(a.name),
   lines:[`Nota geral: ${achievementScore(a)?achievementScore(a).toFixed(1):"—"} ⭐`,
    `Sabor ${"★".repeat(a.sabor||0)} · Textura ${"★".repeat(a.textura||0)} · História ${"★".repeat(a.historia||0)} · Apresentação ${"★".repeat(a.apresentacao||0)}`,
    a.story||""]});
 }
 else if(action==="print-achievement"){
  const a=S.achievements.find(x=>String(x.id)===String(el.dataset.id));if(a)printCard(achievementPrintHTML(a));
 }
 else if(action==="new-folder")folderForm(null);
 else if(action==="edit-folder")folderForm(S.memoryFolders.find(f=>String(f.id)===String(el.dataset.id)));
 else if(action==="open-folder")openFolder(el.dataset.id);
 else if(action==="delete-folder"){
  const f=S.memoryFolders.find(x=>String(x.id)===String(el.dataset.id));if(!f)return;
  confirmBox("Apagar a pasta?",`A pasta “${f.name}” e a lista de memórias dela somem. As receitas continuam no seu Caderno.`,"Apagar pasta",()=>{
   S.memoryFolders=S.memoryFolders.filter(x=>String(x.id)!==String(f.id));save();render();toast("Pasta apagada");
  });
 }
 else if(action==="clear-folder"){
  const f=S.memoryFolders.find(x=>String(x.id)===String(el.dataset.id));if(!f)return;
  confirmBox("Apagar todas as memórias?",`Todas as memórias da pasta “${f.name}” somem, mas a pasta fica. As receitas continuam no seu Caderno.`,"Apagar todas",()=>{
   f.items=[];save();openFolder(f.id);renderNav();toast("Memórias apagadas");
  });
 }
 else if(action==="remove-memory"){
  const f=S.memoryFolders.find(x=>String(x.id)===String(el.dataset.folder));if(!f)return;
  confirmBox("Apagar esta memória?","Ela sai desta pasta. A receita continua no seu Caderno.","Apagar memória",()=>{
   f.items=(f.items||[]).filter(i=>!("own-"+i.page===el.dataset.key));
   save();openFolder(f.id);
  });
 }
 else if(action==="memory-keep"){
  const item={kind:"own",page:+el.dataset.id};
  openKeepMemory(item);
 }
});

/* ===== cara de aplicativo: voltar do Android, vibração leve, instalar ===== */
let installPrompt=null,lastBackAt=0;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});
window.addEventListener("appinstalled",()=>{installPrompt=null;toast("Caderno instalado 📖")});
function buzz(){try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}
try{history.replaceState({caderno:1},"");history.pushState({caderno:1},"")}catch(_){}
window.addEventListener("popstate",()=>{
 const cr=$("#confirm-root");
 if(cr&&cr.innerHTML){cr.innerHTML="";try{history.pushState({caderno:1},"")}catch(_){}return}
 if($("#modal-root").innerHTML){closeModal();try{history.pushState({caderno:1},"")}catch(_){}return}
 if(S.tab!=="inicio"){S.tab="inicio";save();render();scrollTo({top:0});try{history.pushState({caderno:1},"")}catch(_){}return}
 const now=Date.now();
 if(now-lastBackAt<2200){history.back();return}
 lastBackAt=now;toast("Toque voltar de novo para sair");
 try{history.pushState({caderno:1},"")}catch(_){}
});
$("#nova-btn").addEventListener("click",()=>{buzz();recipeForm(null)});
window.addEventListener("resize",renderLetter);
if("serviceWorker" in navigator){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
}
save();
render();
/* A tela de abertura já tem fechamento independente no index.html
   (prazo máximo de 2,5 s e toque fecha). Aqui só avisamos que o app
   renderizou, mantendo uma exibição mínima curta da capa. */
(function(){
 const hide=typeof window.__hideSplash==="function"?window.__hideSplash:()=>{
  const sp=document.getElementById("splash");
  if(sp){sp.classList.add("hide");sp.style.pointerEvents="none";setTimeout(()=>sp.remove(),500)}
 };
 setTimeout(hide,Math.max(0,650-performance.now()));
})();

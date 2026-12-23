"use strict";
/* Caderno de Receitas — aplicativo instalável (PWA), dados no aparelho */
const U = window.CADERNO_USER || {recipes:[],menus:[],categories:[],profile:{}};
const C = window.CADERNO_CONTENT || {dailyPool:[],techniques:[],celebrations:[],tips:[],glossary:{}};
const A = window.CADERNO_ASSETS || {tops:[],borders:[],plates:[],christmas:[],recipePhotos:{},profilePhoto:""};
const KEY = "caderno-de-receitas-v2";
const OLD_KEY = "caderno-de-receitas-github-v1";
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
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
  settings:{theme:"claro",color:"#146c38",font:"moderna",artV9:true,wallpaper:"padrao",wallpaperImg:"",wallBrightness:100,wallVisibility:100,celebrationsOn:true,christmasModel:0,letterPos:null},
  daily:{date:"",id:"",history:[],dismissed:[],reactions:{}},
  technique:{order:[],index:0,filter:"Todas",ratings:Object.assign({},U.techniqueRatings||{}),style:Object.assign({background:"padrao",border:"dourada-real",font:"classica"},U.techniqueStyle||{}),bgImg:""},
  home:{favPage:null,techId:"",tipIndex:0,celebIndex:0,previewCeleb:""},
  recipeFilter:"Todas",recipeSearch:""
 };
}
let S=defaultState();
try{
 const raw=localStorage.getItem(KEY);
 if(raw){const saved=JSON.parse(raw);S=Object.assign(defaultState(),saved);S.settings=Object.assign(defaultState().settings,saved.settings||{});if(!S.settings.artV9){if(S.settings.font==="classica")S.settings.font="moderna";S.settings.artV9=true}S.profile=Object.assign(defaultState().profile,saved.profile||{})}
 else{
  const old=localStorage.getItem(OLD_KEY);
  if(old){const o=JSON.parse(old);
   if(Array.isArray(o.recipes)&&o.recipes.length)S.recipes=o.recipes.map(r=>({...r,photo:(r.photo&&String(r.photo).startsWith("data:"))?r.photo:""}));
   if(Array.isArray(o.menus)&&o.menus.length)S.menus=o.menus.map(m=>Object.assign({bg:"eucalipto",brightness:100,visibility:100,vivid:50,letterColor:"#33402c",letterStrength:100,font:"classica",closing:""},m));
   if(Array.isArray(o.categories))S.categories=o.categories;
   if(o.profile)S.profile=Object.assign(S.profile,o.profile);
   if(Array.isArray(o.lists))S.shoppingLists=o.lists;
  }
 }
 (U.dailyReactions||[]).forEach(r=>{if(!S.daily.reactions[r.key])S.daily.reactions[r.key]={loved:!!r.loved,stars:r.stars||0}});
}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Espaço do aparelho cheio para salvar")}}
const pool=()=>C.dailyPool||[];
const poolById=id=>pool().find(r=>r.id===id)||pool().find(r=>norm(r.name)===norm(id));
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
   Receita do dia/comemoração/curtidas e cartas de técnica tentam carregar
   uma foto real do prato/técnica; o emoji/desenho fica como reserva
   elegante enquanto carrega, se não houver foto ou se estiver offline.
   URLs encontradas ficam salvas no aparelho e as imagens entram no cache
   do service worker, então depois de vistas funcionam offline. */
const PHOTO_SEED={"daily:pave-de-chocolate":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Pav%C3%AA_de_doce_de_leite.jpg/960px-Pav%C3%AA_de_doce_de_leite.jpg","daily:bacalhau-a-gomes-de-sa":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Bacalhau_%C3%A0_Gomes_de_S%C3%A1.jpg/960px-Bacalhau_%C3%A0_Gomes_de_S%C3%A1.jpg","daily:feijoada-completa":"https://upload.wikimedia.org/wikipedia/commons/8/84/Feijoada_01.jpg","daily:acaraje":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Bahia_acaraje.jpg/960px-Bahia_acaraje.jpg","daily:bacalhau-com-natas":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Bacalhau_com_natas.jpg/960px-Bacalhau_com_natas.jpg","daily:bacalhau-a-bras":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Bacalhau_a_Bras.jpg/960px-Bacalhau_a_Bras.jpg","daily:fondue-de-queijo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Cheese_fondue-01-a.jpg/960px-Cheese_fondue-01-a.jpg","daily:petit-gateau":"https://upload.wikimedia.org/wikipedia/commons/9/93/Gastro_petit-gateau-delicia.jpeg","daily:tiramisu":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Home-made_tiramisu%2C_november_2008.jpg/960px-Home-made_tiramisu%2C_november_2008.jpg","daily:colcannon":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Colcannon.JPG/960px-Colcannon.JPG","daily:eisbein":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Eisbein-1.jpg/960px-Eisbein-1.jpg","daily:pao-de-queijo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Pao_de_queijo_brasil.jpg/960px-Pao_de_queijo_brasil.jpg","daily:canja-de-galinha":"https://upload.wikimedia.org/wikipedia/commons/0/0d/Canja_de_galinha.jpg","daily:pizza-margherita":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg/960px-Neapolitan_pizza_at_Trappica_%2848701940197%29.jpg","daily:brigadeiro-tradicional":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Brigadeiro.jpg/960px-Brigadeiro.jpg","daily:pao-frances-caseiro":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Pao_frances.jpg/960px-Pao_frances.jpg","daily:canjica":"https://upload.wikimedia.org/wikipedia/commons/0/02/Dry_canjica_kernels.jpg","daily:pamonha":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Pamonha_1.jpg/960px-Pamonha_1.jpg","daily:pe-de-moleque":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Pe_de_moleque.jpg/960px-Pe_de_moleque.jpg","daily:pacoca":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Pa%C3%A7oca_salgada.JPG/960px-Pa%C3%A7oca_salgada.JPG","daily:caldo-verde":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Caldo_verde_-_Jul_2008.jpg/960px-Caldo_verde_-_Jul_2008.jpg","daily:arroz-doce":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Arroz_doce_-_Jul_2008.jpg/960px-Arroz_doce_-_Jul_2008.jpg","daily:queijadinha":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Queijadinha_SV300005.jpg/960px-Queijadinha_SV300005.jpg","daily:baiao-de-dois":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Bai%C3%A3o_de_dois.jpg/960px-Bai%C3%A3o_de_dois.jpg","daily:polvo-a-lagareiro":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Polvo_%C3%A0_Lagareiro.jpg/960px-Polvo_%C3%A0_Lagareiro.jpg","daily:frango-piri-piri":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/2018-02-03_Chicken_Piri-Piri%2C_Albufeira_%281%29.JPG/960px-2018-02-03_Chicken_Piri-Piri%2C_Albufeira_%281%29.JPG","daily:lomo-saltado":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Lomo_Saltado_-_Lima%2C_Peru_Miraflores_%28Tiendecita_Blanca%29.jpg/960px-Lomo_Saltado_-_Lima%2C_Peru_Miraflores_%28Tiendecita_Blanca%29.jpg","daily:bolo-de-cenoura":"https://upload.wikimedia.org/wikipedia/commons/c/ca/Peda%C3%A7o_de_Bolo_de_Cenoura%2C_08-12-2020.jpg","daily:mousse-de-maracuja":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Mousse_de_maracuj%C3%A1.jpg/960px-Mousse_de_maracuj%C3%A1.jpg","daily:quiche-lorraine":"https://upload.wikimedia.org/wikipedia/commons/7/7e/Quiche_Lorraine.jpg","daily:galette-complete-jambon-uf-fromage":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Galette_des_Rois.png/960px-Galette_des_Rois.png","daily:tarte-aux-pommes":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Tarte_aux_pommes_002.JPG/960px-Tarte_aux_pommes_002.JPG","daily:tarte-au-citron-meringuee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Tarte_au_citron.JPG/960px-Tarte_au_citron.JPG","daily:tarte-aux-oignons":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Tarte_c%C3%A9venole_%C3%A0_l%27oignon_doux.jpg/960px-Tarte_c%C3%A9venole_%C3%A0_l%27oignon_doux.jpg","daily:gratin-dauphinois":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Gratin_dauphinois.jpg/960px-Gratin_dauphinois.jpg","daily:salade-lyonnaise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Salade_lyonnaise.JPG/960px-Salade_lyonnaise.JPG","daily:salade-de-chevre-chaud":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Salade_de_ch%C3%A8vre_chaud_002.jpg/960px-Salade_de_ch%C3%A8vre_chaud_002.jpg","daily:salade-de-carottes-rapees":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Carottes_r%C3%A2p%C3%A9es.JPG/960px-Carottes_r%C3%A2p%C3%A9es.JPG","daily:salade-de-pommes-de-terre":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Salade_de_pommes_de_terre.jpg/960px-Salade_de_pommes_de_terre.jpg","daily:coq-au-vin":"https://upload.wikimedia.org/wikipedia/commons/5/5d/Coq_au_vin%2C_termin%C3%A9_2005-11-20.JPG","daily:boeuf-bourguignon":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Beef_bourguignon_NYT.jpg/960px-Beef_bourguignon_NYT.jpg","daily:blanquette-de-veau":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Blanquette_de_Veau_%281%29.JPG/960px-Blanquette_de_Veau_%281%29.JPG","daily:canard-a-l-orange":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Canard_%C3%A0_l%27orange_01.jpg/960px-Canard_%C3%A0_l%27orange_01.jpg","daily:lapin-a-la-moutarde":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Lapin_aux_deux_moutardes.jpg/960px-Lapin_aux_deux_moutardes.jpg","daily:sole-meuniere":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Sole_meuniere_%284689490702%29.jpg/960px-Sole_meuniere_%284689490702%29.jpg","daily:poulet-basquaise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Poulet_basquaise_01.jpg/960px-Poulet_basquaise_01.jpg","daily:fondue-savoyarde":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Fondue_p1150668.jpg/960px-Fondue_p1150668.jpg","daily:quenelles-de-brochet":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Quenelle_de_brochet_sauce_Nantua.jpg/960px-Quenelle_de_brochet_sauce_Nantua.jpg","daily:tacaca":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/MarciaDoCarmo_Gastronomia_Tacaca_Macapa_AP_%2840929001712%29.jpg/960px-MarciaDoCarmo_Gastronomia_Tacaca_Macapa_AP_%2840929001712%29.jpg","daily:manicoba":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Manicoba.jpg/960px-Manicoba.jpg","daily:cuscuz-de-tapioca-paraense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Pudim_de_tapioca.jpg/960px-Pudim_de_tapioca.jpg","daily:arroz-de-marisco-maranhense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Arroz_de_marisco_-_Tavira_2.jpg/960px-Arroz_de_marisco_-_Tavira_2.jpg","daily:moqueca-maranhense-de-peixe":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Moqueca_de_peixe.jpg/960px-Moqueca_de_peixe.jpg","daily:capote-maranhense":"https://upload.wikimedia.org/wikipedia/pt/1/18/Capote_poster.jpg","daily:sarrabulho-maranhense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Papas_de_sarrabulho_no_Porto.jpg/960px-Papas_de_sarrabulho_no_Porto.jpg","daily:buchada-maranhense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Buchada_de_bode_com_Gr%C3%A3o_de_bico.jpg/960px-Buchada_de_bode_com_Gr%C3%A3o_de_bico.jpg","daily:mocoto-maranhense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Mocot%C3%B3_ga%C3%BAcho.jpg/960px-Mocot%C3%B3_ga%C3%BAcho.jpg","daily:baiao-de-dois-maranhense":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Bai%C3%A3o_de_dois.jpg/960px-Bai%C3%A3o_de_dois.jpg","daily:doce-de-buriti":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Caixa_contendo_doce_de_buriti.jpg/960px-Caixa_contendo_doce_de_buriti.jpg","tech:brunoise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Karotten_brunoise.jpg/960px-Karotten_brunoise.jpg","tech:julienne":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Celery_julienne.JPG/960px-Celery_julienne.JPG","tech:mirepoix":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Mirepoix_on_cutting_board.jpg/960px-Mirepoix_on_cutting_board.jpg","tech:jardiniere":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Holdcroft_majolica_fish_and_lilies_jardiniere%2C_naturalistic_style_%28cropped%29.jpg/960px-Holdcroft_majolica_fish_and_lilies_jardiniere%2C_naturalistic_style_%28cropped%29.jpg","tech:diagonale-biais":"https://upload.wikimedia.org/wikipedia/commons/c/c3/Diagonale_Festival_of_Austrian_Film_Logo_.jpg","tech:ganache":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Chocolate_ganache_layer_of_samoa_cupcake.jpg","tech:pate-a-choux":"https://upload.wikimedia.org/wikipedia/commons/c/cf/Choux_pastry_swans.jpg","tech:tonkatsu":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Tonkatsu_of_Kimukatsu.jpg/960px-Tonkatsu_of_Kimukatsu.jpg","tech:gyoza":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Gyoza_japonais.jpg/960px-Gyoza_japonais.jpg","tech:okonomiyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Okonomiyaki_001.jpg/960px-Okonomiyaki_001.jpg","tech:takoyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Takoyaki.jpg/960px-Takoyaki.jpg","tech:teriyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Chicken_teriyaki.jpg/960px-Chicken_teriyaki.jpg","tech:sukiyaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Sukiyaki_01.jpg/960px-Sukiyaki_01.jpg","tech:shabu-shabu":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Shabu_Shabu_photo_Don_Ramey_Logan.jpg/960px-Shabu_Shabu_photo_Don_Ramey_Logan.jpg","tech:veloute":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Velout%C3%A9_de_mousseron.jpg/960px-Velout%C3%A9_de_mousseron.jpg","tech:sauce-tomate-molho-mae":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Fresh_Tomato_Sauce_%28Unsplash%29.jpg/960px-Fresh_Tomato_Sauce_%28Unsplash%29.jpg","tech:hollandaise":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Hollandaise_sauce.jpg/960px-Hollandaise_sauce.jpg","tech:consomme":"https://upload.wikimedia.org/wikipedia/commons/4/43/Consomme_de_volaille.jpg","tech:sous-vide":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Sous_Vide_Cooking.jpg/960px-Sous_Vide_Cooking.jpg","tech:quenelle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Quenelle_de_brochet_sauce_Nantua.jpg/960px-Quenelle_de_brochet_sauce_Nantua.jpg","tech:souffle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Bacon_and_Cheddar_Cheese_Souffl%C3%A9.jpg/960px-Bacon_and_Cheddar_Cheese_Souffl%C3%A9.jpg","tech:croissant-laminacao":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Ham_and_cheese_croissant_1119159785.jpg/960px-Ham_and_cheese_croissant_1119159785.jpg","tech:creme-brulee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg/960px-2014_0531_Cr%C3%A8me_br%C3%BBl%C3%A9e_Doi_Mae_Salong_%28cropped%29.jpg","tech:ratatouille":"https://upload.wikimedia.org/wikipedia/commons/3/37/Ratatouille_home_cooked.jpg","tech:coq-au-vin":"https://upload.wikimedia.org/wikipedia/commons/5/5d/Coq_au_vin%2C_termin%C3%A9_2005-11-20.JPG","tech:boeuf-bourguignon":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Beef_bourguignon_NYT.jpg/960px-Beef_bourguignon_NYT.jpg","tech:cassoulet":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Bowl_of_cassoulet.JPG/960px-Bowl_of_cassoulet.JPG","tech:gratin-dauphinois":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Gratin_dauphinois.jpg/960px-Gratin_dauphinois.jpg","tech:quiche-lorraine":"https://upload.wikimedia.org/wikipedia/commons/7/7e/Quiche_Lorraine.jpg","tech:tarte-tatin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Tarte_tatin.jpg/960px-Tarte_tatin.jpg","tech:brioche":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Brioche_Nanterre.jpg/960px-Brioche_Nanterre.jpg"};
PHOTO_SEED["daily:peru-assado"]="https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Roast_Turkey_with_vegetables.jpg/960px-Roast_Turkey_with_vegetables.jpg";
const PHOTO_CACHE_KEY="caderno-photo-urls-v1";
let photoUrlCache=null;
function loadPhotoUrlCache(){
 if(photoUrlCache)return photoUrlCache;
 try{photoUrlCache=JSON.parse(localStorage.getItem(PHOTO_CACHE_KEY)||"{}")}catch(e){photoUrlCache={}}
 return photoUrlCache;
}
function savePhotoUrlCache(){try{localStorage.setItem(PHOTO_CACHE_KEY,JSON.stringify(loadPhotoUrlCache()))}catch(e){}}
function knownPhoto(kind,id){
 const key=kind+":"+id;
 if(PHOTO_SEED[key])return PHOTO_SEED[key];
 const c=loadPhotoUrlCache()[key];
 return c&&c.url?c.url:"";
}
const PHOTO_STOP=new Set(["de","do","da","dos","das","com","e","em","no","na","ao","a","o","the","of","au","aux","et","la","le","les","paraense","maranhense","caseiro","caseira","tradicional","festa","feira","classico","classica"]);
function photoTokens(s){return norm(String(s||"").replace(/\(.*?\)/g," ")).split(/[^a-z0-9]+/).filter(t=>t.length>2&&!PHOTO_STOP.has(t))}
const PHOTO_SYNONYMS={"peru-assado":"roast turkey","tender-assado-com-abacaxi":"glazed ham","pernil-assado":"roast pork","chester-assado-com-ervas":"roast chicken","lombo-assado-com-frutas":"roast pork loin","salpicao-de-frango":"chicken salad","rabanada":"french toast","panetone":"panettone","chocotone":"panettone","colomba-pascal":"colomba pasquale","bolo-de-reis":"king cake","leitao-assado":"roast suckling pig","farofa-natalina":"farofa","arroz-natalino":"rice pilaf","salada-de-maionese":"potato salad","manjar-de-coco-com-ameixa":"coconut pudding","lentilha-da-sorte":"lentil soup","arroz-com-lentilha":"lentils and rice"};
function photoQueries(item){
 const seen=new Set(),qs=[];
 const add=q=>{q=q.trim();if(q&&!seen.has(q)){seen.add(q);qs.push(q)}};
 if(PHOTO_SYNONYMS[item.id])add("intitle:"+PHOTO_SYNONYMS[item.id]);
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
const PHOTO_REJECT=/(map|logo|diagram|illustration|drawing|icon|flag|coat of arms|menu board|restaurant interior|chef portrait|maison|statue|portrait|castle|chateau|château|church|museum|magazine|painting|festival|book cover|house in|street|chien|for dog|dog chew|pet food)/i;
const PHOTO_GENERIC=new Set(["arroz","bolo","sopa","salada","suco","sorvete","farofa","mousse","torta","frango","peixe","carne","molho","creme","doce","pao","massa","caldo","ensopado","gratin","tarte","quiche","galette","soupe","salade"]);
const PHOTO_FOOD_CAT=/(food|cuisine|dish|dessert|cake|soup|salad|cooking|culinary|meal|drink|beverage|bread|pastry|sushi|pasta|pizza|cheese|fruit|vegetable|meat|seafood|breakfast|snack|confection|ice cream|chocolate|recipe|kitchen|broth|sauce|cream|whipped|grill|roast|fried|baked)/i;
const PHOTO_BAD_CAT=/(painting|portrait|building|castle|church|coat of arms|statue|sculpture|landscape|museum|town|village|festival|people|person|architecture|exterior|interior of|featured pictures of|maps|flags|pet food|dog food|cat food|for dogs|for cats)/i;
async function commonsPhoto(item){
 const tokens=[...new Set(photoTokens(PHOTO_SYNONYMS[item.id]||"").concat(photoTokens(item.name)).concat(photoTokens(item.pt)))];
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
  const url=await commonsPhoto(item);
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
  const item=kind==="tech"?(C.techniques||[]).find(t=>t.id===id):poolById(id);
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
 let h=`<span class="stars" role="radiogroup" aria-label="Estrelas">`;
 for(let i=1;i<=5;i++)h+=`<button type="button" class="${i<=value?"on":""}" data-action="${action}" data-value="${i}" ${id?`data-id="${esc(id)}"`:""} aria-label="${i} estrelas">${i<=value?"★":"☆"}</button>`;
 return h+"</span>";
}
function lines(txt){return String(txt||"").split("\n").map(x=>x.trim()).filter(Boolean)}
function seededIndex(seed,len){let h=2166136261;for(const ch of seed){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return Math.abs(h)%Math.max(1,len)}

/* ---------- comemorações ---------- */
function celebDate(c,year){return new Date(year,(c.month||1)-1,c.day||1)}
function activeCelebration(){
 const list=C.celebrations||[]; if(!list.length)return null;
 if(S.home.previewCeleb){const p=list.find(c=>c.id===S.home.previewCeleb);if(p)return{...p,days:daysUntil(p),preview:true}}
 const now=new Date();now.setHours(0,0,0,0);
 let best=null;
 for(const c of list){
  for(const y of [now.getFullYear(),now.getFullYear()+1]){
   const d=celebDate(c,y);const diff=Math.round((d-now)/86400000);
   if(diff>=-2&&diff<=21&&(!best||diff<best.days))best={...c,days:diff};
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
function celebRecipes(c){
 if(!c)return[];
 const out=[];
 for(const ref of (c.recipes||[])){
  const r=poolById(ref)||pool().find(x=>norm(x.name)===norm(ref));
  if(r&&!out.includes(r))out.push(r);
 }
 return out.length?out:pool().slice(0,10);
}
function applyCelebrationFx(){
 const box=$("#celebration-fx");box.innerHTML="";
 if(!S.settings.celebrationsOn)return;
 const c=activeCelebration();if(!c)return;
 const theme=c.theme||"";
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
 // pecinhas caindo/subindo conforme o tema
 const confetti=["#e63946","#f4a261","#ffd60a","#2a9d8f","#4361ee","#ff5d8f"];
 const glyphs={natal:["❄️","❄️","✨"],reveillon:["✨","🎆","⭐"],pascoa:["🌸","🥚","🌷"],junina:["🔥","⭐","🎏"],namorados:["❤️","💕","💗"],halloween:["🎃","🦇","🕸️"],maes:["🌸","💐","🌷"],pais:["⭐","✨"],criancas:["⭐","🎈"],carnaval:["🎉","🎊"]};
 const confettiThemes=["carnaval","reveillon","criancas"];
 const riseThemes=["namorados","maes"];
 const g=glyphs[theme]||["✨",c.emoji||"🎉"];
 const n=theme==="natal"?26:18;
 for(let i=0;i<n;i++){
  const s=document.createElement("span");
  const isConfetti=confettiThemes.includes(theme)&&i%2===0;
  s.className="fx-piece"+(isConfetti?" fx-confetti":"")+(riseThemes.includes(theme)?" fx-rise":"");
  if(isConfetti)s.style.background=confetti[i%confetti.length];
  else s.textContent=g[i%g.length];
  s.style.left=((i*37)%100)+"vw";
  s.style.fontSize=(12+(i%5)*4)+"px";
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
 // Posição padrão igual ao Caderno original: cartinha pequena à esquerda,
 // sobre o subtítulo/borda superior do card da Receita do dia, sem cobrir
 // foto, placas nem frase do perfil. Posição salva antiga sobre o perfil é ignorada.
 const profileEl=document.querySelector(".profile-top");
 const cardEl=document.querySelector(".daily-card");
 const profileBottom=profileEl?profileEl.getBoundingClientRect().bottom:0;
 const defaultY=cardEl?Math.round(cardEl.getBoundingClientRect().top-52):Math.round(innerHeight*0.46);
 let pos=S.settings.letterPos;
 if(!pos||typeof pos.x!=="number"||typeof pos.y!=="number"||pos.y<profileBottom-8)pos={x:4,y:defaultY};
 b.style.left=Math.max(2,Math.min(pos.x,innerWidth-136))+"px";
 b.style.top=Math.max(profileBottom-8,Math.min(pos.y,innerHeight-150))+"px";
 b.setAttribute("aria-label","Abrir cartão de "+c.name);
 b.innerHTML=`<span class="env" style="display:block"><span class="holly" aria-hidden="true">🌿🍒</span><span class="nm" style="display:block">${esc(c.name)}</span><span class="open-hint">✉ Toque para abrir</span></span><span class="days">${c.days===0?"É hoje!":c.days===1?"Falta 1 dia":"Faltam "+c.days+" dias"}</span>`;
 let drag=null;
 b.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,left:b.offsetLeft,top:b.offsetTop,moved:false};b.setPointerCapture(e.pointerId)});
 b.addEventListener("pointermove",e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;
  if(drag.moved){
   b.style.left=Math.max(2,Math.min(innerWidth-136,drag.left+dx))+"px";
   b.style.top=Math.max(4,Math.min(innerHeight-150,drag.top+dy))+"px";
  }
 });
 b.addEventListener("pointerup",()=>{
  if(!drag)return;
  if(drag.moved){S.settings.letterPos={x:b.offsetLeft,y:b.offsetTop};save()}
  else openCelebrationCard(c);
  drag=null;
 });
 slot.appendChild(b);
}
function openCelebrationCard(c){
 const models=A.christmas||[];
 const isNatal=c.id==="natal"||c.theme==="natal";
 const model=models[S.settings.christmasModel%Math.max(1,models.length)];
 openModal(`
  <div class="modal-head"><h2>${c.emoji||"💌"} ${esc(c.name)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <div class="xmas-card letter-open-anim" ${isNatal&&model?`style="background-image:url('${esc(model.src)}')"`:`style="background:linear-gradient(160deg,#fdf3d8,#f3e2ba)"`}>
   <div class="msg">${esc(c.message||"Que esta data traga sabor, carinho e a mesa cheia de quem você ama.")}</div>
  </div>
  <p class="muted" style="text-align:center">${c.days===0?"É hoje! 🎉":c.days===1?"Falta 1 dia":("Faltam "+c.days+" dias")}</p>
  ${isNatal&&models.length?`<h3>Escolher modelo do cartão</h3><div class="opt-grid">${models.map((m,i)=>`<button type="button" class="opt-card ${i===S.settings.christmasModel?"selected":""}" data-action="christmas-model" data-value="${i}"><img src="${esc(m.src)}" alt="">${esc(m.name||("Modelo "+(i+1)))}</button>`).join("")}</div>`:""}
  <div class="btn-row"><button class="btn soft" data-close>Fechar cartão</button></div>`);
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
/* ---------- receita do dia ---------- */
function ensureDaily(){
 const t=todayKey();
 if(S.daily.date!==t){S.daily.date=t;S.daily.dismissed=[];S.daily.history=[];S.daily.id=""}
 if(!S.daily.id||!poolById(S.daily.id)){
  const avail=pool().filter(r=>!S.daily.dismissed.includes(r.id));
  if(avail.length)S.daily.id=avail[seededIndex("dia-"+t,avail.length)].id;
 }
 return poolById(S.daily.id);
}
function dailyReaction(id){
 if(!S.daily.reactions[id]){
  const r=poolById(id);
  const byName=r&&S.daily.reactions[Object.keys(S.daily.reactions).find(k=>norm(k.replace(/-/g," "))===norm(r.name))];
  S.daily.reactions[id]=byName||{loved:false,stars:0};
 }
 return S.daily.reactions[id];
}
function glossaryHTML(text){
 let out=esc(text);
 const terms=Object.keys(C.glossary||{}).sort((a,b)=>b.length-a.length).slice(0,400);
 for(const term of terms){
  const re=new RegExp("(?<![\\wÀ-ÿ])("+term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\wÀ-ÿ])","i");
  if(re.test(out)){out=out.replace(re,`<button type="button" class="gloss-term" data-action="glossary" data-term="${esc(term)}">$1</button>`);break}
 }
 return out;
}
function dailyCardHTML(r,opts={}){
 if(!r)return `<div class="card empty"><span class="big">🍽️</span>Nenhuma receita por aqui ainda.</div>`;
 const react=dailyReaction(r.id);
 const saved=S.recipes.some(x=>norm(x.name)===norm(r.name));
 return `<article class="card daily-card">
  ${realPhotoHTML("daily",r,"daily-emoji-photo",r.emoji||dishEmoji(r.name))}
  <div class="daily-body">
   <span class="cat-tag">${esc(r.cat||"Receita")}</span>
   <h3>${esc(r.name)}</h3>
   ${r.pt&&norm(r.pt)!==norm(r.name)?`<div class="muted"><i>Em português: ${esc(r.pt)}</i></div>`:""}
   <div class="meta-line"><span>◷ Preparo ${esc(String(r.time||"—").replace(/\s*de preparo$/i,""))}</span>${r.cook?`<span>◷ ${esc(r.cook)}</span>`:""}<span>👥 ${esc(r.servings||"")}</span></div>
   <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
    <button type="button" class="btn ${react.loved?"":"soft"} small" data-action="daily-love" data-id="${esc(r.id)}">${react.loved?"❤️ Amei":"🤍 Amei"}</button>
    ${starsHTML(react.stars,"daily-star",r.id)}
   </div>
   <details class="history-details"><summary>▤ História e origem <span class="hist-arrow">›</span></summary><div class="history-box">${esc(r.history||"")}</div></details>
   <div class="daily-actions">
    <button type="button" class="btn soft" data-action="daily-view" data-id="${esc(r.id)}">▤ Ver receita</button>
    <button type="button" class="btn" data-action="daily-save" data-id="${esc(r.id)}">🔖 ${saved?"No seu caderno":"Salvar no caderno"}</button>
   </div>
   <button type="button" class="btn whatsapp-btn" data-action="daily-share" data-id="${esc(r.id)}">✆ Enviar no WhatsApp</button>
   <div class="daily-actions">
    <button type="button" class="btn soft" data-action="daily-basket" data-id="${esc(r.id)}">🧺 Lista</button>
    <button type="button" class="btn soft" data-action="daily-print" data-id="${esc(r.id)}">🖨️ Imprimir receita</button>
   </div>
   <button type="button" class="btn soft memory-btn" data-action="memory-keep" data-kind="daily" data-id="${esc(r.id)}">▣ Guardar em Memória</button>
   ${opts.dismiss?`<button type="button" class="btn soft memory-btn" data-action="daily-dismiss" data-id="${esc(r.id)}">Não salvar</button>`:""}
  </div>
  ${opts.outra?`<button type="button" class="outra-btn" data-action="daily-outra">Outra</button>`:""}
 </article>`;
}

/* ---------- telas ---------- */
function homeHTML(){
 const daily=ensureDaily();
 const lovedCount=Object.values(S.daily.reactions).filter(r=>r.loved).length;
 const celeb=S.settings.celebrationsOn?activeCelebration():null;
 const celebList=celeb?celebRecipes(celeb):[];
 const ci=celebList.length?((S.home.celebIndex%celebList.length)+celebList.length)%celebList.length:0;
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
 const weekday=new Date().toLocaleDateString("pt-BR",{weekday:"long"});
 return `${profileHTML()}
 <div class="daily-head">
  <h2 class="section-title daily-title"><svg class="cal-ic" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h3M7 17h3M14 14h3"/></svg>Receita do dia</h2>
  <span class="weekday">${esc(weekday.charAt(0).toUpperCase()+weekday.slice(1))}</span>
 </div>
 <div class="daily-tools">
  <p class="daily-sub">Sorteada de ${pool().length} receitas do mundo todo para o dia</p>
  <button type="button" class="back-recipe-btn" data-action="daily-back" ${S.daily.history.length?"":"disabled style='opacity:.45'"}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 14 4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 0 14h-3"/></svg>Voltar receita</button>
  <button type="button" class="liked-btn" data-action="open-liked" aria-label="Receitas curtidas"><span class="liked-heart">❤️</span><span class="count">${lovedCount}</span></button>
 </div>
 ${dailyCardHTML(daily,{outra:true,dismiss:true})}
 ${celeb&&celebList.length?`<h2 class="section-title">🎄 Receitas de ${esc(celeb.name)}</h2>
 <p class="section-sub">Deslize o card para ver outra receita da data.</p>
 <div id="celeb-swipe">${dailyCardHTML(celebList[ci])}</div>
 <div class="swipe-row"><button type="button" class="swipe-arrow" data-action="celeb-prev" aria-label="Anterior">‹</button><span class="swipe-pos">${ci+1} de ${celebList.length} · ${esc(celebList[ci].name)}</span><button type="button" class="swipe-arrow" data-action="celeb-next" aria-label="Próxima">›</button></div>`:""}
 <h2 class="section-title"><span class="heart-red">♥</span> Minha favorita</h2>
 <p class="section-sub">Uma receita marcada com o coração aparece aqui.</p>
 ${fav?`<article class="card" style="padding:0;overflow:hidden">
   ${recipePhoto(fav)?`<img src="${esc(recipePhoto(fav))}" alt="" style="width:100%;height:240px;object-fit:cover;display:block">`:`<div class="daily-emoji-photo">${dishEmoji(fav.name)}</div>`}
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
 <button type="button" class="cover-link" data-action="open-cover">Ver a capa do caderno</button>`;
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
 if(q)list=list.filter(r=>norm(r.name+" "+r.category+" "+(r.ingredients||"")).includes(q)||(norm(q)==="pescado"&&categoryMatches("Pescado",r))||(norm(q)==="peixe"&&categoryMatches("Peixe",r)));
 const counts={};
 cats.forEach(c=>{counts[c]=c==="Todas"?S.recipes.length:builtins.includes(c)?S.recipes.filter(r=>r.category===c).length:S.recipes.filter(r=>categoryMatches(c,r)).length});
 return `${pageHead("Receitas",`Índice do caderno · ${S.recipes.length} de 200 páginas`)}
 <div class="searchbar"><span>🔍</span><input id="recipe-search" type="search" placeholder="Buscar por nome ou ingrediente..." value="${esc(S.recipeSearch)}"></div>
 <div class="chips wrap">${cats.map(c=>`<button type="button" class="chip ${S.recipeFilter===c?"active":""}" data-action="recipe-filter" data-cat="${esc(c)}">${esc(c)} <span class="chip-count">${counts[c]}</span></button>`).join("")}
 <button type="button" class="chip ghost" data-action="new-category">＋ Nova categoria</button></div>
 ${!builtins.includes(S.recipeFilter)?`<div class="btn-row" style="margin:0 0 12px"><button type="button" class="btn soft small" data-action="rename-category">✏️ Renomear “${esc(S.recipeFilter)}”</button><button type="button" class="btn soft small" data-action="delete-category">🗑️ Apagar categoria</button></div>`:""}
 ${list.length?`<div class="grid">${list.map(recipeCardHTML).join("")}</div>`:`<div class="card empty"><span class="big">📖</span>Nenhuma receita sua aqui ainda.</div>`}
 <button type="button" class="cover-link" data-action="open-cover">Ver a capa do caderno</button>`;
}
function openRecipe(page){
 const r=S.recipes.find(x=>x.page===page);if(!r)return;
 openModal(`
 <div class="modal-head"><h2>Receita Nº ${String(r.page).padStart(2,"0")}</h2>
 <button type="button" class="icon-circle" data-action="toggle-fav" data-page="${r.page}">${r.favorite?"❤️":"🤍"}</button>
 <button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="paper-card" style="font-family:${fontFamily(r.font||S.settings.font)}">
  <div class="paper-num">Receita Nº ${String(r.page).padStart(2,"0")} · ${esc(r.category)}</div>
  <h2>${esc(r.name)}</h2>
  <div class="paper-meta">
   <div><span>Preparo</span><b>${esc(r.prepTime||"—")}</b></div>
   <div><span>${esc(r.cookLabel||"Cozimento")}</span><b>${esc(r.cookTime||"—")}</b></div>
   <div><span>Rende</span><b>${esc(r.servings||"—")}</b></div>
  </div>
  ${recipePhoto(r)?`<img class="paper-photo" src="${esc(recipePhoto(r))}" alt="${esc(r.name)}">`:`<div class="paper-emoji">${dishEmoji(r.name)}</div>`}
  <div class="paper-cols">
   <div><h4>Ingredientes</h4><ul>${lines(r.ingredients).map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
   ${r.notes?`<h4 style="margin-top:16px">Notas</h4><p>${esc(r.notes)}</p>`:""}</div>
   <div><h4>Modo de preparo</h4><p>${esc(r.preparation||"")}</p></div>
  </div>
 </article>
 <div class="btn-row">
  <button type="button" class="btn" data-action="share-recipe" data-page="${r.page}">Enviar no WhatsApp</button>
  <button type="button" class="btn soft" data-action="print-recipe" data-page="${r.page}">🖨️ Imprimir</button>
  <button type="button" class="btn soft" data-action="edit-recipe" data-page="${r.page}">✏️ Editar</button>
  <button type="button" class="icon-circle" data-action="recipe-basket" data-page="${r.page}" aria-label="Lista de compras">🧺</button>
  <button type="button" class="btn soft" data-action="memory-keep" data-kind="own" data-id="${r.page}">Guardar em Memória</button>
  <button type="button" class="btn soft" data-action="delete-recipe" data-page="${r.page}">🗑️ Apagar</button>
 </div>`);
}

/* ---------- menus ---------- */
function menuPaperHTML(m){
 const theme=MENU_THEMES.find(t=>t[0]===m.bg)||MENU_THEMES[0];
 const darkBg=["#232323","#0f3d2e","#4a1220","#16294d","#2d3748"].includes(theme[2]);
 const letter=m.letterColor||(darkBg?"#f7ecd2":"#33402c");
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
 const letter=m.letterColor||(darkBg?"#f7ecd2":"#33402c");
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
 return `<div class="menus-head"><div>${pageHead("Menus","Menus dos seus eventos, prontos para enviar no WhatsApp")}</div>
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
   <div class="tech-rate">${starsHTML(S.technique.ratings[t.id]||0,"tech-star")}<span class="tech-rate-label">${S.technique.ratings[t.id]?S.technique.ratings[t.id]+" de 5 estrelas":"Ainda sem avaliação"}</span></div>
   </div></article>`:"";
 return `<div class="menus-head"><div>${pageHead("Técnicas",`${all.length} cartas de cortes, confeitaria, cozinheiro, chef, japonesa e francesa — jogue a carta para o lado e ela vai para o fundo do baralho`)}</div>
 <button type="button" class="btn soft visual-btn" data-action="tech-style">◉ Visual</button></div>
 <div class="chips wrap">${cats.map(c=>`<button type="button" class="chip ${S.technique.filter===c?"active":""}" data-action="tech-filter" data-cat="${c}">${c} <span class="chip-count">${c==="Todas"?all.length:all.filter(t=>t.cat===c).length}</span></button>`).join("")}</div>
 ${front?`<div class="tech-pos"><b>Carta ${idx+1} de ${deck.length}</b><span>${esc(front.cat)}</span><span class="tech-pos-right">Você avaliou ${rated} de ${all.length}</span></div>
 <div class="deck">${card(behind)}${card(front)}</div>
 <button type="button" class="btn whatsapp-btn" data-action="share-tech" data-id="${esc(front.id)}">✆ Enviar carta no WhatsApp</button>
 <div class="btn-row" style="justify-content:center">
  <button type="button" class="btn soft small" data-action="tech-prev">‹ Anterior</button>
  <button type="button" class="btn soft small" data-action="tech-back">↩ Voltar carta</button>
  <button type="button" class="btn soft small" data-action="tech-shuffle">🔀 Embaralhar</button>
  <button type="button" class="btn small" data-action="tech-next">Próxima ›</button>
  <button type="button" class="btn soft small" data-action="print-tech" data-id="${esc(front.id)}">🖨️ Imprimir</button>
 </div>`:`<div class="card empty"><span class="big">🃏</span>Nenhuma carta nesta categoria.</div>`}`;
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
 return `${pageHead("Lista","Suas listas de compras, separadas por receita")}
 ${S.shoppingLists.length?`<div class="grid">${S.shoppingLists.map(l=>`<article class="card recipe-card">
   <button type="button" data-action="open-list" data-id="${l.id}" style="border:0;background:transparent;padding:0;width:100%;text-align:left">
    ${l.photo?`<img class="ph" src="${esc(l.photo)}" alt="">`:`<div class="emoji-ph">${l.emoji||"🧺"}</div>`}
    <div class="body"><h3>${esc(l.name)}</h3><div class="meta">${l.items.length} itens · ${l.items.filter(i=>i.mark==="bought").length} comprados${l.total?` · Total: R$ ${esc(l.total)}`:""}</div></div>
   </button>
   <button type="button" class="trash-btn" data-action="delete-list" data-id="${l.id}" aria-label="Apagar lista">🗑️</button>
  </article>`).join("")}</div>`:`<div class="card empty fav-empty"><span class="big basket-big">🧺</span><b class="empty-title">Nenhuma lista ainda.</b><p>Abra uma das suas receitas e toque na cestinha redonda, ao lado da lixeira: ela cria a lista daquela receita aqui, separada das outras.</p><button type="button" class="btn" data-action="tab" data-tab="receitas">Ver minhas receitas</button></div>`}`;
}
function openList(id){
 const l=S.shoppingLists.find(x=>x.id===id);if(!l)return;
 const sheet=SHEETS.find(s=>s[0]===l.sheet)||SHEETS[0];
 const dark=l.sheet==="quadro";
 openModal(`
 <div class="modal-head"><h2>🧺 Lista</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <article class="sheet" style="background:${sheet[2]};${dark?"color:#f3e9d7":""}">
  ${l.photo?`<img class="recipe-circle" src="${esc(l.photo)}" alt="">`:`<div class="recipe-circle-emoji">${l.emoji||"🧺"}</div>`}
  <h3 style="text-align:center;margin:4px 0 14px;font-size:1.4rem">${esc(l.name)}</h3>
  ${l.items.map(i=>`<div class="shop-item ${i.mark==="bought"?"done":""}">
    <span class="prod">${productEmoji(i.buy)}</span>
    <span class="txt"><b>${esc(i.buy)}</b>${i.recipe&&norm(i.recipe)!==norm(i.buy)?`<small>na receita: ${esc(i.recipe)}</small>`:""}</span>
    <button type="button" class="mark-btn ${i.mark==="bought"?"bought":""}" data-action="mark-item" data-list="${l.id}" data-item="${i.id}" data-mark="bought" aria-label="Já comprei">✓</button>
    <button type="button" class="mark-btn ${i.mark==="missed"?"missed":""}" data-action="mark-item" data-list="${l.id}" data-item="${i.id}" data-mark="missed" aria-label="Não comprei">✕</button>
    <button type="button" class="mark-btn" data-action="remove-item" data-list="${l.id}" data-item="${i.id}" aria-label="Remover item" style="width:34px;height:34px;font-size:.8rem">🗑️</button>
   </div>`).join("")||`<p class="empty">Lista vazia.</p>`}
  <div class="total-box"><span>Total gasto: R$</span><input id="list-total" inputmode="decimal" placeholder="0,00" value="${esc(l.total||"")}"></div>
 </article>
 <label style="display:block;margin-top:16px">Adicionar item</label>
 <div style="display:flex;gap:9px"><input id="new-item" placeholder="Ex.: 1 pacote de café" style="margin:0"><button type="button" class="btn" data-action="add-item" data-list="${l.id}">Adicionar</button></div>
 <h3>Folha</h3>
 <div class="opt-grid">${SHEETS.map(s=>`<button type="button" class="opt-card ${l.sheet===s[0]?"selected":""}" data-action="list-sheet" data-list="${l.id}" data-sheet="${s[0]}"><span class="swatch" style="display:block;background:${s[2]}"></span>${s[1]}</button>`).join("")}</div>
 <div class="btn-row">
  <button type="button" class="btn" data-action="share-list" data-id="${l.id}">Enviar lista no WhatsApp</button>
  <button type="button" class="btn soft" data-action="print-list" data-id="${l.id}">🖨️ Imprimir</button>
  <button type="button" class="btn soft" data-action="clear-bought" data-id="${l.id}">Limpar os já comprados</button>
 </div>`);
 const total=$("#list-total");
 if(total)total.addEventListener("change",()=>{l.total=total.value.trim();save();render()});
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
 if(achSearch)ach=ach.filter(a=>norm(a.name+" "+(a.story||"")).includes(norm(achSearch)));
 ach.sort((x,y)=>achSort==="nota"?achievementScore(y)-achievementScore(x):String(y.date||"").localeCompare(String(x.date||"")));
 return `${pageHead("Favoritos","As receitas que você marcou com o coração")}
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
   </article>`).join("")}</div>`:`<div class="card empty"><span class="big">🎄</span>Crie uma pasta para guardar as receitas de uma data especial, tipo “Natal 2026”.</div>`}`:""}`;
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
 const r=poolById(item.id);
 if(!r)return"";
 return `<article class="card recipe-card">
  ${realPhotoHTML("daily",r,"emoji-ph",r.emoji||dishEmoji(r.name))}
  <div class="body"><div class="num">${esc(r.cat||"Receita")}</div><h3>${esc(r.name)}</h3>
  <div class="meta">⏱️ ${esc(r.time||"")} · 👥 ${esc(r.servings||"")}</div></div>
  <button type="button" class="trash-btn" data-action="remove-memory" data-folder="${folderId}" data-key="daily-${esc(r.id)}" aria-label="Apagar memória">🗑️</button>
 </article>`;
}
function openFolder(id){
 const f=S.memoryFolders.find(x=>String(x.id)===String(id));if(!f)return;
 openModal(`
 <div class="modal-head"><h2>${esc(f.emoji||"🎄")} ${esc(f.name)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 ${f.description?`<p class="muted">${esc(f.description)}</p>`:""}
 ${(f.items||[]).length?`<div class="grid">${f.items.map(i=>memoryItemHTML(i,f.id)).join("")}</div>`:`<div class="card empty"><span class="big">🎄</span>Nenhuma memória guardada aqui ainda. Use “Guardar em Memória” numa receita.</div>`}
 <div class="btn-row">
  <button type="button" class="btn soft" data-action="edit-folder" data-id="${f.id}">✏️ Editar pasta</button>
  <button type="button" class="btn soft" data-action="clear-folder" data-id="${f.id}">Apagar todas as memórias desta pasta</button>
  <button type="button" class="btn soft" data-action="delete-folder" data-id="${f.id}">🗑️ Apagar pasta</button>
 </div>
 <p class="muted small">Apagar a memória ou a pasta não apaga a receita do Caderno.</p>`);
}

/* ---------- modal e formulários ---------- */
function openModal(html){
 $("#modal-root").innerHTML=`<div class="modal-back" data-back><div class="modal-sheet" role="dialog" aria-modal="true">${html}</div></div>`;
 const back=$("[data-back]");
 back.addEventListener("click",e=>{if(e.target===back)closeModal()});
 $$("[data-close]",back).forEach(b=>b.addEventListener("click",closeModal));hydratePhotos(back);
}
function closeModal(){$("#modal-root").innerHTML=""}
function confirmBox(title,text,actionLabel,onYes){
 openModal(`<div class="modal-head"><h2>${esc(title)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <p style="line-height:1.6">${esc(text)}</p>
 <div class="btn-row"><button type="button" class="btn danger" id="confirm-yes">${esc(actionLabel)}</button>
 <button type="button" class="btn soft" data-close>Manter</button></div>`);
 $("#confirm-yes").addEventListener("click",()=>{closeModal();onYes()});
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
 <div id="f-photo-preview">${recipePhoto(r)?`<img src="${esc(recipePhoto(r))}" style="width:100%;height:200px;object-fit:cover;border-radius:14px;margin-bottom:10px" alt="">`:""}</div>
 <input id="f-photo" type="file" accept="image/*">
 <label>Ingredientes (um por linha)</label><textarea id="f-ing" style="min-height:150px">${esc(r.ingredients||"")}</textarea>
 <label>Modo de preparo</label><textarea id="f-preparation" style="min-height:150px">${esc(r.preparation||"")}</textarea>
 <label>Notas</label><textarea id="f-notes">${esc(r.notes||"")}</textarea>
 <label>Fonte das letras desta receita</label><div id="f-font">${fontOptions(r.font||"classica")}</div>
 <div class="sticky-save"><button type="button" class="btn" id="f-save">${isNew?"Salvar receita":"Salvar alterações"}</button></div>`);
 let font=r.font||"classica",photo=r.photo||"";
 $$("[data-font-pick]").forEach(b=>b.addEventListener("click",()=>{font=b.dataset.fontPick;$$("[data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b))}));
 $("#f-photo").addEventListener("change",async e=>{
  if(e.target.files[0]){photo=await readPhoto(e.target.files[0]);$("#f-photo-preview").innerHTML=`<img src="${photo}" style="width:100%;height:200px;object-fit:cover;border-radius:14px;margin-bottom:10px" alt="">`}
 });
 $("#f-save").addEventListener("click",()=>{
  const name=$("#f-name").value.trim();
  if(!name){toast("Dê um nome à receita");return}
  const data={page:r.page,name,category:$("#f-cat").value,prepTime:$("#f-prep").value.trim(),cookLabel:$("#f-cooklabel").value,cookTime:$("#f-cook").value.trim(),servings:$("#f-serv").value.trim(),ingredients:$("#f-ing").value.trim(),preparation:$("#f-preparation").value.trim(),notes:$("#f-notes").value.trim(),photo,font,favorite:!!r.favorite};
  const i=S.recipes.findIndex(x=>x.page===r.page);
  if(i>=0)S.recipes[i]=data;else S.recipes.push(data);
  save();closeModal();S.tab="receitas";render();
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
 <label style="display:block;margin-top:12px">Ou foto da galeria</label><input id="m-bgimg" type="file" accept="image/*">
 <div class="range-row"><span style="flex:1">Brilho do fundo</span><input type="range" id="m-bright" min="55" max="120" value="${m.brightness||100}"><b id="m-bright-v">${m.brightness||100}%</b></div>
 <div class="range-row"><span style="flex:1">Visibilidade do fundo</span><input type="range" id="m-vis" min="0" max="100" value="${m.visibility??100}"><b id="m-vis-v">${m.visibility??100}%</b></div>
 <div class="range-row"><span style="flex:1">Cor viva</span><input type="range" id="m-vivid" min="0" max="100" value="${m.vivid??50}"><b id="m-vivid-v">${m.vivid??50}%</b></div>
 <label>Cor das letras</label>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${LETTER_COLORS.map(c=>`<button type="button" data-letter="${c}" style="width:42px;height:42px;border-radius:50%;background:${c};border:3px solid ${m.letterColor===c?"var(--accent)":"var(--line)"}" aria-label="Cor ${c}"></button>`).join("")}</div>
 <div class="range-row"><span style="flex:1">Força da cor das letras</span><input type="range" id="m-letter-strength" min="0" max="100" value="${m.letterStrength??100}"><b>${m.letterStrength??100}%</b></div>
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
 [["m-bright","m-bright-v"],["m-vis","m-vis-v"],["m-vivid","m-vivid-v"]].forEach(([id,v])=>$("#"+id).addEventListener("input",e=>{$("#"+v).textContent=e.target.value+"%";preview()}));
 $("#m-add-section").addEventListener("click",()=>{syncSections();sections.push({title:"Nova seção",items:""});drawSections();preview()});
 $$("[data-theme]").forEach(b=>b.addEventListener("click",()=>{bg=b.dataset.theme;bgImg="";$$("[data-theme]").forEach(x=>x.classList.toggle("selected",x===b));preview()}));
 $$("[data-letter]").forEach(b=>b.addEventListener("click",()=>{letter=b.dataset.letter;preview()}));
 $$("#m-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{font=b.dataset.fontPick;$$("#m-font [data-font-pick]").forEach(x=>x.classList.toggle("selected",x===b));preview()}));
 $("#m-bgimg").addEventListener("change",async e=>{if(e.target.files[0]){bgImg=await readPhoto(e.target.files[0],1100);preview()}});
 $("#m-reset").addEventListener("click",()=>{bg="eucalipto";bgImg="";letter="#33402c";$("#m-bright").value=100;$("#m-vis").value=100;$("#m-vivid").value=50;preview()});
 $("#m-save").addEventListener("click",()=>{
  const data=current();
  const i=S.menus.findIndex(x=>String(x.id)===String(m.id));
  if(i>=0)S.menus[i]=data;else S.menus.unshift(data);
  save();closeModal();S.tab="menus";render();toast("Menu salvo 🍽️");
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
  <label class="btn soft editor-photo-btn">📷 Trocar foto do celular<input id="p-photo" type="file" accept="image/*" hidden></label>
  <div class="btn-row" style="justify-content:center;margin:0 0 8px"><button type="button" class="btn soft small" id="p-photo-remove">Remover foto</button></div>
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
  body=`<h3 class="editor-h">Borda do perfil</h3><p class="editor-desc">Toque numa borda: entra na hora e fica salva.</p>`+groups.map(g=>`<h4 class="editor-group">${esc(g).toUpperCase()}</h4><div class="opt-grid">${(A.borders||[]).filter(b=>b.group===g).map(b=>`<button type="button" class="opt-card ${p.frame===b.id?"selected":""}" data-frame="${esc(b.id)}"><img class="ring-img" src="${esc(b.src)}" alt="">${esc(b.name)}${g==="Bordas dos cargos"&&norm(b.name)===norm(p.role)?`<div style="color:#b98a2e;font-weight:900">Do seu cargo</div>`:""}</button>`).join("")}</div>`).join("");
 }else if(profileTab==="placa"){
  const groups=[...new Set((A.plates||[]).map(x=>x.group))];
  body=`<h3 class="editor-h">Placa do nome</h3><p class="editor-desc">Seu nome escrito na placa, do lado da foto. Toque numa: entra na hora e fica salva.</p>`+groups.map(g=>`<h4 class="editor-group">${esc(g).toUpperCase()}</h4><div class="opt-grid" style="grid-template-columns:1fr 1fr">${(A.plates||[]).filter(x=>x.group===g).map(x=>`<button type="button" class="opt-card plate-card ${p.namePlate===x.id?"selected":""}" data-plate="${esc(x.id)}"><span class="plate-preview"><img class="plate-img" src="${esc(x.src)}" alt=""><b>${esc(p.name||"Victor")}</b></span>${esc(x.name)}</button>`).join("")}</div>`).join("");
 }else if(profileTab==="topo"){
  body=`<h3 class="editor-h">Desenho do topo</h3><p class="editor-desc">Uma cozinha ilustrada ou uma foto sua atrás do perfil, sem bordas. Toque numa opção: entra na hora e fica salva.</p>
  <div class="opt-grid" style="grid-template-columns:1fr 1fr">
   ${(A.tops||[]).map(t=>`<button type="button" class="opt-card top-card ${p.banner===t.id?"selected":""}" data-top="${esc(t.id)}"><img src="${esc(t.src)}" alt=""><span class="top-card-name">${esc(t.name)}</span></button>`).join("")}
   <button type="button" class="opt-card ${p.banner==="sem-desenho"?"selected":""}" data-top="sem-desenho"><span class="swatch" style="display:grid;place-items:center;background:var(--card)">🚫</span>Sem desenho</button>
  </div>
  <label style="display:block;margin-top:14px">Minha foto no topo</label><input id="p-banner-photo" type="file" accept="image/*">`;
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
 if($("#p-fade-reset"))$("#p-fade-reset").addEventListener("click",()=>{profileDraft.bannerFade=50;openProfileEditor("degrade")});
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
 </div>`);
}
function openFontMenu(){
 openModal(`<div class="modal-head"><h2>Fonte das letras</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <p class="muted">Vale para o aplicativo todo. Cada receita, menu e carta também pode ter a sua fonte.</p>
 <div id="app-font">${fontOptions(S.settings.font)}</div>`);
 $$("#app-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{S.settings.font=b.dataset.fontPick;save();applySettings();openFontMenu();render()}));
}
function openColorMenu(){
 openModal(`<div class="modal-head"><h2>Cor do aplicativo</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="opt-grid">${APP_COLORS.map(([hex,name])=>`<button type="button" class="opt-card ${S.settings.color===hex?"selected":""}" data-color="${hex}"><span class="swatch" style="display:block;background:${hex}"></span>${name}</button>`).join("")}</div>`);
 $$("[data-color]").forEach(b=>b.addEventListener("click",()=>{S.settings.color=b.dataset.color;save();applySettings();openColorMenu();render()}));
}
function openWallpaperMenu(){
 openModal(`<div class="modal-head"><h2>Papel de fundo</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="opt-grid">${WALLPAPERS.map(([id,name,css])=>`<button type="button" class="opt-card ${S.settings.wallpaper===id?"selected":""}" data-wall="${id}"><span class="swatch" style="display:block;background:${css||"var(--bg)"}"></span>${name}</button>`).join("")}</div>
 <label style="display:block;margin-top:14px">Minha foto de fundo</label><input id="wall-img" type="file" accept="image/*">
 <div class="range-row"><span style="flex:1">Brilho</span><input type="range" id="wall-bright" min="40" max="130" value="${S.settings.wallBrightness}"><b>${S.settings.wallBrightness}%</b></div>
 <div class="range-row"><span style="flex:1">Visibilidade</span><input type="range" id="wall-vis" min="0" max="100" value="${S.settings.wallVisibility}"><b>${S.settings.wallVisibility}%</b></div>
 <button type="button" class="btn soft small" id="wall-reset">Voltar ao padrão</button>`);
 $$("[data-wall]").forEach(b=>b.addEventListener("click",()=>{S.settings.wallpaper=b.dataset.wall;save();applySettings();openWallpaperMenu()}));
 $("#wall-img").addEventListener("change",async e=>{if(e.target.files[0]){S.settings.wallpaperImg=await readPhoto(e.target.files[0],1200);S.settings.wallpaper="minha-foto";save();applySettings();openWallpaperMenu()}});
 $("#wall-bright").addEventListener("input",e=>{S.settings.wallBrightness=+e.target.value;save();applySettings()});
 $("#wall-vis").addEventListener("input",e=>{S.settings.wallVisibility=+e.target.value;save();applySettings()});
 $("#wall-reset").addEventListener("click",()=>{S.settings.wallpaper="padrao";S.settings.wallBrightness=100;S.settings.wallVisibility=100;save();applySettings();openWallpaperMenu()});
}
function openCelebrationsMenu(){
 const list=[...(C.celebrations||[])].sort((a,b)=>a.month-b.month||a.day-b.day);
 openModal(`<div class="modal-head"><h2>🎉 Comemorações</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 <div class="toggle-row"><span>Tema automático das datas</span><button type="button" class="toggle ${S.settings.celebrationsOn?"on":""}" data-action="toggle-celebrations" aria-label="Ligar ou desligar comemorações"></button></div>
 <p class="muted">Toque numa data para ver o tema e as receitas dela. Depois volte para o automático.</p>
 <div class="menu-list">
  <button type="button" data-action="celeb-auto"><span class="ic">📅</span>Automático (data de hoje)</button>
  ${list.map(c=>`<button type="button" data-action="celeb-preview" data-id="${esc(c.id)}"><span class="ic">${c.emoji||"🎉"}</span>${esc(c.name)}<span class="muted" style="margin-left:auto">${String(c.day).padStart(2,"0")}/${String(c.month).padStart(2,"0")}</span></button>`).join("")}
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
  <label class="btn soft" style="display:inline-block">Restaurar cópia<input id="restore-file" type="file" accept="application/json" hidden></label>
 </div>
 <p class="muted small">Os dados do aplicativo ficam salvos neste celular. Baixe uma cópia de vez em quando para guardar suas receitas em segurança.</p>`);
 $("#restore-file").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
   const data=JSON.parse(await f.text());
   confirmBox("Restaurar cópia?","Isso troca os dados atuais do aplicativo pelos da cópia escolhida.","Restaurar",()=>{
    S=Object.assign(defaultState(),data);save();applySettings();render();toast("Cópia restaurada 📖");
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
 <label>Foto do momento</label><div id="a-photo-preview">${a.photo?`<img src="${esc(a.photo)}" style="width:150px;height:150px;object-fit:cover;border-radius:50%;margin-bottom:10px" alt="">`:""}</div>
 <input id="a-photo" type="file" accept="image/*">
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
 $("#a-photo").addEventListener("change",async e=>{if(e.target.files[0]){photo=await readPhoto(e.target.files[0],800);$("#a-photo-preview").innerHTML=`<img src="${photo}" style="width:150px;height:150px;object-fit:cover;border-radius:50%;margin-bottom:10px" alt="">`}});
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
  save();closeModal();favTab="conquistas";S.tab="favoritos";render();toast("Conquista registrada 🏆");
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
 <label>Foto de capa</label><input id="fo-cover" type="file" accept="image/*">
 <label>Ou capa de uma receita sua</label><select id="fo-cover-recipe"><option value="">Sem capa de receita</option>${S.recipes.map(r=>`<option value="${r.page}">Nº ${String(r.page).padStart(2,"0")} · ${esc(r.name)}</option>`).join("")}</select>
 <div class="sticky-save"><button type="button" class="btn" id="fo-save">Salvar pasta</button></div>`);
 let emoji=f.emoji,color=f.color,cover=f.cover||"";
 $$("[data-fo-emoji]").forEach(b=>b.addEventListener("click",()=>{emoji=b.dataset.foEmoji;$$("[data-fo-emoji]").forEach(x=>x.style.borderColor=x===b?"var(--accent)":"var(--line)")}));
 $$("[data-fo-color]").forEach(b=>b.addEventListener("click",()=>{color=b.dataset.foColor;$$("[data-fo-color]").forEach(x=>x.style.borderColor=x===b?"var(--gold)":"var(--line)")}));
 $("#fo-cover").addEventListener("change",async e=>{if(e.target.files[0])cover=await readPhoto(e.target.files[0],900)});
 $("#fo-save").addEventListener("click",()=>{
  const name=$("#fo-name").value.trim();
  if(!name){toast("Dê um nome à pasta");return}
  const coverPage=$("#fo-cover-recipe").value;
  if(coverPage){const r=S.recipes.find(x=>x.page===+coverPage);if(r&&recipePhoto(r))cover=recipePhoto(r)}
  const data={...f,name,emoji,color,date:$("#fo-date").value,description:$("#fo-desc").value.trim(),cover};
  const i=S.memoryFolders.findIndex(x=>String(x.id)===String(f.id));
  if(i>=0)S.memoryFolders[i]=data;else S.memoryFolders.unshift(data);
  if(keepItem)addMemoryItem(data.id,keepItem);
  save();closeModal();favTab="memorias";S.tab="favoritos";render();toast("Pasta salva 🎄");
 });
}
function addMemoryItem(folderId,item){
 const f=S.memoryFolders.find(x=>String(x.id)===String(folderId));if(!f)return false;
 f.items=f.items||[];
 const key=item.kind==="own"?"own-"+item.page:"daily-"+item.id;
 if(f.items.some(i=>(i.kind==="own"?"own-"+i.page:"daily-"+i.id)===key))return false;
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
function openLiked(){
 const liked=Object.entries(S.daily.reactions).filter(([,v])=>v.loved)
  .map(([id])=>poolById(id)).filter(Boolean);
 openModal(`<div class="modal-head"><h2>❤️ Receitas curtidas</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
 ${liked.length?liked.map(r=>`<div style="margin-bottom:18px">${dailyCardHTML(r)}</div>`).join(""):`<div class="card empty"><span class="big">🤍</span>Toque em “Amei” numa Receita do dia e ela fica guardada aqui.</div>`}`);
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
async function shareCardImage({title,subtitle,photo,emoji,lines:bodyLines,footer}){
 const W=900,H=1250;
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;
 const ctx=cv.getContext("2d");
 ctx.fillStyle="#fffaf0";ctx.fillRect(0,0,W,H);
 ctx.strokeStyle="#c8a24a";ctx.lineWidth=4;ctx.strokeRect(28,28,W-56,H-56);
 ctx.fillStyle="#2b2118";ctx.textAlign="center";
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
 ctx.fillStyle="#2b2118";ctx.font="34px Georgia,serif";
 for(const line of bodyLines||[]){
  if(y>H-130)break;
  y=wrapText(ctx,line,W/2,y,W-170,45,3)+8;
 }
 ctx.font="italic 30px Georgia,serif";ctx.fillStyle="#7a6a58";
 ctx.fillText(footer||"Caderno de Receitas · Luan Victor Silva Lima",W/2,H-62);
 const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.9));
 const file=new File([blob],"caderno-de-receitas.jpg",{type:"image/jpeg"});
 if(navigator.canShare&&navigator.canShare({files:[file]})){
  await navigator.share({files:[file],title});
 }else{
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="caderno-de-receitas.jpg";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Imagem baixada — é só enviar no WhatsApp 📷");
 }
}


/* ---------- imprimir: só o card/papel do item ---------- */
function printCard(html){
 const area=$("#print-area");if(!area)return;
 area.innerHTML=html+`<div class="print-footer">Caderno de Receitas · Luan Victor Silva Lima</div>`;
 const cleanup=()=>{area.innerHTML="";window.removeEventListener("afterprint",cleanup)};
 window.addEventListener("afterprint",cleanup);
 setTimeout(()=>window.print(),80);
}
function dailyPrintHTML(r){
 const react=dailyReaction(r.id);
 return `<article class="paper-card">
  <div class="paper-num">${esc(r.cat||"Receita")}${r.origin?" · "+esc(r.origin):""}</div>
  <h2>${esc(r.name)}</h2>
  ${r.pt&&norm(r.pt)!==norm(r.name)?`<div style="text-align:center;font-style:italic;color:var(--muted)">Em português: ${esc(r.pt)}</div>`:""}
  <div class="paper-meta">
   <div><span>Preparo</span><b>${esc(r.time||"—")}</b></div>
   <div><span>Cozimento</span><b>${esc(r.cook||"—")}</b></div>
   <div><span>Rende</span><b>${esc(r.servings||"—")}</b></div>
  </div>
  ${knownPhoto("daily",r.id)?`<img class="paper-photo" src="${esc(knownPhoto("daily",r.id))}" alt="${esc(r.name)}">`:`<div class="paper-emoji">${r.emoji||dishEmoji(r.name)}</div>`}
  ${react.loved||react.stars?`<div style="text-align:center;margin-bottom:10px">${react.loved?"❤️ Amei":""}${react.stars?" "+"⭐".repeat(react.stars):""}</div>`:""}
  <div class="paper-cols">
   <div><h4>Ingredientes</h4><ul>${(r.ingredients||[]).map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>
   <div><h4>Modo de preparo</h4><p>${(r.steps||[]).map((s,i)=>(i+1)+". "+esc(s)).join("\n")}</p></div>
  </div>
  ${r.history?`<h4 style="letter-spacing:.1em;text-transform:uppercase;font-size:.85rem;color:var(--accent-dark)">História e origem</h4><p style="line-height:1.65">${esc(r.history)}</p>`:""}
 </article>`;
}
function recipePrintHTML(r){
 return `<article class="paper-card" style="font-family:${fontFamily(r.font||S.settings.font)}">
  <div class="paper-num">Receita Nº ${String(r.page).padStart(2,"0")} · ${esc(r.category)}</div>
  <h2>${esc(r.name)}</h2>
  <div class="paper-meta">
   <div><span>Preparo</span><b>${esc(r.prepTime||"—")}</b></div>
   <div><span>${esc(r.cookLabel||"Cozimento")}</span><b>${esc(r.cookTime||"—")}</b></div>
   <div><span>Rende</span><b>${esc(r.servings||"—")}</b></div>
  </div>
  ${recipePhoto(r)?`<img class="paper-photo" src="${esc(recipePhoto(r))}" alt="${esc(r.name)}">`:`<div class="paper-emoji">${dishEmoji(r.name)}</div>`}
  <div class="paper-cols">
   <div><h4>Ingredientes</h4><ul>${lines(r.ingredients).map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
   ${r.notes?`<h4 style="margin-top:16px">Notas</h4><p>${esc(r.notes)}</p>`:""}</div>
   <div><h4>Modo de preparo</h4><p>${esc(r.preparation||"")}</p></div>
  </div>
 </article>`;
}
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
 app.dataset.tab=S.tab;
 app.classList.remove("screen-enter");void app.offsetWidth;app.classList.add("screen-enter");
 [...app.children].forEach((el,i)=>{el.style.setProperty("--rise-delay",Math.min(i,14)*55+"ms");el.classList.add("rise-in")});
 const search=$("#recipe-search");
 if(search)search.addEventListener("input",e=>{
  S.recipeSearch=e.target.value;
  const pos=e.target.selectionStart;render();
  const again=$("#recipe-search");again.focus();again.setSelectionRange(pos,pos);
 });
 const achSearchEl=$("#ach-search");
 if(achSearchEl)achSearchEl.addEventListener("input",e=>{
  achSearch=e.target.value;const pos=e.target.selectionStart;render();
  const again=$("#ach-search");again.focus();again.setSelectionRange(pos,pos);
 });
 bindTechDrag();bindCelebSwipe();hydratePhotos(app);
}
function bindTechDrag(){
 const card=$("#tech-front");if(!card)return;
 let start=null;
 card.addEventListener("pointerdown",e=>{start={x:e.clientX,y:e.clientY}});
 card.addEventListener("pointermove",e=>{
  if(!start)return;
  const dx=e.clientX-start.x;
  card.style.transform=`translateX(${dx}px) rotate(${dx/28}deg)`;
 });
 card.addEventListener("pointerup",e=>{
  if(!start)return;
  const dx=e.clientX-start.x;start=null;
  card.style.transform="";
  if(Math.abs(dx)>80){card.dataset.throwDir=dx<0?"left":"right";techNext()}
 });
 card.addEventListener("pointercancel",()=>{start=null;card.style.transform=""});
}
function bindCelebSwipe(){
 const el=$("#celeb-swipe");if(!el)return;
 let x=null;
 el.addEventListener("pointerdown",e=>{x=e.clientX});
 el.addEventListener("pointerup",e=>{
  if(x===null)return;
  const dx=e.clientX-x;x=null;
  if(dx<-55){S.home.celebIndex++;save();render()}
  else if(dx>55){S.home.celebIndex--;save();render()}
 });
}
let techHistory=[];
function techDeck(){
 let deck=techOrder();
 if(S.technique.filter!=="Todas")deck=deck.filter(t=>t.cat===S.technique.filter);
 return deck;
}
function techNext(){
 const deck=techDeck();if(!deck.length)return;
 const advance=()=>{techHistory.push(S.technique.index);S.technique.index=(S.technique.index+1)%deck.length;save();render()};
 const card=$("#tech-front");
 if(card&&!card.style.transform&&!matchMedia("(prefers-reduced-motion: reduce)").matches){card.classList.add(card.dataset.throwDir==="left"?"tech-throw-left":"tech-throw");setTimeout(advance,230)}
 else advance();
}
function openTechStyle(){
  const st=S.technique.style;
  openModal(`<div class="modal-head"><h2>Carta de técnica</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <h3>Fundo da carta</h3><div class="opt-grid">${TECH_BGS.map(([id,name,css])=>`<button type="button" class="opt-card ${st.background===id?"selected":""}" data-tech-bg="${id}"><span class="swatch" style="display:block;background:${css}"></span>${name}</button>`).join("")}</div>
  <label style="display:block;margin-top:12px">Foto da galeria no fundo</label><input id="tech-bgimg" type="file" accept="image/*">
  <h3>Borda da carta</h3><div class="opt-grid">${TECH_BORDERS.map(([id,name,color])=>`<button type="button" class="opt-card ${st.border===id?"selected":""}" data-tech-border="${id}"><span class="swatch" style="display:block;background:#fffdf7;border:5px solid ${color}"></span>${name}</button>`).join("")}</div>
  <h3>Fonte das letras</h3><div id="tech-font">${fontOptions(st.font||"classica")}</div>`);
  $$("[data-tech-bg]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.background=b.dataset.techBg;S.technique.style.bgImg="";save();render();openTechStyle()}));
  $$("[data-tech-border]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.border=b.dataset.techBorder;save();render();openTechStyle()}));
  $$("#tech-font [data-font-pick]").forEach(b=>b.addEventListener("click",()=>{S.technique.style.font=b.dataset.fontPick;save();render();openTechStyle()}));
  $("#tech-bgimg").addEventListener("change",async e=>{if(e.target.files[0]){S.technique.style.bgImg=await readPhoto(e.target.files[0],1000);save();render();openTechStyle()}});
 }
/* ---------- ações ---------- */
document.addEventListener("click",async e=>{
 const el=e.target.closest("[data-action]");
 if(!el)return;
 const action=el.dataset.action;
 const page=+el.dataset.page;
 if(action==="tab"){S.tab=el.dataset.tab;save();render();scrollTo({top:0})}
 else if(action==="open-menu")openAppMenu();
 else if(action==="edit-profile"){profileDraft=null;openProfileEditor("foto")}
 else if(action==="open-menu-view")openMenuView(el.dataset.id);
 else if(action==="daily-view"){const r=poolById(el.dataset.id);if(r)openModal(`<div class="modal-head"><h2>${esc(r.name)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  ${r.pt&&norm(r.pt)!==norm(r.name)?`<p class="muted"><i>Em português: ${esc(r.pt)}</i></p>`:""}
  <h3>Ingredientes</h3><ul style="line-height:1.7">${(r.ingredients||[]).map(i=>`<li>${glossaryHTML(i)}</li>`).join("")}</ul>
  <h3>Modo de preparo</h3><ol style="line-height:1.7">${(r.steps||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
  ${r.history?`<h3>História e origem</h3><div class="history-box">${esc(r.history)}</div>`:""}`)}
 else if(action==="menu-font")openFontMenu();
 else if(action==="menu-color")openColorMenu();
 else if(action==="menu-wallpaper")openWallpaperMenu();
 else if(action==="menu-theme"){S.settings.theme=S.settings.theme==="escuro"?"claro":"escuro";save();closeModal();render()}
 else if(action==="menu-celebrations")openCelebrationsMenu();
 else if(action==="menu-document")openDocument();
 else if(action==="toggle-celebrations"){S.settings.celebrationsOn=!S.settings.celebrationsOn;save();openCelebrationsMenu();render()}
 else if(action==="celeb-auto"){S.home.previewCeleb="";S.home.celebIndex=0;save();closeModal();S.tab="inicio";render()}
 else if(action==="celeb-preview"){S.home.previewCeleb=el.dataset.id;S.home.celebIndex=0;S.settings.celebrationsOn=true;save();closeModal();S.tab="inicio";render();scrollTo({top:0})}
 else if(action==="christmas-model"){S.settings.christmasModel=+el.dataset.value;save();openCelebrationCard(activeCelebration())}
 else if(action==="backup-download"){
  const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="copia-caderno-de-receitas-luan-victor.json";a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("Cópia baixada 📜");
 }
 else if(action==="open-cover")openCover();
 else if(action==="glossary"){
  const g=(C.glossary||{})[el.dataset.term];
  if(g)openModal(`<div class="modal-head"><h2>${esc(el.dataset.term)}</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
   <p style="line-height:1.65"><b>O que é:</b> ${esc(g.what)}</p>
   <p style="line-height:1.65"><b>De onde veio:</b> ${esc(g.from)}</p>
   <p style="line-height:1.65"><b>No Brasil, troque por:</b> ${esc(g.sub)}</p>`);
 }
 /* receita do dia */
 else if(action==="daily-outra"){
  const cur=ensureDaily();
  const avail=pool().filter(r=>r.id!==cur.id&&!S.daily.dismissed.includes(r.id));
  if(avail.length){
   const swap=()=>{S.daily.history.push(cur.id);S.daily.id=avail[Math.floor(Math.random()*avail.length)].id;save();render()};
   const card=el.closest(".daily-card");
   if(card&&!matchMedia("(prefers-reduced-motion: reduce)").matches){card.classList.add("card-flip-out");setTimeout(swap,190)}
   else swap();
  }
 }
 else if(action==="daily-back"){
  const prev=S.daily.history.pop();
  if(prev){S.daily.id=prev;save();render()}
 }
 else if(action==="daily-dismiss"){
  const cur=ensureDaily();
  S.daily.dismissed.push(cur.id);S.daily.history.push(cur.id);S.daily.id="";
  ensureDaily();save();render();
  toast("Tudo bem, essa fica para outro dia");
 }
 else if(action==="daily-love"){
  const r=dailyReaction(el.dataset.id);r.loved=!r.loved;save();render();
  if($("#modal-root").innerHTML)openLiked();
 }
 else if(action==="daily-star"){
  const id=el.dataset.id||ensureDaily().id;dailyReaction(id).stars=+el.dataset.value;save();render();
 }
 else if(action==="open-liked")openLiked();
 else if(action==="daily-save"){
  const r=poolById(el.dataset.id);if(!r)return;
  if(S.recipes.some(x=>norm(x.name)===norm(r.name))){toast("Essa já está no seu caderno 📖");return}
  const p=nextPage();
  S.recipes.push({page:p,name:r.name,category:r.cat||"Outros",prepTime:r.time||"",cookLabel:"Tempo de cozimento",cookTime:r.cook||"",servings:r.servings||"",ingredients:(r.ingredients||[]).join("\n"),preparation:(r.steps||[]).join("\n"),notes:r.history||"",photo:"",font:"classica",favorite:false});
  save();render();toast(`Salva como Receita Nº ${String(p).padStart(2,"0")} 📖`);
 }
 else if(action==="daily-basket"){
  const r=poolById(el.dataset.id);if(!r)return;
  createListFrom(r.name,r.ingredients,"",r.emoji);
  closeModal();S.tab="lista";save();render();toast("Lista criada na Lista 🧺");
 }
 else if(action==="daily-share"){
  const r=poolById(el.dataset.id);if(!r)return;
  const react=dailyReaction(r.id);
  await shareCardImage({title:r.name,subtitle:(r.pt&&norm(r.pt)!==norm(r.name)?"Em português: "+r.pt+" · ":"")+(r.origin||""),photo:await ensurePhoto("daily",r),emoji:r.emoji||dishEmoji(r.name),
   lines:[`⏱️ ${r.time||""} · 👥 ${r.servings||""}`,react.loved?"❤️ Amei":"",react.stars?"⭐".repeat(react.stars):"",r.history||""]});
 }
 else if(action==="daily-print"){
  const r=poolById(el.dataset.id);if(r){await ensurePhoto("daily",r);printCard(dailyPrintHTML(r))}
 }
 else if(action==="celeb-next"){S.home.celebIndex++;save();render()}
 else if(action==="celeb-prev"){S.home.celebIndex--;save();render()}
 else if(action==="fav-outra"){
  const favs=S.recipes.filter(r=>r.favorite);
  if(favs.length>1){let n;do{n=favs[Math.floor(Math.random()*favs.length)]}while(n.page===S.home.favPage);S.home.favPage=n.page;save();render()}
 }
 else if(action==="tech-outra"){
  const techs=C.techniques||[];
  if(techs.length){S.home.techId=techs[Math.floor(Math.random()*techs.length)].id;save();render()}
 }
 else if(action==="goto-tech"){
  S.technique.filter="Todas";
  const deck=techOrder();const i=deck.findIndex(t=>t.id===el.dataset.id);
  if(i>=0)S.technique.index=i;
  S.tab="tecnicas";save();render();scrollTo({top:0});
 }
 else if(action==="tip-outra"){S.home.tipIndex++;save();render()}
 /* receitas */
 else if(action==="recipe-filter"){S.recipeFilter=el.dataset.cat;save();render()}
 else if(action==="open-recipe")openRecipe(page);
 else if(action==="edit-recipe"){const r=S.recipes.find(x=>x.page===page);if(r)recipeForm(r)}
 else if(action==="toggle-fav"){
  const r=S.recipes.find(x=>x.page===page);
  if(r){r.favorite=!r.favorite;save();render();if($("#modal-root").innerHTML)openRecipe(page)}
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
  await shareCardImage({title:r.name,subtitle:`Receita Nº ${String(r.page).padStart(2,"0")} · ${r.category}`,photo:recipePhoto(r),emoji:dishEmoji(r.name),
   lines:[`⏱️ Preparo: ${r.prepTime||"—"} · 👥 ${r.servings||"—"}`,lines(r.ingredients).slice(0,7).join(" · "),(r.preparation||"").slice(0,220)]});
 }
 else if(action==="print-recipe"){
  const r=S.recipes.find(x=>x.page===page);if(r)printCard(recipePrintHTML(r));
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
 else if(action==="rename-category"){
  const old=S.recipeFilter;
  openModal(`<div class="modal-head"><h2>Renomear categoria</h2><button class="close-x" data-close aria-label="Fechar">✕</button></div>
  <label>Novo nome</label><input id="cat-name" value="${esc(old)}">
  <div class="btn-row"><button type="button" class="btn" id="cat-rename">Salvar nome</button></div>`);
  $("#cat-rename").addEventListener("click",()=>{
   const name=$("#cat-name").value.trim();if(!name)return;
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
   S.recipeFilter="Todas";save();render();toast("Categoria apagada");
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
  await shareCardImage({title:m.title||"Menu",subtitle:m.subtitle||"",emoji:"🍽️",
   lines:(m.sections||[]).flatMap(s=>[String(s.title||"").toUpperCase(),...lines(s.items)]).concat(m.closing?[m.closing]:[])});
 }
 else if(action==="print-menu"){
  const m=S.menus.find(x=>String(x.id)===String(el.dataset.id));if(m)printCard(menuPaperHTML(m));
 }
 /* técnicas */
 else if(action==="tech-filter"){S.technique.filter=el.dataset.cat;S.technique.index=0;techHistory=[];save();render()}
 else if(action==="tech-next")techNext();
 else if(action==="tech-prev"){
  const deck=techDeck();if(deck.length){techHistory.push(S.technique.index);S.technique.index=(S.technique.index-1+deck.length)%deck.length;save();render()}
 }
 else if(action==="tech-back"){
  const prev=techHistory.pop();
  if(prev!==undefined){S.technique.index=prev;save();render()}
 }
 else if(action==="tech-shuffle"){
  const order=techOrder().map(t=>t.id);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  S.technique.order=order;S.technique.index=0;techHistory=[];save();render();toast("Baralho embaralhado 🔀");
 }
 else if(action==="tech-star"){
  const deck=techDeck();const front=deck[((S.technique.index%deck.length)+deck.length)%deck.length];
  if(front){S.technique.ratings[front.id]=+el.dataset.value;save();render()}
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
  if(item){item.mark=item.mark===el.dataset.mark?"":el.dataset.mark;save();openList(l.id);renderNav()}
 }
 else if(action==="remove-item"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  if(l){l.items=l.items.filter(i=>String(i.id)!==String(el.dataset.item));save();openList(l.id);renderNav()}
 }
 else if(action==="add-item"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  const txt=$("#new-item").value.trim();
  if(l&&txt){l.items.push({id:uid(),buy:txt,recipe:"",mark:"",manual:true});save();openList(l.id);renderNav()}
 }
 else if(action==="clear-bought"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.id));
  if(l){l.items=l.items.filter(i=>i.mark!=="bought");save();openList(l.id);renderNav();toast("Comprados limpos ✓")}
 }
 else if(action==="list-sheet"){
  const l=S.shoppingLists.find(x=>String(x.id)===String(el.dataset.list));
  if(l){l.sheet=el.dataset.sheet;save();openList(l.id)}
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
 else if(action==="fav-tab"){favTab=el.dataset.tab;render()}
 else if(action==="ach-filter"){achFilter=el.dataset.v;render()}
 else if(action==="ach-sort"){achSort=el.dataset.v;render()}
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
   save();render()}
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
   f.items=(f.items||[]).filter(i=>(i.kind==="own"?"own-"+i.page:"daily-"+i.id)!==el.dataset.key);
   save();openFolder(f.id);
  });
 }
 else if(action==="memory-keep"){
  const item=el.dataset.kind==="own"?{kind:"own",page:+el.dataset.id}:{kind:"daily",id:el.dataset.id};
  openKeepMemory(item);
 }
});
$("#nova-btn").addEventListener("click",()=>recipeForm(null));
window.addEventListener("resize",renderLetter);
if("serviceWorker" in navigator){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
}
ensureDaily();
save();
render();

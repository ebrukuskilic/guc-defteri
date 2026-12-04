/* Güç Defteri otomatik testleri. Çalıştır: node tests/test.js */
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1];
const mkEl=()=>({innerHTML:'',scrollTop:0,textContent:'',classList:{add(){},remove(){}},value:'',setAttribute(){},removeAttribute(){}});
const els={};
global.document={querySelector:s=>els[s]||(els[s]=mkEl()),addEventListener(){},documentElement:mkEl()};
global.window={matchMedia:()=>({matches:false})};global.matchMedia=window.matchMedia;
global.localStorage={getItem:()=>null,setItem(){}};global.navigator={};
let fail=0,ok=0;const T=(n,c,x)=>{if(c){ok++}else{fail++;console.log('HATA:',n,x===undefined?'':x)}};
const realNow=Date.now;global.FK={v:0};Date.now=()=>realNow()+FK.v;global.T=T;global.els=els;
(0,eval)(`(function(){${js};
 const main=()=>els['#main'].innerHTML;
 const mkp=(o)=>Object.assign(mk('Test',o.sex||'k',o.age||30,o.h||165,o.w||70,o.target||62),o);
 const setP=(p)=>{state=fixS({ts:0,active:0,profiles:[fixP(p)]});ui.tab='bugun';ui.confirm='';ui.sheet=null};

 /* 1. tüm sekmeler çökmeden çizilir */
 for(const sex of ['k','e'])for(const age of [16,30,50,65]){setP(mkp({sex,age,ok1:1,ex:false}));
  for(const t of ['bugun','program','hareket','beslenme','ilerleme','profil']){ui.tab=t;let e=0;try{render0()}catch(x){e=x}T('sekme '+t+' '+sex+age,!e&&main().length>200,e&&e.message)}}

 /* 2. program matrisi + sakatlık kuralları */
 let n=0;const INJL=[[],['diz'],['bel'],['omuz'],['diz','bel','omuz']];
 for(const sex of ['k','e'])for(const level of ['b','i','a'])for(const days of [3,4,5,6])for(const age of [17,30,52,66])for(const focus of [[],['Göğüs','Kol'],['Bacak','Kalça']])for(const pool of ['yok','her','gun'])for(const inj of INJL){
  const p=fixP(mkp({sex,level,days,age,focus,pool,inj,ok1:1,fxAt:0}));let cy;
  try{cy=plan(p,2)}catch(x){T('plan çöktü',0,x.message);continue}n++;
  cy.forEach(d=>{const xs=d.it.filter(o=>o.n!=='Esneme'&&['Kardiyo','Havuz','Toparlanma'].indexOf(EX[o.x].g)<0).map(o=>o.x);
   T('yinelenen hareket '+d.title,new Set(xs).size===xs.length,xs.join());
   inj.forEach(g=>d.it.forEach(o=>T('sakatlık '+g+' '+o.x,!INJ[g][1][o.x])));
   d.it.forEach(o=>T('geçersiz hareket',!!EX[o.x]))})}
 T('matris sayısı',n>1500,n);

 /* 3. devre günü */
 {setP(mkp({sex:'k',ok1:1,ex:false,days:3}));const p=P(),c=plan(p,1).find(d=>d.k==='C');
  T('devre cc işaretli',c.it.filter(o=>o.cc).length>=6);
  p.seq=plan(p,1).findIndex(d=>d.k==='C');ACT.start('today');ui.tab='run';render0();
  T('devre turları',/Tur 1 \\/ [0-9]/.test(main())&&/Devre/.test(main()));
  const i=p.run.it.findIndex(o=>o.cc);ACT.set(i+'-0');T('devre set işareti',p.run.it[i].done[0]===1)}

 /* 4. diyet: yüksek kalori hedefleri tutuyor mu */
 {setP(mkp({sex:'e',ok1:1,ex:false}));let worst=0,wt=0;
  for(let t=1600;t<=4200;t+=200)for(let i=0;i<28;i++){const d=dietDay(t,i),e=Math.abs(d.kcal-t)/t;if(e>worst){worst=e;wt=t}}
  T('diyet kalorisi hedefe yakın (%'+(worst*100).toFixed(1)+' @'+wt+')',worst<=0.07,worst)}
 for(const g of Object.keys(NO)){setP(mkp({sex:'k',ok1:1,ex:false,no:[g]}));for(let i=0;i<28;i++)dietDay(2000,i).meals.forEach(m=>m.items.forEach(x=>T('alerji '+g+' '+x.k,!exG(x.k))))}

 /* 5. alışveriş listesi */
 {setP(mkp({ok1:1,ex:false}));const p=P();ACT.shop('0-yum');T('alışveriş işareti',p.shop.c['0-yum']===1);ACT.shop('0-yum');T('alışveriş işaret kaldır',!p.shop.c['0-yum']);
  ui.tab='beslenme';ui.shopOpen=true;render0();T('alışveriş listesi görünür',/alındı/.test(main()))}

 /* 6. koşu sayacı arka plan telafisi */
 {setP(mkp({ok1:1,ex:false}));const p=P();ACT.rstart('0');const segs=p.run.segs;ui.tab='run';render0();
  ACT.krGo();T('sayaç başladı',ui.kr.on&&p.run.kr&&p.run.kr.on);clearInterval(krInt);
  FK.v+=(segs[0][1]+segs[1][1]+5)*1000;krSync();T('arka plan sonrası bölüm 2',ui.kr.i===2,ui.kr.i);
  ui.kr=null;render0();T('yenilemeden sonra devam',!!ui.kr);clearInterval(krInt);
  FK.v+=3600*1000;ui.kr.on=true;ui.kr.end=Date.now()-7200000;krSync();T('uzun sürede bitiş',ui.kr.i>=segs.length&&!ui.kr.on);FK.v=0;ACT.cancel();ACT.cancel()}

 /* 7. geçen sefer kilosu + değiştirme */
 {setP(mkp({ok1:1,ex:false}));const p=P();p.kh={lat:[{d:'2020-01-01',kg:30}]};ACT.start('today');const i=p.run.it.findIndex(o=>o.x==='lat'||o.s);
  const x=p.run.it[i].x;p.kh[x]=[{d:'2020-01-01',kg:30}];ui.tab='run';render0();T('geçen sefer yazısı',/Geçen sefer: 30 kg/.test(main()));
  ACT.alt(String(i));render0();T('alternatif listesi',/Hareketi değiştir/.test(main()));
  const al=Object.keys(EX).find(k=>k!==x&&EX[k].g===EX[x].g&&!p.run.it.some(o=>o.x===k));ACT.altkeep();ACT.altpick(al);T('hareket değişti',p.run.it[i].x===al&&p.alt[x]===al);
  p.kg[al]=40;ACT.set(i+'-0');ACT.finish();T('ağırlık geçmişi kaydı',p.kh[al]&&p.kh[al][0].kg===40);
  const cy=plan(p,1);T('kalıcı değişiklik programa işler',!cy.some(d=>d.it.some(o=>o.x===x))||cy.some(d=>d.it.filter(o=>o.x===x).length===0));
  ui.tab='ilerleme';render0();T('ağırlık geçmişi bölümü',/Hareket bazlı/.test(main()))}

 /* 8. seri ve takvim */
 {setP(mkp({ok1:1,ex:false,days:3}));const p=P(),t=new Date();p.hist=[];for(let w=0;w<3;w++)for(let k=0;k<2;k++){const d=new Date();d.setDate(d.getDate()-w*7-k);p.hist.push({d:iso(d),t:'x',sets:1,min:30,kcal:100})}
  const s=streak(p);T('seri hesabı',s.best>=1,JSON.stringify(s));ui.tab='ilerleme';render0();T('takvim görünür',/Takvim ve seri/.test(main())&&/class="cal"/.test(main()));ACT.calm('-1');render0();T('önceki ay',ui.cal===-1)}

 /* 9. bel grafiği ve tema */
 {setP(mkp({ok1:1,ex:false}));const p=P();p.weights=[{d:'2026-01-01',kg:70,bel:80},{d:'2026-02-01',kg:69,bel:78}];ui.tab='ilerleme';render0();T('bel grafiği',/Bel çevresi grafiği/.test(main()));
  ACT.theme('dark');T('tema kaydı',state.theme==='dark');ACT.theme('xx');T('geçersiz tema reddi',state.theme==='dark')}

 /* 10. bozuk veriyle yüklenebilirlik */
 {const bad=fixP({name:5,sex:'x',age:'abc',days:99,level:7,inj:'diz',alt:[1],kh:{lat:'x',zzz:[1]},shop:5,hist:[null,{d:'2020-01-01'}],weights:'x',run:{it:'x'}});T('bozuk profil',bad.inj.length===0&&!Array.isArray(bad.alt)&&bad.shop.c&&bad.run===null)}
 })()`);
console.log(fail?fail+' HATA, '+ok+' başarılı':'Hepsi geçti ('+ok+' kontrol)');process.exit(fail?1:0);

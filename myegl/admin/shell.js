(function(){
const I={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',jobs:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',quote:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',money:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/>',card:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',db:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';
const NAV=[['',[['Dashboard','/myegl/admin/','home','dashboard']]],
['Operations',[['Enquiries and jobs','/myegl/admin/jobs/','jobs','jobs'],['Documents','/myegl/admin/documents/','box','documents'],['Quotations and shipments','/myegl/customers/','quote','ws']]],
['Customers',[['Customer directory','/myegl/customers/','users','cust'],['Suppliers and partners','/myegl/admin/masters/','db','masters'],['Registrations','/myegl/','check','reg']]],
['Accounts',[['Finance overview','/myegl/admin/finance/','money','finance'],['Supplier invoices','/myegl/admin/payables/','file','payables'],['PayPal and payments','/myegl/payments/','card','pay']]],
['Reports',[['Aging','/myegl/admin/finance/#aging','clock','r1'],['Monthly totals','/myegl/admin/finance/#months','chart','r2']]],
['Coming next',[['Automatic invoice reading',0,'file'],['UAE e-invoicing',0,'quote']]]];
window.EGL={
 chip(text,kind){const s=String(text||'—').replace(/_/g,' ');let k=kind;if(!k){const t=s.toLowerCase();k=/paid|approved|delivered|complete|won|received/.test(t)?'ok':/lost|declin|overdue|late|reject|fail|void/.test(t)?'bad':/pending|quoted|follow|partial|review|new|issued|waiting/.test(t)?'warn':/transit|shipping|booked/.test(t)?'info':''}const e=document.createElement('span');e.className='chip'+(k?' '+k:'');e.textContent=s.charAt(0).toUpperCase()+s.slice(1);return e},
 icon:svg,
 fmt(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
};
function build(){
 const page=document.body.dataset.page||'',title=document.body.dataset.title||'';
 const main=document.createElement('div');main.className='wrap';
 const content=document.getElementById('content');
 let side='<a class="brand" href="/myegl/admin/"><img src="/egl-mark.png" alt=""><span><b>ERSY GLOBAL</b><span>Operations</span></span></a><nav class="nav" aria-label="Admin">';
 for(const [g,items] of NAV){side+='<div class="nav-group">'+(g?'<div class="nav-title">'+g+'</div>':'');
  for(const [l,h,ic,id] of items){side+=h?'<a href="'+h+'"'+(id===page?' class="on" aria-current="page"':'')+'>'+svg(ic)+l+'</a>':'<div class="soon">'+svg(ic)+l+'<em>Soon</em></div>'}side+='</div>'}
 side+='</nav><div class="side-foot"><a href="/myegl/">Customer portal view</a></div>';
 const aside=document.createElement('aside');aside.className='sidebar';aside.innerHTML=side;
 const top=document.createElement('header');top.className='topbar';
 top.innerHTML='<button class="burger" type="button" aria-label="Open menu">Menu</button><div class="crumbs">Admin / <b></b></div><div class="spacer"></div><span class="who">Signed in as administrator</span><button class="sec" id="signout" type="button">Sign out</button>';
 top.querySelector('b').textContent=title;
 main.append(top,content);document.body.prepend(aside);document.body.append(main);
 top.querySelector('.burger').addEventListener('click',()=>document.body.classList.toggle('nav-open'));
 aside.addEventListener('click',e=>{if(e.target.closest('a'))document.body.classList.remove('nav-open')});
}
build();
})();

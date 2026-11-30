/* Blessed Generation Charity - admin page. Works only for someone who has a GitHub access token for this website's repository. */
(async function(){
var B=window.__bgc,CFG=window.BG_ADMIN||{};if(!B)return;var S=B.S,paint=B.paint;
var API='/api/admin/github/repos/'+CFG.owner+'/'+CFG.repo+'/contents/',TOK='';
try{TOK=localStorage.getItem('bgcGh')||'';if(TOK!=='session'){localStorage.removeItem('bgcGh');TOK=''}}catch(e){}
function H(){return {Authorization:'Bearer '+TOK,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}}
function friendly(e){var m=String(e&&e.message||e);if(/401/.test(m))return 'Your admin session has expired. Sign in again.';if(/403|404/.test(m))return 'The server could not update the website repository. Check the private GitHub token setting in Vercel.';if(/409|422/.test(m))return 'The website changed on GitHub since this page opened. Reload the page and try again.';return m}
function b64(str){var b=new TextEncoder().encode(str),s='',n=32768;for(var i=0;i<b.length;i+=n)s+=String.fromCharCode.apply(null,b.subarray(i,i+n));return btoa(s)}
async function getSha(path){var r=await fetch(API+path+'?ref='+encodeURIComponent(CFG.branch||'main'),{headers:H()});if(r.status===404)return null;if(!r.ok)throw new Error(r.status+' '+path);return (await r.json()).sha}
async function putFile(path,content64,msg){var sha=await getSha(path),body={message:msg,content:content64,branch:CFG.branch||'main'};if(sha)body.sha=sha;
var r=await fetch(API+path,{method:'PUT',headers:Object.assign({'Content-Type':'application/json'},H()),body:JSON.stringify(body)});if(!r.ok){var t='';try{t=(await r.json()).message}catch(e){}throw new Error(r.status+' '+t)}return r.json()}
async function uploadImage(key,dataUri){var mt=dataUri.match(/^data:image\/(\w+);base64,(.*)$/);if(!mt)throw new Error('Unsupported photo');var ext=mt[1]==='jpeg'?'jpg':mt[1],bin=atob(mt[2]),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
var hex='';try{var d=await crypto.subtle.digest('SHA-1',u8);hex=Array.prototype.map.call(new Uint8Array(d),function(x){return ('0'+x.toString(16)).slice(-2)}).join('').slice(0,8)}catch(e){hex=String(Date.now())}
var path='images/'+key+'-'+hex+'.'+ext;if(!(await getSha(path)))await putFile(path,mt[2],'Add photo '+key);return path}
function login(msg){return new Promise(function(res){var o=document.createElement('div');o.className='xask';o.innerHTML='<div class="xbox"><h3 style="margin:0 0 6px;font-size:1.2rem">Admin sign in</h3><p>Sign in with your admin username and password. You can use them on any device.</p><label>Username</label><input class="xu" type="text" autocomplete="username" placeholder="Username"><label>Password</label><input class="xp" type="password" autocomplete="current-password" placeholder="Password"><p class="err"></p><div><button type="button" class="xok">Sign in</button><button type="button" class="xno">Cancel</button></div></div>';o.querySelector('.err').textContent=msg||'';document.body.append(o);var u=o.querySelector('.xu'),p=o.querySelector('.xp'),er=o.querySelector('.err');u.focus();async function submit(){er.textContent='Signing in…';try{var r=await fetch('/api/admin/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u.value.trim(),password:p.value})});var j={};try{j=await r.json()}catch(e){}if(!r.ok){er.textContent=j.error||'Sign-in failed. Check your username and password.';p.value='';p.focus();return}o.remove();res('session')}catch(e){er.textContent='Could not reach sign-in. Check your connection and try again.'}}o.querySelector('.xok').onclick=submit;o.querySelector('.xno').onclick=function(){o.remove();res(null)};p.onkeydown=function(e){if(e.key==='Enter')submit()};u.onkeydown=function(e){if(e.key==='Enter')p.focus()}})}
if(!CFG.owner||/YOUR-/.test(CFG.owner+CFG.repo)){alert('Admin is not set up yet: open config.js and put your GitHub username and repository name.');return}
var err='';
for(var tries=0;tries<3;tries++){
 if(!TOK){var t=await login(err);if(!t)return;TOK=t}
 var r=await fetch('/api/admin/github/repos/'+CFG.owner+'/'+CFG.repo,{headers:H(),credentials:'same-origin'});
 if(r.ok){var j=await r.json();if(j.permissions&&j.permissions.push===false){err='This token can read but not change the website. Create one with "Contents: Read and write".';TOK='';continue}try{localStorage.setItem('bgcGh',TOK)}catch(e){}err='';break}
 err=r.status===401?'That token was not accepted.':'GitHub could not open the repository ('+r.status+'). Check config.js and the token.';TOK=''
}
if(!TOK)return;
var T='main h1,main h2,main h3,main p,main small,main blockquote,main .k,main .am,main b,main dt,main dd,main .btn,main figcaption,footer h3,footer p,footer li a,header .lgt b,header .lgt small';
var L='.cd,.gv,.gl,.up,.st .r,.fp,.tri,.bl,.pt,.stp,.bkd,.sgl,.nbl,.pls',on=false;
var bar=document.createElement('div');bar.className='xui adm';
bar.innerHTML='<b>Admin</b><button id="xg">Settings</button><button id="xe">Edit page</button><button id="xgal">Gallery photos</button><button id="xs" hidden>Save &amp; publish</button><button id="xf" hidden>Facebook link</button><button id="xp" hidden>M-Pesa payment link</button><button id="xc" hidden>Contact details</button><button id="xn" hidden>Page name</button><button id="xd" hidden>Discard</button><button id="xo">Sign out</button><span id="xm"></span>';
document.body.append(bar);
var fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.className='xui';document.body.append(fi);var fm=document.createElement('input');fm.type='file';fm.accept='image/*';fm.multiple=true;fm.hidden=true;fm.className='xui';document.body.append(fm);
var xm=bar.querySelector('#xm'),cur=null;
function dirty(){xm.textContent='Unsaved changes'}
function clean(){document.querySelectorAll('.xui:not(.adm):not(input),.xadd').forEach(function(n){n.remove()});document.querySelectorAll('.xitem').forEach(function(n){n.classList.remove('xitem')})}
function deco(){
document.querySelectorAll(L).forEach(function(l){
Array.prototype.forEach.call(l.children,function(c){if(c.classList.contains('xui'))return;c.classList.add('xitem');if(!c.querySelector(':scope>.xdel')){var b=document.createElement('button');b.className='xui xdel';b.title='Remove';b.textContent='✕';c.append(b)}});
if(!(l.nextElementSibling&&l.nextElementSibling.classList.contains('xadd'))){var a=document.createElement('button');a.className='xui xadd';a.textContent='+ Add another';l.after(a)}if(l.classList.contains('gl')&&!document.querySelector('.xmulti')){var m=document.createElement('button');m.className='xui xmulti';m.textContent='Add several photos at once';l.nextElementSibling.after(m)}});
document.querySelectorAll('.pic[data-img]').forEach(function(p){if(!p.querySelector(':scope>.xrm')){var b=document.createElement('button');b.className='xui xrm';b.textContent='Remove photo';p.append(b)}})}
function setEdit(v){on=v;document.body.classList.toggle('xon',v);
document.querySelectorAll(T).forEach(function(e){if(v)e.setAttribute('contenteditable','true');else e.removeAttribute('contenteditable')});
if(v)deco();else clean();document.querySelectorAll('form .btn,.gate b').forEach(function(e){e.removeAttribute('contenteditable')});
bar.querySelector('#xe').hidden=v;bar.querySelector('#xs').hidden=!v;bar.querySelector('#xd').hidden=!v;bar.querySelector('#xf').hidden=!v;bar.querySelector('#xp').hidden=!v;bar.querySelector('#xn').hidden=!v;bar.querySelector('#xc').hidden=!v;xm.textContent=v?'Click any text to edit; tap photos to change':''}
bar.querySelector('#xe').onclick=function(){setEdit(true)};bar.querySelector('#xgal').onclick=function(){setEdit(true);var g=document.getElementById('gallery');if(g)g.scrollIntoView({behavior:'smooth'});fm.value='';fm.click()};
bar.querySelector('#xd').onclick=function(){location.reload()};
document.addEventListener('input',function(){if(on)dirty()});
document.addEventListener('click',function(e){
if(!on)return;var t=e.target;
if(t.closest('.adm'))return;
if(t.closest('a'))e.preventDefault();
var x=t.closest('.xrm');if(x){var p=x.parentNode;delete S.imgs[p.dataset.img];paint(p);dirty();e.stopPropagation();return}
x=t.closest('.xdel');if(x){if(x.dataset.arm){x.parentNode.remove();dirty()}else{x.dataset.arm='1';x.textContent='Remove?';x.classList.add('arm');setTimeout(function(){if(x.isConnected){delete x.dataset.arm;x.textContent='✕';x.classList.remove('arm')}},3500)}return}
x=t.closest('.xmulti');if(x){fm.value='';fm.click();return}
x=t.closest('.xadd');if(x){var l=x.previousElementSibling,c=l.lastElementChild;if(!c)return;var s0=c;c=c.cloneNode(true);window.__bgcCopy&&window.__bgcCopy(s0,c);
c.querySelectorAll('.xui').forEach(function(n){n.remove()});
[c].concat(Array.prototype.slice.call(c.querySelectorAll('[data-img]'))).forEach(function(n){if(n.dataset&&n.dataset.img){n.dataset.img='i'+Date.now()+Math.random().toString(36).slice(2,6);paint(n)}});
(l.classList.contains('bl')?l.prepend(c):l.append(c));setEdit(true);dirty();return}
var p2=t.closest('.pic[data-img]');if(p2){cur=p2;fi.value='';fi.click()}},true);
fi.onchange=function(){var f=fi.files[0];if(!f||!cur)return;var im=new Image(),r=URL.createObjectURL(f);
im.onload=function(){var s=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.imgs[cur.dataset.img]=c.toDataURL('image/jpeg',.6);paint(cur);URL.revokeObjectURL(r);dirty()};im.src=r};
function ask(msg,def){return new Promise(function(res){var o=document.createElement('div');o.className='xui xask';o.innerHTML='<div class="xbox"><p></p><input type="text"><div><button type="button" class="xok">OK</button><button type="button" class="xno">Cancel</button></div></div>';
o.querySelector('p').textContent=msg;var i=o.querySelector('input');i.value=def||'';document.body.append(o);i.focus();i.select();
function d(v){o.remove();res(v)}o.querySelector('.xok').onclick=function(){d(i.value)};o.querySelector('.xno').onclick=function(){d(null)};
i.onkeydown=function(e){if(e.key==='Enter')d(i.value);if(e.key==='Escape')d(null)}})}
function rs(f,cb){var im=new Image(),r=URL.createObjectURL(f);im.onload=function(){var s=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(r);cb(c.toDataURL('image/jpeg',.6))};im.src=r}
fm.onchange=function(){var gl=document.querySelector('.gl');Array.prototype.forEach.call(fm.files,function(f){rs(f,function(d){var k='g'+Date.now()+Math.random().toString(36).slice(2,6),fg=document.createElement('figure');fg.className='gi';fg.innerHTML='<div class="pic" data-img="'+k+'">[photo]</div><figcaption>Add a caption</figcaption>';gl.append(fg);S.imgs[k]=d;paint(fg.firstChild);setEdit(true);dirty()})})};
bar.querySelector('#xf').onclick=async function(){var a=document.querySelector('a[data-fb]'),h0=a?a.getAttribute('href'):'#',u=await ask('Paste your Facebook page link:',h0&&h0!=='#'?h0:'https://www.facebook.com/');if(u===null)return;u=u.trim();if(u&&!/^https?:\/\//i.test(u))u='https://'+u;document.querySelectorAll('a[data-fb]').forEach(function(x){x.setAttribute('href',u||'#');if(u){x.target='_blank';x.rel='noopener'}});dirty()};
bar.querySelector('#xp').onclick=async function(){var a=document.getElementById('mplink'),h0=a?a.getAttribute('href'):'',u=await ask('Paste your M-Pesa payment link (from your payment provider). Leave empty to turn it off:',h0&&h0!=='#'?h0:'');if(u===null)return;u=u.trim();if(u&&!/^https:\/\//i.test(u)){toast('The link must start with https://');return}a.setAttribute('href',u||'#');dirty()};
bar.querySelector('#xn').onclick=async function(){var t=await ask('Page name (shown in the browser tab and when the link is shared):',document.title);if(t===null)return;t=t.trim();
if(t){document.title=t;var o=document.querySelector('meta[property="og:title"]');if(o)o.setAttribute('content',t)}
var md=document.querySelector('meta[name="description"]'),d=await ask('Short description (shown in search results and link previews):',md?md.getAttribute('content'):'');
if(d!==null){d=d.trim();[md,document.querySelector('meta[property="og:description"]')].forEach(function(m){if(m)m.setAttribute('content',d)})}dirty()};
bar.querySelector('#xc').onclick=async function(){
function cur(k){var e=document.querySelector('[data-k="'+k+'"]');var t=e?e.textContent.trim():'';return /^\[.*\]$/.test(t)?'':t}
function setK(k,v){document.querySelectorAll('[data-k="'+k+'"]').forEach(function(e){e.textContent=v;e.classList.remove('ph');if((e.getAttribute('style')||'').indexOf('background')>-1)e.removeAttribute('style')})}
function num(v){v=v.replace(/[\s\-()]/g,'');if(/^0\d{9}$/.test(v))return '+254'+v.slice(1);if(/^254\d{9}$/.test(v))return '+'+v;if(/^\d{10,}$/.test(v))return '+'+v;return v}
var F=[['wa','WhatsApp number (for example 0712345678):',1],['wa2','Second WhatsApp number (optional, leave empty to skip):',1],['email','Email address:',0],['wise','Wise details (optional):',0],['mpesa','M-Pesa Paybill or Till number (optional):',0]],n=0;
for(var i=0;i<F.length;i++){var r=await ask(F[i][1],cur(F[i][0]));if(r===null)break;r=r.trim();if(!r)continue;
if(F[i][2])r=num(r);if(F[i][0]==='email'){if(!/^\S+@\S+\.\S+$/.test(r)){toast('That does not look like an email address: '+r);continue}}
setK(F[i][0],r);n++}
if(n){dirty();toast('Saved '+n+' detail'+(n>1?'s':'')+' to the page. Press Save & publish to make it live.')}};
bar.querySelector('#xg').onclick=function(){
if(document.querySelector('.xask'))return;
function cur(k){var e=document.querySelector('[data-k="'+k+'"]');var t=e?e.textContent.trim():'';return /^\[.*\]$/.test(t)?'':t}
var PH={wa:'[+254…]',wa2:'[optional second number]',email:'[email address]',wise:'[add your Wisetag link or account details]',mpesa:'[add number]'};
function setK(k,v){document.querySelectorAll('[data-k="'+k+'"]').forEach(function(e){if(v){e.textContent=v;e.classList.remove('ph');if((e.getAttribute('style')||'').indexOf('background')>-1)e.removeAttribute('style')}else{e.textContent=PH[k];e.classList.add('ph')}})}
function num(v){v=v.replace(/[\s\-()]/g,'');if(/^0\d{9}$/.test(v))return '+254'+v.slice(1);if(/^254\d{9}$/.test(v))return '+'+v;if(/^\d{10,}$/.test(v))return '+'+v;return v}
var fb=document.querySelector('a[data-fb]'),fbh=fb?fb.getAttribute('href'):'',yt=document.querySelector('a[data-yt]'),yth=yt?yt.getAttribute('href'):'',ml=document.getElementById('mplink'),mlh=ml?ml.getAttribute('href'):'',md=document.querySelector('meta[name="description"]');
var F=[['wa','WhatsApp number','0712345678',cur('wa'),'n'],['email','Email address','info@yourcharity.org',cur('email'),'e'],
['fb','Facebook page link','https://www.facebook.com/yourpage',fbh&&fbh!=='#'?fbh:'','u'],['yt','YouTube channel link','https://www.youtube.com/@yourchannel',yth&&yth!=='#'?yth:'','u'],['mpesa','M-Pesa Paybill or Till number','',cur('mpesa'),''],['wise','Wise Wisetag link or account details (optional)','',cur('wise'),''],
['mp','M-Pesa payment link from your provider (optional)','https://',mlh&&mlh!=='#'?mlh:'','u'],['title','Page name (browser tab and link previews)','',document.title,''],['desc','Page description (search results and link previews)','',md?md.getAttribute('content'):'','']];
var o=document.createElement('div');o.className='xui xask';
var html='<div class="xbox"><h3 style="margin:0 0 6px;font-size:1.2rem">Settings</h3><p>Change your contact details, Facebook page and page name here. Leave a box empty to clear it.</p>';
F.forEach(function(f,i){html+='<label for="xs'+i+'">'+f[1]+'</label><input id="xs'+i+'" type="text" placeholder="'+f[2]+'">'});
html+='<p class="err" id="xerr"></p><div><button type="button" class="xok">Save &amp; publish</button><button type="button" class="xno">Cancel</button></div></div>';
o.innerHTML=html;document.body.append(o);F.forEach(function(f,i){o.querySelector('#xs'+i).value=f[3]||''});
o.querySelector('.xno').onclick=function(){o.remove()};
o.querySelector('.xok').onclick=function(){
var V={},err='';
F.forEach(function(f,i){var v=o.querySelector('#xs'+i).value.trim();
if(v&&f[4]==='n'){v=num(v);if(v.replace(/\D/g,'').length<9)err='Check the phone number: '+f[1]}
if(v&&f[4]==='e'&&!/^\S+@\S+\.\S+$/.test(v))err='That does not look like an email address ('+f[1]+')';
if(v&&f[4]==='u'){if(!/^https?:\/\//i.test(v))v='https://'+v;if(f[0]==='mp'&&!/^https:\/\//.test(v))err='The payment link must start with https://'}
V[f[0]]=v});
if(!V.wa&&!V.email){err=err||'Please enter at least a WhatsApp number or an email address.'}
if(err){o.querySelector('#xerr').textContent=err;return}
['wa','wa2','email','wise','mpesa'].forEach(function(k){setK(k,V[k])});
document.querySelectorAll('a[data-fb]').forEach(function(a){a.setAttribute('href',V.fb||'#');if(V.fb){a.target='_blank';a.rel='noopener'}else{a.removeAttribute('target')}});
document.querySelectorAll('a[data-yt]').forEach(function(a){a.setAttribute('href',V.yt||'#');if(V.yt){a.target='_blank';a.rel='noopener'}else{a.removeAttribute('target')}});
if(ml)ml.setAttribute('href',V.mp||'#');
if(V.title){document.title=V.title;var og=document.querySelector('meta[property="og:title"]');if(og)og.setAttribute('content',V.title)}
[md,document.querySelector('meta[property="og:description"]')].forEach(function(m){if(m&&V.desc)m.setAttribute('content',V.desc)});
['wa','wa2','email','wise','mpesa'].forEach(function(k){window.__bgcPatchUnits&&window.__bgcPatchUnits(k)});
o.remove();dirty();bar.querySelector('#xs').onclick()}};
bar.querySelector('#xs').onclick=async function(){
xm.textContent='Publishing…';document.querySelectorAll('.bp[hidden]').forEach(function(p){p.hidden=false});setEdit(false);
var c=document.documentElement.cloneNode(true);
c.querySelectorAll('.adm,input.xui').forEach(function(n){n.remove()});
c.querySelectorAll('.pic[data-img]').forEach(function(p){p.removeAttribute('style');p.classList.remove('has')});
c.querySelector('body').removeAttribute('class');window.__bgcExport&&window.__bgcExport(c);
try{
var used={};document.querySelectorAll('[data-img]').forEach(function(e){used[e.dataset.img]=1});var imgs={};
for(var k in S.imgs){if(!used[k]||!S.imgs[k])continue;var v=S.imgs[k];if(v.indexOf('data:')===0){xm.textContent='Uploading photos…';v=await uploadImage(k,v);S.imgs[k]=v}imgs[k]=v}
c.querySelector('#st').textContent=JSON.stringify({imgs:imgs}).replace(/</g,'\\u003c');
c.querySelectorAll('script[data-admin]').forEach(function(n){n.remove()});
xm.textContent='Saving…';await putFile(CFG.path||'index.html',b64('<!DOCTYPE html>\n'+c.outerHTML),'Update website from the admin page');
setEdit(false);xm.textContent='Saved. It can take 1-2 minutes to show on the live website.'
}catch(e){xm.textContent='Could not save: '+friendly(e);setEdit(true)}};

bar.querySelector('#xo').onclick=async function(){try{localStorage.removeItem('bgcGh');await fetch('/api/admin/logout',{method:'POST',credentials:'same-origin'})}catch(e){}location.href=location.pathname};

})();

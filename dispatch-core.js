'use strict';
(function(){
const PROFILE_KEY='cc_remember_profile';
const SHIFT_KEY='cc_shift_clearance';
const COOKIE_NAME='cc_crumb_badge';

function calcSeal(handle,role,tier,unionId){
const raw=[handle,role,tier,unionId,'crumb-v4'].join(':');
let hash=2166136261;
for(let i=0;i<raw.length;i++){
hash^=raw.charCodeAt(i);
hash=Math.imul(hash,16777619)>>>0;
}
return hash.toString(16).padStart(8,'0');
}

function getCookie(name){
const parts=document.cookie?document.cookie.split('; '):[];
for(let i=0;i<parts.length;i++){
const eq=parts[i].indexOf('=');
if(eq!==-1&&parts[i].slice(0,eq)===name){
return decodeURIComponent(parts[i].slice(eq+1));
}
}
return '';
}

function setCookie(name,value,days){
const exp=new Date(Date.now()+days*864e5).toUTCString();
document.cookie=name+'='+encodeURIComponent(value)+'; expires='+exp+'; path=/; SameSite=Lax';
}

function encodeProfile(obj){
return btoa(JSON.stringify(obj));
}

function decodeProfile(str){
try{
const obj=JSON.parse(atob(str));
if(!obj||typeof obj!=='object'){return null;}
return obj;
}catch(e){
return null;
}
}

function seedDecoys(){
if(localStorage.getItem('definitely_not_admin')===null){
localStorage.setItem('definitely_not_admin','false');
}
localStorage.setItem('admin_override_token',btoa('NOT_THE_REAL_KEY_NICE_TRY'));
sessionStorage.setItem('cc_union_rep','Brenda (On Tea Break)');
if(!getCookie('cc_biscuit_pref')){
setCookie('cc_biscuit_pref','double_choc_digestive',7);
}
}

function writeCourierSession(handle,remember){
const profile={
handle:handle,
role:'courier',
tier:1,
unionId:'BR-104',
seal:calcSeal(handle,'courier',1,'BR-104')
};
if(remember){
localStorage.setItem(PROFILE_KEY,encodeProfile(profile));
}else{
sessionStorage.setItem(PROFILE_KEY,encodeProfile(profile));
localStorage.removeItem(PROFILE_KEY);
}
sessionStorage.setItem(SHIFT_KEY,'bay-1-active');
setCookie(COOKIE_NAME,btoa('level_1'),7);
}

function readActiveProfile(){
const raw=localStorage.getItem(PROFILE_KEY)||sessionStorage.getItem(PROFILE_KEY);
if(!raw){return null;}
const parsed=decodeProfile(raw);
if(!parsed){return null;}
const expected=calcSeal(parsed.handle,parsed.role,parsed.tier,parsed.unionId);
return {profile:parsed,sealValid:parsed.seal===expected};
}

function evaluateManagerAccess(state){
if(!state||!state.sealValid){
return {ok:false,reason:'Remembered profile seal mismatch. Browser memory tampered or corrupted.'};
}
const p=state.profile;
if(p.role!=='floor_manager'||Number(p.tier)!==9){
return {ok:false,reason:'Profile role is "'+p.role+'" (tier '+p.tier+'). Floor Manager tier 9 required.'};
}
if(sessionStorage.getItem(SHIFT_KEY)!=='floor-9-active'){
return {ok:false,reason:'Profile elevated, but active session shift token is still restricted to bay 1.'};
}
let decodedBadge='';
try{
decodedBadge=atob(getCookie(COOKIE_NAME));
}catch(e){
decodedBadge='';
}
if(decodedBadge!==['level','9','supervisor'].join('_')){
return {ok:false,reason:'Storage looks upgraded, but supervisor cookie badge is missing or invalid.'};
}
return {ok:true,reason:'All three browser-controlled checks satisfied.'};
}

function escapeHtml(val){
return String(val).replace(/[&<>"']/g,function(ch){
return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
});
}

function initLoginPage(){
seedDecoys();
const form=document.getElementById('loginForm');
const feedback=document.getElementById('loginFeedback');
const bootEl=document.getElementById('bootConsole');
const existing=readActiveProfile();
if(existing&&bootEl){
bootEl.textContent+='\n[REMEMBER-ME] Saved profile found for "'+existing.profile.handle+'" (role: '+existing.profile.role+').';
}
form.addEventListener('submit',function(e){
e.preventDefault();
const u=document.getElementById('username').value.trim();
const p=document.getElementById('password').value;
const rem=document.getElementById('rememberMe').checked;
const validUser=['t','r','a','i','n','e','e'].join('');
const validPass=['n','a','c','h','o','s','4','l','i','f','e'].join('');
if(u===validUser&&p===validPass){
writeCourierSession(u,rem);
feedback.className='feedback show ok';
feedback.textContent='Authenticated as trainee courier. Redirecting to Distribution Floor...';
setTimeout(function(){
window.location.href='warehouse.html';
},650);
}else{
feedback.className='feedback show err';
feedback.textContent='Access denied. Management refuses to tell you the Floor Manager password.';
form.classList.add('shake');
setTimeout(function(){form.classList.remove('shake');},600);
}
});
}

function initVaultPage(){
seedDecoys();
const state=readActiveProfile();
if(!state){
window.location.replace('index.html');
return;
}

const courierData=[
{id:'CR-201',cargo:'Salted Cinema Popcorn (12 crates)',qty:'120 kg',zone:'Dock 4 - North Alley',note:'Do not shake boxes near seagulls.'},
{id:'CR-204',cargo:'Smuggled Jalapeno Nachos',qty:'85 kg',zone:'Underpass Locker 9',note:'Cheese dip travels in a separate van.'},
{id:'CR-209',cargo:'Fizz-Pop Sour Belts',qty:'40 kg',zone:'Old Arcade Loading Bay',note:'Keep dry. Last batch fused into a brick.'},
{id:'CR-212',cargo:'Pretzel Twists (Unlicensed)',qty:'60 kg',zone:'East Canal Shed',note:'Driver must whistle the cartel jingle.'}
];

const managerData=[
{batch:'FM-901',cargo:'Black-Market Caramel Popcorn Reserve',origin:'Clocktower Roastery',window:'23:45 - 00:15',code:'DELTA-CRUNCH-09'},
{batch:'FM-904',cargo:'Triple-Cheese Nacho Vault Shipment',origin:'Pier 7 Cold Store',window:'01:10 - 01:30',code:'NACHO-ECLIPSE-42'},
{batch:'FM-908',cargo:'Gummy Bear Diplomatic Pouch',origin:'Basement Confectionery',window:'02:00 - 02:20',code:'SUGAR-TRUCE-77'}
];

const courierRows=document.getElementById('courierRows');
courierRows.innerHTML=courierData.map(function(r){
return '<tr><td>'+escapeHtml(r.id)+'</td><td>'+escapeHtml(r.cargo)+'</td><td>'+escapeHtml(r.qty)+'</td><td>'+escapeHtml(r.zone)+'</td><td>'+escapeHtml(r.note)+'</td></tr>';
}).join('');

const vaultConsole=document.getElementById('vaultConsole');
function logVault(msg){
if(vaultConsole){
vaultConsole.textContent+='\n[AUDIT] '+msg;
vaultConsole.scrollTop=vaultConsole.scrollHeight;
}
}

if(localStorage.getItem('definitely_not_admin')==='true'){
logVault('Nice try! Setting definitely_not_admin=true only unlocks sarcastic applause.');
}

const check=evaluateManagerAccess(state);
const rolePill=document.getElementById('rolePill');
const heading=document.getElementById('welcomeHeading');
const sub=document.getElementById('welcomeSub');
const managerTabBtn=document.getElementById('managerTabBtn');
const managerLocked=document.getElementById('managerLocked');
const managerUnlocked=document.getElementById('managerUnlocked');

if(check.ok){
rolePill.textContent='ROLE: FLOOR MANAGER (TIER 9)';
rolePill.classList.add('manager');
heading.textContent='Floor Manager Command Deck';
sub.textContent='Welcome back, '+state.profile.handle+'. Your browser swore on its honour that you were promoted.';
managerTabBtn.textContent='Floor Manager Vault [UNLOCKED]';
managerTabBtn.classList.remove('locked');
managerTabBtn.classList.add('unlocked');
managerLocked.classList.add('hidden');
managerUnlocked.classList.remove('hidden');
document.getElementById('managerRows').innerHTML=managerData.map(function(r){
return '<tr><td>'+escapeHtml(r.batch)+'</td><td>'+escapeHtml(r.cargo)+'</td><td>'+escapeHtml(r.origin)+'</td><td>'+escapeHtml(r.window)+'</td><td>'+escapeHtml(r.code)+'</td></tr>';
}).join('');
const flag='}REVRES_A_TON_SI_YROMEM_LACOL{GALF'.split('').reverse().join('');
document.getElementById('managerIntel').textContent='Handover confirmed at Pier 7 Cold Store at 01:10. Verification Token: '+flag;
logVault('Clearance accepted. All client-side storage checks passed without asking a server.');
}else{
rolePill.textContent='ROLE: '+String(state.profile.role||'unknown').toUpperCase()+' (TIER '+String(state.profile.tier||0)+')';
heading.textContent='Welcome to the Loading Bay, '+state.profile.handle;
logVault(check.reason);
}

const tabs=document.querySelectorAll('.tab-btn');
const panels=document.querySelectorAll('.tab-panel');
tabs.forEach(function(btn){
btn.addEventListener('click',function(){
tabs.forEach(function(b){b.classList.remove('active');});
panels.forEach(function(p){p.classList.remove('active');});
btn.classList.add('active');
const target=document.getElementById('tab-'+btn.getAttribute('data-tab'));
if(target){target.classList.add('active');}
});
});

document.getElementById('logoutBtn').addEventListener('click',function(){
sessionStorage.removeItem(SHIFT_KEY);
window.location.href='index.html';
});
}

if(document.body.classList.contains('page-login')){
initLoginPage();
}
if(document.body.classList.contains('page-vault')){
initVaultPage();
}
})();

'use strict';
(function(){
const timerEl=document.getElementById('sessionTimer');
const bootEl=document.getElementById('bootConsole');
const padEl=document.getElementById('nougatPad');
const scanStatusEl=document.getElementById('scanStatus');
const scanScoreEl=document.getElementById('scanScore');
const scanBarEl=document.getElementById('scanBar');

let secondsLeft=299;
if(timerEl){
setInterval(function(){
secondsLeft--;
if(secondsLeft<0){
secondsLeft=299;
if(bootEl){
bootEl.textContent+='\n[TIMER] Lockout reached 00:00. Resetting timer due to union break.';
bootEl.scrollTop=bootEl.scrollHeight;
}
}
const mins=String(Math.floor(secondsLeft/60)).padStart(2,'0');
const secs=String(secondsLeft%60).padStart(2,'0');
timerEl.textContent=mins+':'+secs;
},1000);
}

if(bootEl){
const lines=[
'[SYS] Biometric Nougat Driver v4.0 loaded.',
'[SYS] Warning browser not to share secrets... done.',
'[SYS] Planting definitely_not_admin=false in localStorage.',
'[SYS] Status: 100% unhackable (self-certified).'
];
let idx=0;
const bootTimer=setInterval(function(){
if(idx<lines.length){
bootEl.textContent+='\n'+lines[idx++];
bootEl.scrollTop=bootEl.scrollHeight;
}else{
clearInterval(bootTimer);
}
},550);
}

let scanning=false;
function runNougatScan(){
if(scanning||!scanBarEl||!scanStatusEl||!scanScoreEl){return;}
scanning=true;
let pct=0;
scanStatusEl.textContent='Sampling nougat density & wafer ridges...';
scanScoreEl.textContent='SCANNING';
const stages=[
'Measuring peanut-to-caramel ratio...',
'Checking for investigator fingerprints...',
'Validating biscuit crispness index...',
'Consulting the Browser Union...'
];
const tick=setInterval(function(){
pct+=Math.floor(Math.random()*16)+11;
if(pct>100){pct=100;}
scanBarEl.style.width=pct+'%';
scanStatusEl.textContent=stages[Math.min(Math.floor(pct/28),stages.length-1)];
if(pct>=100){
clearInterval(tick);
scanning=false;
const score=(94+Math.random()*5.8).toFixed(1)+'% MATCH';
scanScoreEl.textContent=score;
scanStatusEl.textContent='Nougat profile accepted (purely decorative).';
localStorage.setItem('nougat_biometric_verified','true');
sessionStorage.setItem('cc_nougat_viscosity',score);
if(bootEl){
bootEl.textContent+='\n[NOUGAT] Biometric scan passed ('+score+'). Still not checking permissions.';
bootEl.scrollTop=bootEl.scrollHeight;
}
}
},220);
}

if(padEl){
padEl.addEventListener('click',runNougatScan);
padEl.addEventListener('keydown',function(e){
if(e.key==='Enter'||e.key===' '){
e.preventDefault();
runNougatScan();
}
});
}
})();

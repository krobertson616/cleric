import {cinematic} from './look.js?v=0.25.0';
document.body.classList.toggle('cinema',cinematic);
document.getElementById(cinematic?'film':'retro').setAttribute('aria-current','page');
// Keep a failed module or asset download from stranding the title on “Loading”.
import('./game.js?v=0.25.0').catch(error=>{
 console.error('Lowmere load failed',error);
 const overlay=document.getElementById('loading');
 overlay.innerHTML='<article role="alert"><small>The Mercy Bell</small><h2>Download interrupted</h2><p></p><button class="primary"><span>Reload game</span></button></article>';
 overlay.querySelector('p').textContent='A game file could not load. '+String(error.message||error).slice(0,180);
 overlay.hidden=false;
 const reload=overlay.querySelector('button');
 reload.onclick=()=>location.reload();
 reload.focus()
})

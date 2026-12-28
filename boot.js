// Keep a failed module or asset download from stranding the title on “Loading”.
import('./game.js?v=0.13.2').catch(error=>{
 console.error('Lowmere load failed',error);
 const overlay=document.getElementById('loading');
 overlay.innerHTML='<article role="alert"><small>The Mercy Bell</small><h2>Download interrupted</h2><p></p><button class="primary"><span>Reload game</span></button></article>';
 overlay.querySelector('p').textContent='A game file could not load. '+String(error.message||error).slice(0,180);
 overlay.hidden=false;
 const reload=overlay.querySelector('button');
 reload.onclick=()=>location.reload();
 reload.focus()
})

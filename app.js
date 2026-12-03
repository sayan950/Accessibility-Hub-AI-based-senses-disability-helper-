class App{
    constructor(){this.fs=16;this.cat='home';
    this.subs={blindness:[{id:'blind-voice',l:'🎤 Voice Nav'},{id:'blind-reader',l:'📖 Reader'},{id:'blind-scene',l:'📷 Scene'},{id:'blind-color',l:'🎨 Color'}],hearing:[{id:'hear-sign',l:'🤟 Sign AI'},{id:'hear-caption',l:'💬 Captions'},{id:'hear-sound',l:'📊 Sound Viz'},{id:'hear-alerts',l:'🔔 Alerts'}],speech:[{id:'speech-aac',l:'📋 AAC'},{id:'speech-tts',l:'🔊 TTS'},{id:'speech-cards',l:'🖼️ Cards'},{id:'speech-builder',l:'🧩 Builder'}]};
    this.init()}
    init(){
        this.blind=new BlindnessModule();this.hear=new HearingModule();this.spch=new SpeechModule();
        this.bindNav();this.bindCards();this.bindAccess();this.bindSOS();this.bindKB();
        // Hide loader
        setTimeout(()=>document.getElementById('loader')?.classList.add('hidden'),2200);
        // Update nav indicator
        this.updateIndicator();window.addEventListener('resize',()=>this.updateIndicator());
        console.log('✅ AccessAbility Hub loaded')
    }
    bindNav(){document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>this.goTo(b.dataset.cat)))}
    goTo(c){
        document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
        document.querySelector(`.nav-item[data-cat="${c}"]`)?.classList.add('active');
        document.querySelectorAll('.page').forEach(s=>s.classList.remove('active'));
        document.getElementById(`sec-${c}`)?.classList.add('active');
        this.renderSub(c);this.cat=c;this.updateIndicator();
        window.scrollTo({top:0,behavior:'smooth'});Utils.announce(`${c} section`)
    }
    updateIndicator(){
        const active=document.querySelector('.nav-item.active');const ind=document.getElementById('nav-indicator');
        if(active&&ind){const r=active.getBoundingClientRect();const tr=active.parentElement.getBoundingClientRect();
        ind.style.width=r.width+'px';ind.style.left=(r.left-tr.left)+'px'}
    }
    renderSub(c){const sn=document.getElementById('sub-nav');const items=this.subs[c];if(!items){sn.innerHTML='';return}
    sn.innerHTML=items.map((it,i)=>`<button class="sub-btn ${i===0?'active':''}" data-p="${it.id}">${it.l}</button>`).join('');
    const sec=document.getElementById(`sec-${c}`);sec?.querySelectorAll('.tool').forEach(t=>t.classList.remove('active'));
    document.getElementById(items[0].id)?.classList.add('active');
    sn.querySelectorAll('.sub-btn').forEach(b=>b.addEventListener('click',()=>{sn.querySelectorAll('.sub-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');sec?.querySelectorAll('.tool').forEach(t=>t.classList.remove('active'));document.getElementById(b.dataset.p)?.classList.add('active')}))}
    bindCards(){document.querySelectorAll('.feature-card').forEach(c=>{c.addEventListener('click',()=>this.goTo(c.dataset.goto));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}})})}
    bindAccess(){
        document.getElementById('ctl-font-up')?.addEventListener('click',()=>{this.fs=Math.min(this.fs+2,28);document.documentElement.style.fontSize=this.fs+'px';Utils.toast(`Font: ${this.fs}px`,'info')});
        document.getElementById('ctl-font-down')?.addEventListener('click',()=>{this.fs=Math.max(this.fs-2,12);document.documentElement.style.fontSize=this.fs+'px';Utils.toast(`Font: ${this.fs}px`,'info')});
        document.getElementById('ctl-contrast')?.addEventListener('click',()=>{document.body.classList.toggle('high-contrast');Utils.toast('Contrast toggled','info')});
        document.getElementById('ctl-theme')?.addEventListener('click',()=>{const html=document.documentElement;const cur=html.getAttribute('data-theme');const next=cur==='dark'?'light':'dark';html.setAttribute('data-theme',next);const icon=document.getElementById('theme-icon');icon.className=next==='dark'?'fas fa-moon':'fas fa-sun';Utils.toast(`${next} mode`,'info')});
        document.getElementById('ctl-voice')?.addEventListener('click',()=>{this.goTo('blindness');setTimeout(()=>{document.querySelector('.sub-btn[data-p="blind-voice"]')?.click()},300);document.getElementById('btn-voice-start')?.click()});
    }
    bindSOS(){
        document.querySelectorAll('.sos-card').forEach(b=>b.addEventListener('click',()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(b.dataset.m);u.volume=1;u.rate=0.8;speechSynthesis.speak(u);Utils.flash();Utils.toast('SOS spoken!','error')}));
        document.getElementById('btn-sos-speak')?.addEventListener('click',()=>{const m=document.getElementById('sos-msg')?.value;if(m){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m);u.volume=1;u.rate=0.8;speechSynthesis.speak(u);Utils.flash()}});
        document.getElementById('btn-sos-flash')?.addEventListener('click',()=>Utils.flash(4000));
        document.getElementById('btn-sos-loc')?.addEventListener('click',()=>{const d=document.getElementById('sos-loc-result');if(!navigator.geolocation){d.innerHTML='<p>Not supported</p>';return}d.innerHTML='<p style="color:var(--text2)">Getting location...</p>';navigator.geolocation.getCurrentPosition(p=>{const{latitude:la,longitude:lo}=p.coords;d.innerHTML=`<p>Lat: ${la.toFixed(6)}</p><p>Lng: ${lo.toFixed(6)}</p><a href="https://maps.google.com/?q=${la},${lo}" target="_blank" class="btn btn-glow btn-sm" style="margin-top:8px"><i class="fas fa-map"></i> Map</a>`},e=>{d.innerHTML=`<p style="color:var(--danger)">${e.message}</p>`},{enableHighAccuracy:true})});
        document.getElementById('btn-med-save')?.addEventListener('click',()=>{const inf={name:document.getElementById('med-name')?.value||'',condition:document.getElementById('med-condition')?.value||'',contact:document.getElementById('med-contact')?.value||'',blood:document.getElementById('med-blood')?.value||'',allergy:document.getElementById('med-allergy')?.value||''};localStorage.setItem('medInfo',JSON.stringify(inf));Utils.toast('Saved!','success')});
        document.getElementById('btn-med-show')?.addEventListener('click',()=>{const inf=JSON.parse(localStorage.getItem('medInfo')||'{}');if(!inf.name){Utils.toast('Fill info first','error');return}document.getElementById('med-modal-body').innerHTML=`<h2><i class="fas fa-id-card"></i> Medical ID</h2><p><strong>Name:</strong> ${inf.name}</p><p><strong>Condition:</strong> ${inf.condition||'N/A'}</p><p><strong>Contact:</strong> ${inf.contact||'N/A'}</p><p><strong>Blood:</strong> ${inf.blood||'—'}</p><p><strong>Allergies:</strong> ${inf.allergy||'None'}</p><p style="margin-top:14px;font-size:0.85rem;opacity:0.8">Show to emergency responders</p>`;document.getElementById('med-modal').style.display='flex'});
        document.getElementById('btn-med-close')?.addEventListener('click',()=>{document.getElementById('med-modal').style.display='none'});
    }
    bindKB(){document.addEventListener('keydown',e=>{if(e.altKey){switch(e.key){case'1':e.preventDefault();this.goTo('home');break;case'2':e.preventDefault();this.goTo('blindness');break;case'3':e.preventDefault();this.goTo('hearing');break;case'4':e.preventDefault();this.goTo('speech');break;case'5':e.preventDefault();this.goTo('emergency');break}}if(e.key==='Escape')speechSynthesis.cancel()})}
}
document.addEventListener('DOMContentLoaded',()=>{window.app=new App()});
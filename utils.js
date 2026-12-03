const Utils = {
    speak(text, rate=1, pitch=1, vol=1) {
        if(!text||!speechSynthesis)return;
        speechSynthesis.cancel();
        const u=new SpeechSynthesisUtterance(text);
        u.rate=rate;u.pitch=pitch;u.volume=vol;
        speechSynthesis.speak(u);return u;
    },
    toast(msg,type='info'){
        const c=document.getElementById('toasts');if(!c)return;
        const t=document.createElement('div');t.className=`toast-item ${type}`;
        const icons={success:'check-circle',error:'exclamation-circle',info:'info-circle'};
        t.innerHTML=`<i class="fas fa-${icons[type]||'info-circle'}"></i> ${msg}`;
        c.appendChild(t);
        setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(100%)';t.style.transition='all 0.3s';setTimeout(()=>t.remove(),300)},3500);
    },
    announce(msg){const el=document.getElementById('sr-live');if(el){el.textContent='';setTimeout(()=>el.textContent=msg,100)}},
    async copy(text){try{await navigator.clipboard.writeText(text);this.toast('Copied!','success')}catch{this.toast('Copy failed','error')}},
    download(content,filename){const b=new Blob([content],{type:'text/plain'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename;a.click();URL.revokeObjectURL(u)},
    flash(ms=3000){const el=document.getElementById('flash-overlay');if(!el)return;el.classList.add('flashing');setTimeout(()=>el.classList.remove('flashing'),ms)},
    colorName(r,g,b){
        const cols=[{n:'Red',r:255,g:0,b:0},{n:'Green',r:0,g:128,b:0},{n:'Blue',r:0,g:0,b:255},{n:'Yellow',r:255,g:255,b:0},{n:'Orange',r:255,g:165,b:0},{n:'Purple',r:128,g:0,b:128},{n:'Pink',r:255,g:192,b:203},{n:'Brown',r:139,g:69,b:19},{n:'Black',r:0,g:0,b:0},{n:'White',r:255,g:255,b:255},{n:'Gray',r:128,g:128,b:128},{n:'Cyan',r:0,g:255,b:255},{n:'Magenta',r:255,g:0,b:255},{n:'Teal',r:0,g:128,b:128},{n:'Navy',r:0,g:0,b:128},{n:'Gold',r:255,g:215,b:0},{n:'Coral',r:255,g:127,b:80},{n:'Lavender',r:230,g:230,b:250},{n:'Beige',r:245,g:245,b:220}];
        let min=Infinity,name='Unknown';
        cols.forEach(c=>{const d=Math.sqrt((r-c.r)**2+(g-c.g)**2+(b-c.b)**2);if(d<min){min=d;name=c.n}});return name;
    },
    brightness(r,g,b){const l=0.299*r+0.587*g+0.114*b;if(l<50)return'Very Dark';if(l<100)return'Dark';if(l<170)return'Medium';if(l<220)return'Bright';return'Very Bright'},
    hex(r,g,b){return'#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('')}
};
window.Utils=Utils;
class HandGestureRecognizer{
    constructor(){this.W=0;this.TT=4;this.TI=3;this.TM=2;this.IM=5;this.IP=6;this.IT=8;this.MM=9;this.MP=10;this.MT=12;this.RM=13;this.RP=14;this.RT=16;this.PM=17;this.PP=18;this.PT=20}
    d(a,b){return Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+((a.z||0)-(b.z||0))**2)}
    ext(l,t,p){return this.d(l[t],l[this.W])>this.d(l[p],l[this.W])*0.9}
    thu(l){return this.d(l[this.TT],l[this.IM])>this.d(l[this.W],l[this.IM])*0.6}
    f(l){return{thumb:this.thu(l),index:this.ext(l,this.IT,this.IP),middle:this.ext(l,this.MT,this.MP),ring:this.ext(l,this.RT,this.RP),pinky:this.ext(l,this.PT,this.PP)}}
    cnt(f){return Object.values(f).filter(Boolean).length}
    recognize(l){
        if(!l||l.length<21)return{letter:'?',confidence:0,gesture:'No hand'};
        const f=this.f(l),c=this.cnt(f);
        if(!f.index&&!f.middle&&!f.ring&&!f.pinky&&f.thumb){if(l[this.TT].y<l[this.TM].y)return{letter:'👍',confidence:90,gesture:'Thumbs up'};return{letter:'A',confidence:82,gesture:'Fist thumb out'}}
        if(f.index&&f.middle&&f.ring&&f.pinky&&!f.thumb)return{letter:'B',confidence:80,gesture:'Flat hand'};
        if(f.index&&!f.middle&&!f.ring&&!f.pinky&&f.thumb)return{letter:'L',confidence:85,gesture:'L shape'};
        if(f.index&&f.middle&&!f.ring&&!f.pinky){const s=this.d(l[this.IT],l[this.MT]);return s>0.04?{letter:'V',confidence:88,gesture:'Peace'}:{letter:'U',confidence:80,gesture:'Two fingers'}}
        if(f.index&&f.middle&&f.ring&&!f.pinky&&!f.thumb)return{letter:'W',confidence:82,gesture:'Three fingers'};
        if(!f.index&&!f.middle&&!f.ring&&f.pinky&&!f.thumb)return{letter:'I',confidence:85,gesture:'Pinky up'};
        if(!f.index&&!f.middle&&!f.ring&&f.pinky&&f.thumb)return{letter:'Y',confidence:88,gesture:'Hang loose'};
        if(f.index&&!f.middle&&!f.ring&&!f.pinky&&!f.thumb)return{letter:'1',confidence:85,gesture:'One'};
        if(c===5)return{letter:'5',confidence:90,gesture:'Open hand'};
        if(c===0)return{letter:'S',confidence:70,gesture:'Fist'};
        return{letter:'?',confidence:0,gesture:`${c} fingers`}
    }
}
window.HandGestureRecognizer=HandGestureRecognizer;
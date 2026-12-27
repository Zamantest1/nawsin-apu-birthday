import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { YOUTUBE_VIDEO_URL } from './config'
import { PHOTOS } from './photos'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Bg(){ const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{ if(reduced()||!ref.current) return
    let raf=0, dead=false, r:any
    import('three').then(THREE=>{ if(dead||!ref.current) return; r=new THREE.WebGLRenderer({canvas:ref.current,alpha:true,antialias:false})
    r.setPixelRatio(Math.min(devicePixelRatio,1.5)); r.setSize(innerWidth,innerHeight)
    const s=new THREE.Scene(); const c=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100); c.position.z=8
    const n=innerWidth<640?420:900, pos=new Float32Array(n*3)
    for(let i=0;i<n*3;i++) pos[i]=(Math.random()-.5)*18
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3))
    const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xd8b56d,size:.04,transparent:true,opacity:.5})); s.add(p)
    const tick=()=>{ p.rotation.y+=.0007; p.position.y=scrollY*-.0007; r.render(s,c); raf=requestAnimationFrame(tick) }; tick()
    })
    return ()=>{dead=true;cancelAnimationFrame(raf); r?.dispose()} },[])
  return <canvas ref={ref} className="fixed inset-0 z-0 opacity-70 pointer-events-none" aria-hidden/> }

function Count({to,format=(v:number)=>Math.round(v).toLocaleString()}:{to:number,format?:(v:number)=>string}){
  const ref=useRef<HTMLSpanElement>(null)
  useEffect(()=>{ const el=ref.current!; if(reduced()||!('IntersectionObserver' in window)){el.textContent=format(to);return}
    el.textContent=format(0); let tween:gsap.core.Tween|undefined
    const io=new IntersectionObserver(es=>{ if(!es[0].isIntersecting) return; io.disconnect()
      const o={v:0}; tween=gsap.to(o,{v:to,duration:2,ease:'power3.out',onUpdate:()=>el.textContent=format(o.v),onComplete:()=>el.textContent=format(to)}) },{threshold:.35})
    io.observe(el); return ()=>{io.disconnect(); tween?.kill()} },[to])
  return <span ref={ref}>{format(to)}</span> }

function Floaters(){ return <div aria-hidden className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
  {['✦','♡','✦','✿','♡','✦'].map((c,i)=><span key={i} className="floater" style={{left:`${8+i*16}%`,animationDelay:`${i*2.7}s`,animationDuration:`${16+i*2}s`,fontSize:i%2?15:19}}>{c}</span>)}
</div> }

const Chapter=({num,n,title,line}:{num:string,n:string,title:string,line:string})=>
  <div className="reveal relative text-center mb-12 pt-6">
    <span aria-hidden className="outline-num absolute left-1/2 -translate-x-1/2 -top-8 text-[9rem] md:text-[12rem] opacity-70">{num}</span>
    <div className="relative">
      <p className="tracking-[.45em] text-[11px] text-champagne uppercase font-sans">{n}</p>
      <h2 className="text-5xl md:text-6xl mt-3 font-semibold">{title}</h2>
      <div className="rule mt-6"><i/></div>
      <p className="mt-6 text-cream/80 text-base md:text-lg max-w-xl mx-auto leading-relaxed font-light">{line}</p>
    </div></div>
const Cue=({children}:{children:string})=><div className="reveal text-center mt-16"><span className="bridge-line"/><p className="serif italic text-xl text-champagne/90">{children} ↓</p></div>

const details=[
 ['The morning','A Ramadan dawn','The day began in the calm rhythm of Ramadan — a soft winter morning in Rajshahi, made for quiet beginnings.'],
 ['The weather','12.9° → 24.4°C','A clear winter day: cool and misty at dawn, then warm with sunlight by afternoon.'],
 ['The light','6:47 AM','The sun rose at 6:47 in the morning and set at 5:26 in the evening, giving your first day a golden edge.'],
 ['The moon','73% lit','A waxing gibbous moon was growing toward fullness above Rajshahi.'],
 ['On the radio','“I’m Your Angel”','The world’s No. 1 song that week had a title that feels almost written for the occasion.'],
 ['Bangladesh then','A country growing','About 127 million people called Bangladesh home, in the year the Bangabandhu Bridge opened a new road across the Jamuna.']]
const photos=[['photo-02.webp','That smile.'],['photo-03.webp','Pure joy.'],['photo-04.webp','Colour suits you.'],['photo-05.webp','In the soft sunlight.'],['photo-06.webp','A favourite smile.'],['photo-07.webp','Soft and bright.'],['photo-08.webp','Among the green.'],['photo-09.webp','A beautiful day.']]
const wishes=[['No. 01','Calm mornings','May your days begin gently — unhurried, warm, and quiet in the best way, like the first sip of green tea while the mist lifts from the hills.'],['No. 02','High, kind paths','May every road you take this year lead somewhere beautiful — and may the view always be worth the climb.'],['No. 03','Light, returned','You give so much warmth to the people around you. May this year give it all back to you, many times over.']]

export default function App(){
  const [open,setOpen]=useState(false); const [pill,setPill]=useState(true); const [blown,setBlown]=useState(false); const [tap,setTap]=useState(-1)
  useEffect(()=>{ history.scrollRestoration='manual'; scrollTo(0,0) },[])
  useEffect(()=>{ if(!open) return; scrollTo(0,0)
    let lenis:Lenis|undefined
    let io:IntersectionObserver|undefined
    if(!reduced()){ lenis=new Lenis({lerp:.09}); const raf=(t:number)=>{lenis!.raf(t);requestAnimationFrame(raf)}; requestAnimationFrame(raf)
      io=new IntersectionObserver(es=>{ es.filter(e=>e.isIntersecting).forEach((e,i)=>{ const el=e.target as HTMLElement
        el.style.transitionDelay=`${Math.min(i,5)*110}ms`; el.classList.add('in'); io!.unobserve(el)
        setTimeout(()=>{el.style.transitionDelay=''},1500) }) },{threshold:.12,rootMargin:'0px 0px -8% 0px'})
      document.querySelectorAll<HTMLElement>('.reveal').forEach(el=>{ if(el.getBoundingClientRect().top>innerHeight*.92){el.classList.add('pre'); io!.observe(el)} }) }
    const on=()=>setPill(scrollY<innerHeight*.55 && scrollY<document.body.scrollHeight-innerHeight*1.4)
    addEventListener('scroll',on,{passive:true}); on()
    return ()=>{lenis?.destroy(); io?.disconnect(); removeEventListener('scroll',on)} },[open])

  if(!open) return <main className="relative min-h-[100svh] grid place-items-center px-5 py-10 overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,#123524_0%,#0b2a1d_45%,#071a12_100%)]">
    <div aria-hidden className="stars twinkle absolute inset-0"/>
    <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vmin] h-[80vmin] rounded-full bg-champagne/10 blur-3xl" style={{animation:'glowPulse 5s ease-in-out infinite'}}/>
    <div className="gate-in relative text-center max-w-md w-full">
      <p className="tracking-[.5em] text-[11px] text-champagne">28 · 12 · 1998</p>
      <h1 className="text-5xl md:text-6xl mt-5 font-medium leading-[1.05]">A little story,<br/><em className="foil not-italic font-semibold">sealed with love</em></h1>
      <p className="mt-4 text-cream/75 font-light">For Nawsin Apu — on her day.</p>
      <button onClick={()=>setOpen(true)} aria-label="Tap to open" className="mt-10 mx-auto block w-80 max-w-full aspect-[16/10] rounded-2xl relative shadow-[0_40px_90px_rgba(0,0,0,.65)] active:scale-95 transition border border-champagne/50 bg-gradient-to-br from-[#1d4a34] via-[#123524] to-[#0b2a1d]" style={{animation:'floaty 4s ease-in-out infinite'}}>
        <span className="absolute inset-2 rounded-xl border border-champagne/30 pointer-events-none"/>
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-cream/15 to-transparent" style={{clipPath:'polygon(0 0,100% 0,50% 100%)'}}/>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full grid place-items-center text-3xl text-night shadow-[0_0_35px_rgba(216,181,109,.55)] bg-[radial-gradient(circle_at_35%_30%,#f3dfae,#d8b56d_55%,#a97f3d)]">✿</span>
        <span className="absolute bottom-4 inset-x-0 text-champagne tracking-[.35em] text-[11px]">FOR YOU · HAPPY BIRTHDAY</span></button>
      <p className="mt-9 inline-block bg-gradient-to-r from-[#a97f3d] via-champagne to-[#a97f3d] text-night font-medium px-7 py-3.5 rounded-full tracking-[.25em] text-xs" style={{animation:'tapPulse 1.9s ease-in-out infinite'}}>👆 TAP THE ENVELOPE TO OPEN</p>
    </div></main>

  return <main className="relative z-[2]"><Bg/><Floaters/>
    {pill&&<button onClick={()=>scrollTo({top:innerHeight,behavior:'smooth'})} className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 glass text-cream px-6 py-3.5 rounded-full text-sm tracking-wide">Scroll down · There’s more below ↓</button>}

    {/* HERO — full bleed */}
    <section className="relative min-h-[100svh] overflow-hidden">
      <img src={PHOTOS['photo-01.webp']} alt="Watercolor painting of misty green mountains at sunrise, framed by tea leaves" className="kenburns absolute inset-0 w-full h-full object-cover"/>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-night/55 via-transparent to-night"/>
      <div className="relative z-10 min-h-[100svh] flex flex-col justify-end items-center text-center px-5 pb-24 pt-16">
        <p className="hero-in tracking-[.45em] text-[11px] text-champagne">CHAPTER ONE · SHE ARRIVES</p>
        <p className="hero-in mt-4 tracking-[.3em] text-xs text-cream/85" style={{animationDelay:'.15s'}}>MONDAY · 28 DECEMBER 1998</p>
        <h1 className="hero-in text-5xl md:text-7xl font-medium leading-[1.05] mt-4 max-w-3xl" style={{animationDelay:'.3s'}}>On this day, a little more <em className="foil not-italic font-semibold">light</em> entered the world.</h1>
        <h2 className="hero-in serif italic text-3xl md:text-5xl text-champagne mt-5" style={{animationDelay:'.48s'}}>Happy Birthday, Nawsin Apu</h2>
        <p className="hero-in mt-5 text-base md:text-lg text-cream/85 font-light max-w-xl leading-relaxed" style={{animationDelay:'.62s'}}>Some people make the world softer just by being in it — you are one of them, Apu.</p>
      </div></section>

    <section className="relative px-5 py-24 max-w-5xl mx-auto">
      <Chapter num="02" n="Chapter Two" title="The day you arrived" line="On Monday, 28 December 1998, Rajshahi woke to a clear Ramadan morning. The winter air was gentle, the sky was open, and somewhere in that quiet light, Nawsin Tasnim Rahman began her story."/>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {details.map(([k,v,d],i)=><article key={k} onClick={()=>setTap(tap===i?-1:i)} className={`reveal card glass cursor-pointer rounded-3xl p-7 ${tap===i?'tapped':''}`}>
          <p className="tracking-[.3em] text-[11px] text-champagne uppercase">{k}</p>
          <h3 className="text-4xl mt-3 font-semibold">{v}</h3>
          <p className="mt-3 text-cream/80 font-light leading-relaxed">{d}</p></article>)}
      </div><Cue>And that morning, the papers had something to say</Cue></section>

    <section className="relative px-5 py-24 max-w-3xl mx-auto">
      <Chapter num="03" n="Chapter Three" title="The morning paper" line="All the news worth keeping, printed with love."/>
      <article className="reveal paper rounded-md p-7 md:p-12 rotate-[-.4deg]">
        <h3 className="text-center text-5xl md:text-6xl font-bold border-b-4 border-double border-[#2e2a1e] pb-4">The Rajshahi Morning</h3>
        <p className="flex flex-wrap justify-between gap-2 text-[11px] md:text-xs tracking-widest uppercase py-3 border-b border-[#cbbd93]"><span>Monday, 28 December 1998</span><span>Rajshahi, Bangladesh</span><span>Birthday Edition</span></p>
        <h4 className="text-center text-5xl md:text-6xl font-semibold my-7 leading-[1.02]">Someone Special Was Born Today</h4>
        <p className="text-center serif italic text-xl">A clear Ramadan morning, a brightening moon, and one small arrival who would make the world softer.</p>
        <div className="mt-7 space-y-4 leading-loose text-[17px] font-light">
          <p className="dropcap"><strong className="font-medium">Nawsin Tasnim Rahman</strong> arrived in Rajshahi on Monday, 28 December 1998, beneath a clear winter sky. Dawn began at 12.9°C, the sun rose at 6:47 AM, and by afternoon the day had warmed to 24.4°C.</p>
          <p>Above the city, a waxing gibbous moon was 73% lit and still growing. Across the world, “I’m Your Angel” stood at No. 1. In Bangladesh — home to about 127 million people — it was the year of the Bangabandhu Bridge, a year of new connections and roads opening.</p>
          <p>No headline could have known what the years would bring: the warmth, the laughter, the calm presence, and the way one person can make ordinary days feel cared for. But today, twenty-eight years and 10,227 days later, the record can finally be set right.</p>
          <blockquote className="serif text-center italic text-2xl py-2">“The city did not know it yet, but it had just become a little brighter.”</blockquote>
          <p className="text-center text-sm">Capricorn beneath a 73% moon — no photograph could hold the whole sky.</p></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#cbbd93] text-sm font-light">
          {[['Weather','Clear and calm, 12.9°C at dawn to 24.4°C by afternoon.'],['Sky','Sunrise 6:47 AM, sunset 5:26 PM, moon 73% lit.'],['Music','“I’m Your Angel” was the No. 1 song.'],['Today','28 years, 10,227 days, and still becoming more herself.']].map(([k,v])=><div key={k}><strong className="tracking-[.25em] uppercase text-[11px] font-medium">{k}</strong><p className="mt-1.5">{v}</p></div>)}
        </div></article>
      <Cue>Twenty-eight years on, let us count the light</Cue></section>

    <section className="relative px-5 py-24 text-center overflow-hidden bg-[radial-gradient(90%_120%_at_50%_0%,#123524,#071a12_75%)]">
      <div aria-hidden className="stars twinkle absolute inset-0"/>
      <div className="relative">
      <p className="tracking-[.45em] text-[11px] text-champagne">CHAPTER FOUR · THE COUNTING</p>
      <div className="grid grid-cols-3 gap-3 md:gap-6 max-w-3xl mx-auto mt-12">
        {[[28,'Years of light'],[10227,'Days, and counting'],[1998,'The year it began']].map(([v,l])=><div key={l as string} className="glass rounded-3xl px-2 py-7 md:py-9">
          <p className="serif foil text-5xl md:text-7xl font-semibold"><Count to={v as number} format={v===1998?(x:number)=>String(Math.round(x)):undefined}/></p>
          <p className="tracking-[.25em] text-[10px] md:text-xs mt-3 uppercase text-cream/75">{l}</p></div>)}
      </div>
      <p className="serif mt-12 italic text-2xl text-cream/90">And every one of those days, a little brighter.</p>
      </div></section>

    <section className="relative px-5 py-24 max-w-2xl mx-auto">
      <Chapter num="05" n="Chapter Five" title="A few of our favourite smiles" line="Little moments, kept close — because today is for celebrating you. Scroll slowly; they arrive one by one."/>
      <div className="space-y-20">{photos.map(([src,cap],i)=><figure key={src} className="reveal photo-reveal">
        <div className="frame" style={{transform:`rotate(${i%2?0.7:-0.7}deg)`}}><img src={PHOTOS[src]} alt={`Nawsin Apu — ${cap}`} loading="lazy"/></div>
        <figcaption className="serif text-center italic text-2xl mt-5 text-champagne">{cap}</figcaption></figure>)}</div>
      <Cue>With those smiles in mind, three small wishes</Cue></section>

    <section className="relative px-5 py-24 max-w-5xl mx-auto">
      <Chapter num="06" n="Chapter Six" title="Three small wishes for you" line="For the year that begins today."/>
      <div className="grid md:grid-cols-3 gap-5">{wishes.map(([n,t,d])=><article key={n} className="reveal card glass rounded-3xl p-8 text-center">
        <p className="serif foil text-4xl font-semibold">{n.replace('No. ','')}</p>
        <div className="rule mt-4"><i/></div>
        <h3 className="text-3xl mt-4 font-semibold">{t}</h3>
        <p className="mt-3 text-cream/80 font-light leading-loose">{d}</p></article>)}</div>
      <Cue>Words can only go so far — so here is a film</Cue></section>

    <section className="relative px-5 py-24 max-w-3xl mx-auto text-center">
      <Chapter num="07" n="Chapter Seven" title="A film made for you" line="After these words, a little film is waiting — made to be watched slowly, with a smile."/>
      <div className="reveal glass rounded-[2rem] p-8 md:p-12 relative overflow-hidden">
        <div aria-hidden className="stars absolute inset-0 opacity-70"/>
        <div className="relative">
        <p className="tracking-[.4em] text-champagne text-xs">28 · 12 · 1998</p>
        {YOUTUBE_VIDEO_URL
          ? <div className="aspect-video mt-7"><iframe className="w-full h-full rounded-2xl border border-champagne/40" src={YOUTUBE_VIDEO_URL} title="Your birthday film" allowFullScreen/></div>
          : <><div className="mx-auto my-9 w-24 h-24 rounded-full grid place-items-center text-4xl text-night bg-[radial-gradient(circle_at_35%_30%,#f3dfae,#d8b56d_55%,#a97f3d)] shadow-[0_0_50px_rgba(216,181,109,.5)]" style={{animation:'tapPulse 2.4s ease-in-out infinite'}}>▶</div>
            <h3 className="text-4xl font-semibold">Your birthday film</h3>
            <p className="mt-3 text-cream/80 font-light leading-relaxed">It will appear here soon, wrapped in light and made only for you.</p></>}
        <p className="serif mt-7 italic text-xl text-cream/75">A keepsake for today — and for every birthday after.</p>
        </div></div>
      <Cue>And now, the sweetest part</Cue></section>

    <section className="relative px-5 py-28 text-center max-w-2xl mx-auto overflow-hidden">
      <div aria-hidden className="stars twinkle absolute inset-0"/>
      {blown&&<div aria-hidden className="absolute inset-x-0 top-0 h-full pointer-events-none overflow-hidden">
        {Array.from({length:42}).map((_,i)=><span key={i} className="confetti" style={{left:`${(i*23)%100}%`,background:['#d8b56d','#f5eedd','#9db8a4','#e8cd8f'][i%4],animationDuration:`${2.6+(i%5)*.5}s`,animationDelay:`${(i%9)*.18}s`}}/>)}</div>}
      <div className="relative">
      <Chapter num="✿" n="Final Chapter" title="Now, make a wish" line="Close your eyes, wish for something lovely — then tap the cake to blow out the candles."/>
      <button onClick={()=>setBlown(!blown)} aria-label="Make a wish and blow" className="reveal mx-auto block active:scale-95 transition">
        <div className="flex justify-center gap-6 text-4xl h-12">{[0,1,2,3,4].map(i=><span key={i} style={{animation:blown?'none':`flicker 1s ${i*.15}s ease-in-out infinite`,opacity:blown?.25:1,filter:blown?'none':'drop-shadow(0 0 12px rgba(232,205,143,.9))'}}>🕯️</span>)}</div>
        <div className="text-[120px] leading-none" style={{filter:'drop-shadow(0 24px 50px rgba(0,0,0,.6))'}}>🎂</div></button>
      <p className="mt-5 tracking-[.35em] text-xs text-champagne">{blown?'YOUR WISH IS ON ITS WAY ✿':'MAKE A WISH & BLOW'}</p>
      <h2 className="reveal text-6xl md:text-7xl mt-24 font-medium leading-[1.05]">Happy Birthday,<br/><span className="foil font-semibold">Nawsin Apu.</span></h2>
      <p className="reveal mt-7 text-lg text-cream/85 font-light leading-loose">May this year hold you gently — good health, quiet happiness, and people who love you the way you deserve to be loved. Today, and every day after.</p>
      <div className="rule mt-12"><i/></div>
      <p className="reveal serif mt-8 text-4xl italic text-champagne">With lots of love</p>
      <p className="mt-16 tracking-[.4em] text-[11px] text-cream/50">28 DECEMBER 1998 · HAPPY BIRTHDAY</p>
      </div></section>
  </main>
}

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { YOUTUBE_VIDEO_URL } from './config'
import { PHOTOS } from './photos'
gsap.registerPlugin(ScrollTrigger)
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Bg(){ const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{ if(reduced()||!ref.current) return
    let raf=0, dead=false, r:any
    import('three').then(THREE=>{ if(dead||!ref.current) return; r=new THREE.WebGLRenderer({canvas:ref.current,alpha:true,antialias:false})
    r.setPixelRatio(Math.min(devicePixelRatio,1.5)); r.setSize(innerWidth,innerHeight)
    const s=new THREE.Scene(); const c=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100); c.position.z=8
    const n=innerWidth<640?350:800, pos=new Float32Array(n*3)
    for(let i=0;i<n*3;i++) pos[i]=(Math.random()-.5)*18
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3))
    const p=new THREE.Points(g,new THREE.PointsMaterial({color:0xb08a3c,size:.045,transparent:true,opacity:.35})); s.add(p)
    const tick=()=>{ p.rotation.y+=.0006; p.position.y=scrollY*-.0006; r.render(s,c); raf=requestAnimationFrame(tick) }; tick()
    })
    return ()=>{dead=true;cancelAnimationFrame(raf); r?.dispose()} },[])
  return <canvas ref={ref} className="fixed inset-0 -z-10 opacity-60 pointer-events-none" aria-hidden/> }

function Count({to,format=(v:number)=>Math.round(v).toLocaleString()}:{to:number,format?:(v:number)=>string}){
  const ref=useRef<HTMLSpanElement>(null)
  useEffect(()=>{ const el=ref.current!; if(reduced()||!('IntersectionObserver' in window)){el.textContent=format(to);return}
    el.textContent=format(0); let tween:gsap.core.Tween|undefined
    const io=new IntersectionObserver(es=>{ if(!es[0].isIntersecting) return; io.disconnect()
      const o={v:0}; tween=gsap.to(o,{v:to,duration:1.9,ease:'power3.out',onUpdate:()=>el.textContent=format(o.v),onComplete:()=>el.textContent=format(to)}) },{threshold:.35})
    io.observe(el); return ()=>{io.disconnect(); tween?.kill()} },[to])
  return <span ref={ref}>{format(to)}</span> }

function Floaters(){ return <div aria-hidden className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
  {['🍃','♡','🍃','✿','♡','🍃'].map((c,i)=><span key={i} className="floater" style={{left:`${8+i*16}%`,animationDelay:`${i*2.7}s`,animationDuration:`${15+i*2}s`,fontSize:i%2?18:22}}>{c}</span>)}
</div> }

const Chapter=({n,title,line}:{n:string,title:string,line:string})=>
  <div className="reveal text-center mb-10"><p className="tracking-[.3em] text-xs text-gold uppercase">{n}</p>
  <h2 className="text-4xl md:text-5xl mt-3 text-forest">{title}</h2><p className="mt-4 text-[#3a5546] text-lg max-w-xl mx-auto leading-relaxed">{line}</p></div>
const Cue=({children}:{children:string})=><div className="reveal text-center mt-14 text-sage italic"><span className="bridge-line"/><p>{children} ↓</p></div>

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
        setTimeout(()=>{el.style.transitionDelay=''},1400) }) },{threshold:.12,rootMargin:'0px 0px -8% 0px'})
      document.querySelectorAll<HTMLElement>('.reveal').forEach(el=>{ if(el.getBoundingClientRect().top>innerHeight*.92){el.classList.add('pre'); io!.observe(el)} }) }
    const on=()=>setPill(scrollY<innerHeight*.55 && scrollY<document.body.scrollHeight-innerHeight*1.4)
    addEventListener('scroll',on,{passive:true}); on()
    return ()=>{lenis?.destroy(); io?.disconnect(); removeEventListener('scroll',on)} },[open])

  if(!open) return <main className="min-h-screen grid place-items-center px-5 bg-gradient-to-b from-[#eef3e4] to-cream">
    <div className="gate-in text-center max-w-md w-full border-4 border-double border-gold/60 rounded-3xl p-8 bg-white/70 shadow-2xl">
      <p className="tracking-[.35em] text-xs text-gold">28 DECEMBER 1998</p>
      <h1 className="text-4xl mt-4">A little surprise<br/>for <em>Nawsin Apu</em></h1>
      <p className="mt-3 text-[#3a5546]">Something small, made with love, for your day.</p>
      <button onClick={()=>setOpen(true)} aria-label="Tap to open" className="mt-8 mx-auto block w-72 max-w-full aspect-[16/10] rounded-xl bg-gradient-to-br from-sage to-forest relative shadow-xl active:scale-95 transition" style={{animation:'floaty 3s ease-in-out infinite'}}>
        <span className="absolute inset-x-0 top-0 h-1/2 bg-white/15" style={{clipPath:'polygon(0 0,100% 0,50% 100%)'}}/>
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gold text-cream grid place-items-center text-2xl">✿</span>
        <span className="absolute bottom-3 inset-x-0 text-cream tracking-widest text-sm">FOR YOU · HAPPY BIRTHDAY</span></button>
      <p className="mt-6 inline-block bg-gold text-cream px-6 py-3 rounded-full tracking-[.2em] text-sm shadow-lg" style={{animation:'tapPulse 1.8s ease-in-out infinite'}}>👆 TAP THE ENVELOPE TO OPEN</p></div></main>

  return <main className="relative"><Bg/><Floaters/>
    {pill&&<button onClick={()=>scrollTo({top:innerHeight,behavior:'smooth'})} className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-forest text-cream px-5 py-3 rounded-full shadow-xl text-sm">Scroll down · There’s more below ↓</button>}

    <section className="min-h-[100svh] grid place-items-center px-5 py-10 text-center">
      <div className="w-full max-w-3xl"><p className="hero-in tracking-[.3em] text-xs text-gold">CHAPTER ONE · SHE ARRIVES</p>
      <div className="hero-in mt-4 mx-auto w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden" style={{animationDelay:'.12s'}}>
        <img src={PHOTOS['photo-01.webp']} alt="Watercolor painting of misty green mountains at sunrise, framed by tea leaves" className="kenburns w-full h-[34svh] md:h-[40svh] object-cover"/></div>
      <p className="hero-in mt-5 text-sage tracking-widest text-sm" style={{animationDelay:'.24s'}}>MONDAY · 28 DECEMBER 1998</p>
      <h1 className="hero-in text-4xl md:text-6xl leading-tight mt-2" style={{animationDelay:'.36s'}}>On this day, a little more light entered the world.</h1>
      <h2 className="hero-in text-3xl md:text-5xl text-gold mt-4" style={{animationDelay:'.5s'}}>Happy Birthday, Nawsin Apu</h2>
      <p className="hero-in mt-4 text-base md:text-lg text-[#3a5546] max-w-xl mx-auto leading-relaxed" style={{animationDelay:'.62s'}}>Some people make the world softer just by being in it — you are one of them, Apu.</p>
      </div></section>

    <section className="px-5 py-20 max-w-5xl mx-auto">
      <Chapter n="Chapter Two" title="The day you arrived" line="On Monday, 28 December 1998, Rajshahi woke to a clear Ramadan morning. The winter air was gentle, the sky was open, and somewhere in that quiet light, Nawsin Tasnim Rahman began her story."/>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {details.map(([k,v,d],i)=><article key={k} onClick={()=>setTap(tap===i?-1:i)} className={`reveal card cursor-pointer bg-white rounded-3xl p-7 shadow-lg border border-gold/20 ${tap===i?'tapped':''}`}>
          <p className="tracking-[.25em] text-xs text-gold uppercase">{k}</p><h3 className="text-3xl mt-3 text-forest">{v}</h3><p className="mt-3 text-[#3a5546] leading-relaxed">{d}</p></article>)}
      </div><Cue>And that morning, the papers had something to say</Cue></section>

    <section className="px-5 py-20 max-w-3xl mx-auto">
      <Chapter n="Chapter Three" title="The morning paper" line="All the news worth keeping, printed with love."/>
      <article className="reveal bg-[#fffdf5] border border-[#d8c9a3] shadow-2xl p-7 md:p-12 text-[#2b2b22]">
        <h3 className="text-center text-4xl md:text-5xl border-b-4 border-double border-[#2b2b22] pb-4">The Rajshahi Morning</h3>
        <p className="flex justify-between text-xs md:text-sm py-3 border-b border-[#d8c9a3]"><span>Monday, 28 December 1998</span><span>Rajshahi, Bangladesh</span><span>Birthday Edition</span></p>
        <h4 className="text-center text-4xl md:text-5xl my-6">Someone Special Was Born Today</h4>
        <p className="text-center italic text-lg">A clear Ramadan morning, a brightening moon, and one small arrival who would make the world softer.</p>
        <div className="mt-6 space-y-4 leading-loose text-[17px]">
          <p><strong>Nawsin Tasnim Rahman</strong> arrived in Rajshahi on Monday, 28 December 1998, beneath a clear winter sky. Dawn began at 12.9°C, the sun rose at 6:47 AM, and by afternoon the day had warmed to 24.4°C.</p>
          <p>Above the city, a waxing gibbous moon was 73% lit and still growing. Across the world, “I’m Your Angel” stood at No. 1. In Bangladesh — home to about 127 million people — it was the year of the Bangabandhu Bridge, a year of new connections and roads opening.</p>
          <p>No headline could have known what the years would bring: the warmth, the laughter, the calm presence, and the way one person can make ordinary days feel cared for. But today, twenty-eight years and 10,227 days later, the record can finally be set right.</p>
          <blockquote className="text-center italic text-xl py-2">“The city did not know it yet, but it had just become a little brighter.”</blockquote>
          <p className="text-center text-sm">Capricorn beneath a 73% moon — no photograph could hold the whole sky.</p></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#d8c9a3] text-sm">
          {[['Weather','Clear and calm, 12.9°C at dawn to 24.4°C by afternoon.'],['Sky','Sunrise 6:47 AM, sunset 5:26 PM, moon 73% lit.'],['Music','“I’m Your Angel” was the No. 1 song.'],['Today','28 years, 10,227 days, and still becoming more herself.']].map(([k,v])=><div key={k}><strong className="tracking-widest uppercase text-xs">{k}</strong><p className="mt-1">{v}</p></div>)}
        </div></article>
      <Cue>Twenty-eight years on, let us count the light</Cue></section>

    <section className="px-5 py-20 bg-forest text-cream text-center">
      <p className="tracking-[.3em] text-xs text-gold">CHAPTER FOUR · THE COUNTING</p>
      <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto mt-10">
        {[[28,'Years of light'],[10227,'Days, and counting'],[1998,'The year it began']].map(([v,l])=><div key={l as string} className="card"><p className="text-4xl md:text-6xl"><Count to={v as number} format={v===1998?(x:number)=>String(Math.round(x)):undefined}/></p><p className="tracking-widest text-xs mt-2 uppercase opacity-80">{l}</p></div>)}
      </div><p className="mt-10 italic text-cream/90">And every one of those days, a little brighter.</p></section>

    <section className="px-5 py-20 max-w-2xl mx-auto">
      <Chapter n="Chapter Five" title="A few of our favourite smiles" line="Little moments, kept close — because today is for celebrating you. Scroll slowly; they arrive one by one."/>
      <div className="space-y-16">{photos.map(([src,cap])=><figure key={src} className="reveal photo-reveal">
        <img src={PHOTOS[src]} alt={`Nawsin Apu — ${cap}`} loading="lazy" className="w-full rounded-3xl shadow-2xl"/>
        <figcaption className="text-center italic text-xl mt-4 text-forest">{cap}</figcaption></figure>)}</div>
      <Cue>With those smiles in mind, three small wishes</Cue></section>

    <section className="px-5 py-20 max-w-5xl mx-auto">
      <Chapter n="Chapter Six" title="Three small wishes for you" line="For the year that begins today."/>
      <div className="grid md:grid-cols-3 gap-5">{wishes.map(([n,t,d])=><article key={n} className="reveal card bg-white rounded-3xl p-8 shadow-lg border border-gold/20">
        <p className="text-gold tracking-widest text-sm">{n}</p><h3 className="text-3xl mt-3">{t}</h3><p className="mt-3 text-[#3a5546] leading-loose">{d}</p></article>)}</div>
      <Cue>Words can only go so far — so here is a film</Cue></section>

    <section className="px-5 py-20 max-w-3xl mx-auto text-center">
      <Chapter n="Chapter Seven" title="A film made for you" line="After these words, a little film is waiting — made to be watched slowly, with a smile."/>
      <div className="reveal bg-forest text-cream rounded-3xl p-8 shadow-2xl">
        <p className="tracking-widest text-gold text-sm">28 · 12 · 1998</p>
        {YOUTUBE_VIDEO_URL
          ? <div className="aspect-video mt-6"><iframe className="w-full h-full rounded-2xl" src={YOUTUBE_VIDEO_URL} title="Your birthday film" allowFullScreen/></div>
          : <><div className="text-7xl my-8">▶</div><h3 className="text-3xl">Your birthday film</h3>
            <p className="mt-3 text-cream/85 leading-relaxed">It will appear here soon, wrapped in light and made only for you.</p></>}
        <p className="mt-6 italic text-cream/80">A keepsake for today — and for every birthday after.</p></div>
      <Cue>And now, the sweetest part</Cue></section>

    <section className="px-5 py-24 text-center max-w-2xl mx-auto">
      <Chapter n="Final Chapter" title="Now, make a wish" line="Close your eyes, wish for something lovely — then tap the cake to blow out the candles."/>
      <button onClick={()=>setBlown(!blown)} aria-label="Make a wish and blow" className="reveal mx-auto block active:scale-95 transition">
        <div className="flex justify-center gap-6 text-4xl h-12">{[0,1,2,3,4].map(i=><span key={i} style={{animation:blown?'none':`flicker 1s ${i*.15}s ease-in-out infinite`,opacity:blown?.25:1}}>🕯️</span>)}</div>
        <div className="text-[120px] leading-none">🎂</div></button>
      <p className="mt-4 tracking-widest text-sm text-gold">{blown?'YOUR WISH IS ON ITS WAY ✿':'MAKE A WISH & BLOW'}</p>
      <h2 className="reveal text-5xl md:text-6xl mt-20 leading-tight">Happy Birthday,<br/>Nawsin Apu.</h2>
      <p className="reveal mt-6 text-lg text-[#3a5546] leading-loose">May this year hold you gently — good health, quiet happiness, and people who love you the way you deserve to be loved. Today, and every day after.</p>
      <p className="reveal mt-10 text-3xl italic text-gold">With lots of love</p>
      <p className="mt-14 tracking-[.3em] text-xs text-sage">28 DECEMBER 1998 · HAPPY BIRTHDAY</p></section>
  </main>
}

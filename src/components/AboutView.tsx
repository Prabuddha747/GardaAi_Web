import React from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Play } from 'lucide-react';
import { ABOUT_CHAPTERS, ASSETS, TEAM_MEMBERS, VIDEOS } from '../data/academyData';
import { VideoItem } from '../types';
import { Arrow, C, Count, Typed, ChapterLabel, Note, Photo, Sheet, Squiggle, Wrap } from './ui';

interface AboutViewProps {
  onNavigateToLearn: () => void;
  onOpenVideo: (video: VideoItem) => void;
  onOpenReadStory: () => void;
}

const STATS = [
  ['5,000+', 'Learners'],
  ['100+', 'Workshops'],
  ['35+', 'Partner Schools'],
];

const METHOD = [
  ['Simple concept', '/images/about_simple_concept.jpg', 'center 28%', 1],
  ['Live demonstration', '/images/about_live_demo.jpg', 'center 42%', 1],
  ['Hands-on practice', '/images/about_hands_on.jpg', 'center 38%', 1],
  ['Real-life application', ASSETS.iitPatnaWorkshop, 'top', 1.35],
] as const;

/** Scrapbook stagger per card, desktop only — rotation + vertical offset, card 02 slightly raised/prominent. */
const METHOD_STAGGER = [
  'lg:translate-y-[25px] lg:-rotate-2',
  'lg:-translate-y-[15px] lg:rotate-1 lg:scale-105 lg:z-10',
  'lg:translate-y-[5px] lg:-rotate-1',
  'lg:translate-y-[25px] lg:rotate-2',
];

/** "Ek problem jo khud feel hui." story heading — split from the text below so the image can sit between them on mobile. */
const OriginHeading: React.FC = () => (
  <div>
    <ChapterLabel>THE WORKSHOP</ChapterLabel>
    <h2 className="hl-serif text-[clamp(36px,4vw,56px)] mt-3">Ek problem jo<br />khud feel hui.</h2>
    <Squiggle w={130} className="mt-1 mx-auto lg:mx-0" />
  </div>
);

const OriginText: React.FC = () => (
  <div>
    <p className="mt-6 lg:mt-0 text-lg text-stone-700 max-w-sm mx-auto lg:mx-0 leading-snug">
      Hindi-medium background se nikal kar samjha gaya — problem ability ki nahi, access aur language ki hai.
    </p>
    <p className="mt-4 text-lg text-stone-900 max-w-sm mx-auto lg:mx-0 leading-snug">
      <strong>Start yahi se hua:</strong> <em>people ke liye.</em>
    </p>
    <Note className="mt-6 text-lg" rot={6}>Same Soil<br />Bigger Dreams</Note>
  </div>
);

/** Small hand-drawn accent strokes for a photo corner. */
const CornerMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={`pointer-events-none ${className}`} width="28" height="24" viewBox="0 0 28 24" fill="none" aria-hidden="true">
    <path d="M4 20 L9 10M12 22 L16 9M20 20 L23 11" stroke={C.orange} strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

interface CommunityVideo { src: string; poster?: string; caption: string }

const COMMUNITY_VIDEOS: CommunityVideo[] = [
  { src: '/videos/gec_bihar.mp4', caption: 'GEC Siwan — Real classrooms. Real questions. Real progress.' },
  { src: '/videos/iit_patna_recap.mp4', poster: '/images/iitp/iit_patna_recap_poster.jpg', caption: 'IIT Patna workshop — recap.' },
  { src: '/videos/pitch_day_story.mp4', caption: 'How it all got started.' },
];

/** Coverflow-style video carousel: center card active, neighbours peek on each side. Pure CSS transforms, no carousel library. */
const VideoCoverflow: React.FC = () => {
  const [active, setActive] = React.useState(Math.floor(COMMUNITY_VIDEOS.length / 2));
  const [durations, setDurations] = React.useState<Record<number, string>>({});
  const videoRefs = React.useRef<(HTMLVideoElement | null)[]>([]);
  const dragStartX = React.useRef<number | null>(null);

  React.useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) v.play().catch(() => {});
      else v.pause();
    });
  }, [active]);

  const go = (i: number) => setActive((i + COMMUNITY_VIDEOS.length) % COMMUNITY_VIDEOS.length);

  const onPointerUp = (endX: number) => {
    if (dragStartX.current === null) return;
    const dx = endX - dragStartX.current;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
    dragStartX.current = null;
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

  return (
    <div>
      <div
        className="relative h-[420px] flex items-center justify-center outline-none"
        style={{ perspective: 1200 }}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Community videos"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(active + 1);
          if (e.key === 'ArrowLeft') go(active - 1);
        }}
        onPointerDown={(e) => (dragStartX.current = e.clientX)}
        onPointerUp={(e) => onPointerUp(e.clientX)}
      >
        {COMMUNITY_VIDEOS.map((v, i) => {
          const n = COMMUNITY_VIDEOS.length;
          let offset = i - active;
          if (offset > n / 2) offset -= n;
          if (offset < -n / 2) offset += n;
          if (Math.abs(offset) > 1) return null;
          const isActive = offset === 0;
          return (
            <div
              key={v.src}
              className="coverflow-card absolute w-[230px] sm:w-[270px] h-[400px] rounded-[24px] overflow-hidden bg-black shadow-[0_20px_45px_rgba(10,15,20,0.45)] transition-all duration-500 ease-out"
              style={{
                transform: `translateX(${offset * 150}px) scale(${isActive ? 1 : 0.85}) rotateY(${offset * -15}deg)`,
                zIndex: 10 - Math.abs(offset),
                opacity: Math.abs(offset) > 1 ? 0 : 1,
                cursor: isActive ? 'default' : 'pointer',
              }}
              onClick={() => !isActive && go(i)}
            >
              <video
                ref={(el) => { videoRefs.current[i] = el; }}
                src={v.src}
                poster={v.poster}
                muted
                playsInline
                controls={isActive}
                preload={isActive ? 'auto' : 'none'}
                onEnded={() => isActive && go(active + 1)}
                onLoadedMetadata={(e) => { const dur = e.currentTarget.duration; setDurations((d) => ({ ...d, [i]: formatTime(dur) })); }}
                className="w-full h-full object-contain bg-black"
              />
              {durations[i] && <span className="absolute top-2 right-2 bg-black/60 text-white text-[11px] px-1.5 py-0.5 rounded">{durations[i]}</span>}
            </div>
          );
        })}

        {COMMUNITY_VIDEOS.length > 1 && (
          <>
            <button aria-label="Previous video" onClick={() => go(active - 1)} className="cursor-pointer absolute left-0 sm:left-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow grid place-items-center">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button aria-label="Next video" onClick={() => go(active + 1)} className="cursor-pointer absolute right-0 sm:right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow grid place-items-center">
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
      {COMMUNITY_VIDEOS.length > 1 && (
        <div className="flex justify-center gap-2 mt-3">
          {COMMUNITY_VIDEOS.map((_, i) => (
            <button key={i} aria-label={`Go to video ${i + 1}`} onClick={() => go(i)} className={`cursor-pointer w-2.5 h-2.5 rounded-full ${i === active ? 'bg-[#06323C]' : 'bg-stone-400'}`} />
          ))}
        </div>
      )}
      <p className="text-[11px] text-stone-600 mt-1.5 text-center">{COMMUNITY_VIDEOS[active].caption}</p>
    </div>
  );
};

interface StoryPhoto { src: string; caption: string }

const ORIGIN_PHOTOS: StoryPhoto[] = [
  { src: ASSETS.biharRiverbank, caption: 'Punit Gupta with students in Bihar' },
  { src: ASSETS.iitPatnaWorkshop, caption: 'AI Workshop at IIT Patna' },
  { src: ASSETS.iitPatnaGroup, caption: 'Workshop group, IIT Patna' },
  { src: ASSETS.iitPatnaGenerativeAI, caption: 'Teaching Generative AI' },
];

/** Vertical coverflow photo gallery: center photo active, neighbours peek above/below. Pure CSS transforms, no carousel library. */
const ImageCoverflow: React.FC = () => {
  const [active, setActive] = React.useState(Math.floor(ORIGIN_PHOTOS.length / 2));
  const dragStartY = React.useRef<number | null>(null);
  const wheelLock = React.useRef(false);

  const go = (i: number) => setActive((i + ORIGIN_PHOTOS.length) % ORIGIN_PHOTOS.length);

  const onPointerUp = (endY: number) => {
    if (dragStartY.current === null) return;
    const dy = endY - dragStartY.current;
    if (Math.abs(dy) > 40) go(active + (dy < 0 ? 1 : -1));
    dragStartY.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    if (wheelLock.current) return;
    wheelLock.current = true;
    go(active + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => (wheelLock.current = false), 500);
  };

  return (
    <div className="mx-auto w-fit max-w-full">
      <CornerMark className="absolute -top-2 -left-5 hidden sm:block" />
      <div
        className="relative overflow-hidden h-[320px] sm:h-[480px] lg:h-[640px] w-[88vw] max-w-[340px] sm:max-w-[440px] lg:w-[600px] lg:max-w-none mx-auto outline-none"
        style={{ perspective: 1200 }}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Origin story photos"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') go(active + 1);
          if (e.key === 'ArrowUp') go(active - 1);
        }}
        onWheel={onWheel}
        onPointerDown={(e) => (dragStartY.current = e.clientY)}
        onPointerUp={(e) => onPointerUp(e.clientY)}
      >
        {ORIGIN_PHOTOS.map((p, i) => {
          const n = ORIGIN_PHOTOS.length;
          let offset = i - active;
          if (offset > n / 2) offset -= n;
          if (offset < -n / 2) offset += n;
          if (Math.abs(offset) > 1) return null;
          const isActive = offset === 0;
          return (
            <div
              key={p.src}
              className="coverflow-card absolute inset-x-0 top-1/2 h-[220px] sm:h-[320px] lg:h-[420px] transition-all duration-500 ease-out"
              style={{
                transform: `translateY(calc(-50% + ${offset * 230}px)) scale(${isActive ? 1 : 0.88}) rotateX(${offset * -14}deg)`,
                zIndex: 10 - Math.abs(offset),
                opacity: Math.abs(offset) > 1 ? 0 : 1,
                cursor: isActive ? 'default' : 'pointer',
              }}
              onClick={() => !isActive && go(i)}
            >
              <div className="torn-frame w-full h-full">
                <div className="torn-frame-inner w-full h-full">
                  <div className="relative w-full h-full rounded-[4px] overflow-hidden">
                    <img src={p.src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-70 brightness-50" />
                    <img src={p.src} alt={p.caption} className="relative w-full h-full object-contain" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-3 mt-3">
        <button aria-label="Previous photo" onClick={() => go(active - 1)} className="cursor-pointer w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow grid place-items-center">
          <ChevronUp className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          {ORIGIN_PHOTOS.map((_, i) => (
            <button key={i} aria-label={`Go to photo ${i + 1}`} onClick={() => go(i)} className={`cursor-pointer w-2.5 h-2.5 rounded-full ${i === active ? 'bg-[#06323C]' : 'bg-stone-400'}`} />
          ))}
        </div>
        <button aria-label="Next photo" onClick={() => go(active + 1)} className="cursor-pointer w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow grid place-items-center">
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>
      <p className="text-[11px] text-stone-600 mt-2 text-center">{ORIGIN_PHOTOS[active].caption}</p>
    </div>
  );
};

export const AboutView: React.FC<AboutViewProps> = ({ onNavigateToLearn, onOpenVideo, onOpenReadStory }) => (
  <div className="bg-[#0c1a20] overflow-x-clip">
    {/* HERO */}
    <Sheet bg={C.paper} z={50} tear={1} className="pt-8 pb-24">
      <Wrap className="grid lg:grid-cols-[80px_1.05fr_1.1fr] gap-x-10 gap-y-8">
        <aside className="hidden lg:block pt-4">
          <div className="hl-serif text-[26px] leading-[1.05]">WHY<br />WE<br />EXIST</div>
          {[['01', 'Origin'], ['02', 'The Barrier'], ['03', 'The Mission']].map(([n, l]) => (
            <div key={n} className="mt-8 border-l border-stone-400 pl-3 -ml-3">
              <div className="mono-label text-[#087F8C] font-bold text-sm">{n}</div>
              <div className="text-xs text-stone-600">{l}</div>
            </div>
          ))}
        </aside>

        <div>
          <h1 className="hl-serif text-[clamp(36px,4.3vw,58px)] pt-2">
            <Typed lines={[{ t: 'Problem' }, { t: 'talent ki nahi thi.' }, { t: 'Language ki thi.', c: 'text-[#FF6500]' }]} />
          </h1>
          <p className="mt-5 text-lg text-stone-600 max-w-md leading-snug">
            Bihar ke ek chhote se gaon se nikli ek simple baat: AI tabhi sabka hoga, jab sabki language mein aayegi.
          </p>
          <Note className="mt-8 text-base" rot={-5} line={false}>Bihar<br />Always</Note>
        </div>

        <div className="relative">
          <Note className="absolute -top-2 right-0 text-lg z-10" rot={-10} line>Same Curiosity<br />A Brighter Bihar</Note>
          <div className="mono-label text-[10px] text-stone-600 flex justify-between mb-2 mt-6">
            <span>The GardaAI Story</span>
          </div>
          <div className="relative aspect-video rounded-md overflow-hidden shadow-xl border-4 border-[#101820] bg-black">
            <video className="absolute inset-0 w-full h-full object-cover" src="/videos/punit_story.mp4" controls playsInline title="The GardaAI Story" />
          </div>
          <div className="mt-5 grid sm:grid-cols-[1.2fr_1fr] gap-6 items-start">
            <div>
              <div className="relative flex justify-between">
                <span className="absolute top-[5px] left-1 right-1 h-px bg-stone-400" />
                {ABOUT_CHAPTERS.map((c, i) => (
                  <div key={c.id} className="relative text-[10px] text-stone-600 leading-tight">
                    <span className={`block w-2.5 h-2.5 rounded-full border-2 mb-1.5 ${i === 0 ? 'bg-[#087F8C] border-[#087F8C]' : 'bg-[#F3EEE2] border-stone-700'}`} />
                    <b className="font-mono block">{c.time}</b>
                    {c.title}
                  </div>
                ))}
              </div>
              <button onClick={onOpenReadStory} className="mt-5 text-sm font-semibold text-[#087F8C] hover:underline cursor-pointer inline-flex items-center gap-1">
                Read the story instead <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <blockquote className="border-l border-stone-400 pl-4 text-sm text-stone-700 leading-snug">
              <span className="font-serif text-4xl leading-none text-stone-300 float-left mr-2 -mt-1">“</span>
              Talent har jagah hai. AI education bhi har language tak pahunchni chahiye.
              <footer className="text-xs text-stone-500 mt-3 flex items-center gap-2.5">
                <span className="w-14 h-14 shrink-0 rounded-full overflow-hidden border-2 border-white shadow block relative">
                  <img src="/images/mentor.jpg" alt="Punit Gupta, Founder &amp; Mentor" loading="lazy" className="absolute max-w-none" style={{ width: '270%', left: '-158%', top: '-62%' }} />
                </span>
                <span>— Punit Gupta, Founder &amp; Mentor</span>
              </footer>
            </blockquote>
          </div>
        </div>
      </Wrap>
    </Sheet>

    {/* ORIGIN */}
    <Sheet bg={C.paper} z={40} tear={3} className="-mt-4 pt-24 pb-20">
      <Wrap className="grid lg:grid-cols-[0.75fr_1.15fr] gap-x-10 gap-y-10 items-center text-center lg:text-left">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <OriginHeading />
        </div>
        <div className="relative lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <ImageCoverflow />
        </div>
        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <OriginText />
        </div>
      </Wrap>
    </Sheet>

    {/* METHOD */}
    <Sheet bg={C.paper} z={30} tear={5} className="-mt-4 pt-24 pb-20">
      <Wrap>
        <div>
          <h2 className="hl-serif text-[clamp(28px,3.7vw,52px)] mt-3">Samjho. Dekho. Karke dekho. Apne kaam mein lagao.</h2>
          <Squiggle w={130} className="-mt-1" />
        </div>

        <div className="mt-14 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-8 lg:gap-x-10 gap-y-10 items-start">
          {METHOD.map(([label, src, pos, scale], i) => (
            <div key={label} className={`relative transition-transform duration-300 ${METHOD_STAGGER[i]}`}>
              <Photo src={src} alt={label} pos={pos} scale={scale} className="rounded-xl aspect-[4/5] lg:aspect-[4/3] lg:h-[280px] w-full">
                <span className="absolute left-2 top-2 w-9 h-9 rounded-full text-white text-sm font-mono grid place-items-center" style={{ background: C.tealDark }}>
                  0{i + 1}
                </span>
              </Photo>
              {i < 3 && <Arrow className="reveal arrow-draw hidden lg:block absolute -right-[38px] top-[45%] z-20" />}
            </div>
          ))}
        </div>
      </Wrap>
    </Sheet>

    {/* PEOPLE + PROOF */}
    <Sheet bg={C.paper} z={20} tear={2} className="-mt-4 pt-24 pb-20">
      <Wrap className="grid lg:grid-cols-[0.75fr_1.7fr_0.5fr] gap-x-8 gap-y-8">
        <div>
          <h2 className="hl-serif text-[clamp(30px,3.3vw,46px)] mt-3">Small team.<br />Growing community.</h2>
          <Squiggle w={120} className="mt-1" />
          <p className="mt-5 text-stone-600 leading-snug">A few people. A bigger purpose. From classrooms in Bihar to a growing community of curious learners.</p>
          <div className="mt-6 grid grid-cols-[110px_1fr] items-center">
            <Note className="text-xl" rot={-9}>Real<br />People<br />Real Progress</Note>
            <ul className="border-l border-stone-400 pl-5 space-y-2 text-[15px] text-stone-800">
              {TEAM_MEMBERS.map((m) => <li key={m.name} className="flex items-center gap-2.5"><img src={m.photo} alt={m.name} loading="lazy" className="w-9 h-9 rounded-full object-cover object-top border border-stone-300" />{m.name}</li>)}
            </ul>
          </div>
        </div>
        <VideoCoverflow />
        <dl className="divide-y divide-stone-400 self-start">
          {STATS.map(([n, l]) => (
            <div key={l} className="py-4 first:pt-0">
              <dt className="hl-serif text-5xl text-[#06323C]"><Count to={n} /></dt>
              <dd className="text-lg text-stone-700">{l}</dd>
            </div>
          ))}
        </dl>
      </Wrap>
    </Sheet>

    {/* FINAL CTA */}
    <section className="relative -mt-4 pt-24 text-white overflow-hidden" style={{ background: C.navy, zIndex: 10 }}>
      <img src={ASSETS.iitPatnaGroup} alt="" className="absolute right-0 top-0 h-full w-[62%] object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#071C24] via-[#071C24]/85 to-transparent" />
      <Wrap className="relative py-14 min-h-[360px]">
        <h2 className="hl-serif text-[clamp(38px,4.4vw,62px)]">AI seekho.<br />Apni language mein.</h2>
        <Squiggle w={220} className="mt-1" />
        <p className="mt-5 text-lg text-white/85 max-w-sm">Free Hinglish videos, practical ideas aur ek community jo saath seekhti hai.</p>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <button onClick={onNavigateToLearn} className="inline-flex items-center gap-2 bg-[#FF6500] hover:bg-[#e85a00] px-6 py-3 rounded-lg font-semibold cursor-pointer">
            Start Learning <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={() => onOpenVideo(VIDEOS[0])} className="text-[#7fd4dc] font-semibold text-sm hover:underline cursor-pointer inline-flex items-center gap-1">
            See GardaAI in Action <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Note className="absolute right-8 bottom-10 text-xl hidden md:block" rot={-10} color="#f3eee2">More Learners<br />A Kinder Bihar</Note>
      </Wrap>
    </section>
  </div>
);

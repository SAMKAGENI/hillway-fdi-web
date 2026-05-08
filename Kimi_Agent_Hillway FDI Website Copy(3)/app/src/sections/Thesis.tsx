import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function splitText(element: HTMLElement, _splitType = 'words, chars') {
  const text = element.innerText;
  const words = text.split(/\s+/);
  let charIndex = 0;

  element.innerHTML = '';
  const wordEls: HTMLSpanElement[] = [];

  words.forEach((word, wi) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word';
    wordSpan.style.display = 'inline-block';
    wordSpan.style.whiteSpace = 'nowrap';
    wordSpan.style.setProperty('--word-index', String(wi));

    const chars = word.split('');
    chars.forEach((char, ci) => {
      const charSpan = document.createElement('span');
      charSpan.className = 'char';
      charSpan.textContent = char;
      charSpan.style.display = 'inline-block';
      charSpan.style.setProperty('--char-index', String(charIndex + ci));
      wordSpan.appendChild(charSpan);
    });

    charIndex += chars.length;
    element.appendChild(wordSpan);

    if (wi < words.length - 1) {
      const space = document.createTextNode('\u00A0');
      element.appendChild(space);
    }

    wordEls.push(wordSpan);
  });

  return element.querySelectorAll('.char');
}

export default function Thesis() {
  const sectionRef = useRef<HTMLElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const ctaHeadlineRef = useRef<HTMLHeadingElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const textEl = textContainerRef.current;
    if (!textEl) return;

    // Split text into chars
    const chars = splitText(textEl);
    if (!chars.length) return;

    // Split into left/right groups
    const charsArr = Array.from(chars);
    charsArr.forEach((char, i) => {
      if (i < Math.ceil(charsArr.length * 0.5)) {
        char.classList.add('char--1');
      } else {
        char.classList.add('char--2');
      }
    });

    const containerPerspective = 4000;
    const inDuration = 1.75;
    const staggerAmount = 0.025;

    const tl = gsap.timeline({
      defaults: { ease: 'expo.inOut' },
      repeat: -1,
      repeatDelay: 1.5,
      onRepeat: () => {
        gsap.set(textEl, { perspective: containerPerspective });
      },
    });

    tlRef.current = tl;

    const leftChars = charsArr.filter((c) => c.classList.contains('char--1'));
    const rightChars = charsArr.filter((c) => c.classList.contains('char--2'));

    // Phase 1: Fly in from sides
    tl.fromTo(
      leftChars,
      { xPercent: -250, autoAlpha: 0, willChange: 'transform, opacity' },
      {
        xPercent: 0,
        autoAlpha: 1,
        duration: inDuration,
        ease: 'expo.inOut',
        stagger: { each: staggerAmount, from: 'start' },
      },
      0
    );

    tl.fromTo(
      rightChars,
      { xPercent: 250, autoAlpha: 0, willChange: 'transform, opacity' },
      {
        xPercent: 0,
        autoAlpha: 1,
        duration: inDuration,
        ease: 'expo.inOut',
        stagger: { each: staggerAmount, from: 'start' },
      },
      0
    );

    // Add impact label
    tl.addLabel('impact', inDuration);

    // Wobble effect
    const wobbleChars = charsArr.slice(0, 2).concat(charsArr.slice(-2));
    const wobbleCharsCenter = charsArr.slice(2, -2);

    tl.fromTo(
      wobbleChars,
      { scaleX: 1.4, scaleY: 0.7 },
      {
        scaleX: 1,
        scaleY: 1,
        ease: 'elastic.out(2)',
        duration: inDuration * 0.4,
      },
      'impact'
    );

    tl.fromTo(
      wobbleCharsCenter,
      { scaleX: 0.7, scaleY: 1.4 },
      {
        scaleX: 1,
        scaleY: 1,
        ease: 'elastic.out(2)',
        duration: inDuration * 0.4,
      },
      'impact'
    );

    // Align phase
    tl.to(
      charsArr,
      {
        xPercent: (_: number, target: Element) => {
          return target.classList.contains('char--2') ? 5 : -5;
        },
        stagger: { each: staggerAmount, from: 'center' },
        duration: inDuration * 0.5,
        ease: 'expo.inOut',
      },
      'impact'
    );

    // Hold phase
    tl.to({}, { duration: 1.25 });

    // Exit phase
    tl.to(charsArr, {
      z: -2000,
      rotationY: 180,
      autoAlpha: 0,
      duration: 0.9,
      ease: 'expo.in',
      stagger: { each: -0.015, from: 'end' },
    });

    // Footer and CTA animations
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ctaHeadlineRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 50%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        footerRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => {
      tl.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="thesis"
      className="relative bg-[#c5b8a5] py-[120px] overflow-hidden"
    >
      {/* Kinetic Typography */}
      <div className="max-w-[1280px] mx-auto px-6 mb-20">
        <div
          style={{ perspective: '4000px' }}
          className="flex items-center justify-center min-h-[200px] md:min-h-[280px]"
        >
          <div
            ref={textContainerRef}
            className="text-h2 text-[#0a0a0c] text-center font-bold uppercase"
            style={{
              fontSize: 'clamp(28px, 5vw, 64px)',
              lineHeight: 1.1,
              letterSpacing: '-0.01em',
            }}
          >
            ALIGNMENT STRATEGY INTELLIGENCE EXECUTION HILLWAY
          </div>
        </div>
      </div>

      {/* CTA Content */}
      <div className="max-w-[1280px] mx-auto px-6">
        <h2
          ref={ctaHeadlineRef}
          className="text-h2 text-[#0a0a0c] max-w-[1000px]"
        >
          The Frontier Rewards the Prepared. It Punishes the Presumptuous.
        </h2>

        <p className="text-body-lg text-[#0a0a0c]/80 mt-8 max-w-[700px]">
          You didn't build a multinational to lose margin to bureaucracy.
          Hillway Strategies exists for one reason: to ensure that capital,
          expertise, and ambition aren't consumed by the machinery of entry.
        </p>

        <div className="flex flex-wrap gap-4 mt-12">
          <button className="px-6 py-3 bg-[#0a0a0c] text-white text-label inline-block hover:bg-[#e8ff47] hover:text-[#0a0a0c] transition-none">
            Request a Sector Playbook
          </button>
          <button className="px-6 py-3 border border-[#0a0a0c] text-[#0a0a0c] text-label inline-block hover:bg-[#0a0a0c] hover:text-white transition-none">
            Schedule a Briefing with the Founder
          </button>
        </div>

        <p className="text-caption text-[#0a0a0c]/60 mt-6">
          A confidential, sector-specific intelligence brief covering regulatory
          pathways, stakeholder maps, and risk-calibrated timelines.
        </p>
      </div>

      {/* Footer */}
      <div
        ref={footerRef}
        className="max-w-[1280px] mx-auto px-6 mt-24 pt-12 border-t border-[#0a0a0c]/20"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-label text-[#0a0a0c] tracking-[0.1em] font-bold">
              HILLWAY STRATEGIES
            </span>
            <p className="text-caption text-[#0a0a0c]/60 mt-2">
              Nairobi, Kenya · Strategic Advisory for Frontier Markets
            </p>
          </div>
          <div className="flex gap-8">
            <span className="text-caption text-[#0a0a0c]/60">
              Privacy
            </span>
            <span className="text-caption text-[#0a0a0c]/60">
              Terms
            </span>
            <span className="text-caption text-[#0a0a0c]/60">
              © 2025
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

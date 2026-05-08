import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import FrontierMatrix from './FrontierMatrix';
import FrontierSphere from './FrontierSphere';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.3 });
    tl.fromTo(
      headlineRef.current,
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out' }
    )
      .fromTo(
        subRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'expo.out' },
        '-=0.7'
      )
      .fromTo(
        lineRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.8, ease: 'power3.out' },
        '-=0.5'
      )
      .fromTo(
        ctaRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' },
        '-=0.4'
      );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[100dvh] flex items-center overflow-hidden"
      style={{ background: '#0a0a0c' }}
    >
      {/* WebGL Background */}
      <FrontierMatrix />

      {/* 3D Sphere */}
      <FrontierSphere />

      {/* Content */}
      <div
        className="relative z-10 max-w-[1280px] mx-auto px-6 w-full flex items-center"
        style={{ minHeight: '100dvh' }}
      >
        <div className="w-full md:w-[55%] pt-20">
          <h1
            ref={headlineRef}
            className="text-display text-white"
            style={{
              textShadow: '0 0 40px rgba(0,0,0,0.8)',
            }}
          >
            Decoding the Frontier.
            <br />
            Accelerating Global Capital.
          </h1>

          <p
            ref={subRef}
            className="text-body-lg text-[#a1a1a1] mt-8 max-w-[540px]"
            style={{
              textShadow: '0 0 30px rgba(0,0,0,0.7)',
            }}
          >
            We are the strategic bridge for MNCs entering East Africa. Through
            deep technical intelligence and public-private alignment, Hillway
            Strategies de-risks entry into Kenya's most complex sectors.
          </p>

          <div
            ref={lineRef}
            className="w-full h-px bg-white/10 mt-10 origin-left"
          />

          <div ref={ctaRef} className="flex flex-wrap gap-4 mt-8">
            <button className="btn-lime">Request a Sector Playbook</button>
            <button className="btn-lime">Schedule a Briefing with the Founder</button>
          </div>
        </div>
      </div>
    </section>
  );
}

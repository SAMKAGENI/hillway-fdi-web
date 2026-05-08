import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Problem() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        introRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: introRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      cardsRef.current.forEach((card, i) => {
        if (!card) return;
        gsap.fromTo(
          card,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            delay: i * 0.15,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const frictionPoints = [
    {
      label: 'The 540-Day Trap',
      body: 'Environmental and social impact assessments (ESIA) that should take 90 days often stretch to 18 months without a dedicated steward. Every day of delay erodes your IRR.',
    },
    {
      label: 'The Agency Overlap',
      body: 'Multi-ministry jurisdictional friction where no single entity owns the outcome. You are passed between desks while your competitors gain ground.',
    },
    {
      label: 'Regulatory Drift',
      body: 'Policies shift mid-cycle. If you aren\'t at the table when the Bill is drafted, you\'re on the menu when it\'s enacted.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="problem"
      className="relative bg-[#0a0a0c] py-[120px]"
    >
      {/* Lime separator */}
      <div className="absolute top-0 left-0 right-0 h-px bg-[#e8ff47]/30" />

      <div className="max-w-[1280px] mx-auto px-6">
        <h2
          ref={headingRef}
          className="text-h2 text-white max-w-[1100px]"
        >
          Administrative Inertia Is Not a Bug. It's the Operating System.
        </h2>

        <div ref={introRef} className="mt-12 max-w-[800px]">
          <p className="text-body-lg text-white/90 italic">
            Every multinational that has failed in East Africa shares the same
            post-mortem: "We underestimated the friction."
          </p>
          <p className="text-body-lg text-[#a1a1a1] mt-4">
            But the friction isn't the market. It's the machinery.
          </p>
        </div>

        <div className="mt-4 mb-16">
          <h3 className="text-h3 text-[#d4af37]">
            Red Tape Doesn't Just Delay Projects. It Kills IRR.
          </h3>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {frictionPoints.map((point, i) => (
            <div
              key={point.label}
              ref={(el) => {
                if (el) cardsRef.current[i] = el;
              }}
              className="border border-white/10 p-8 bg-[#141416]/50"
            >
              <div className="text-label text-[#d4af37] mb-4">
                {String(i + 1).padStart(2, '0')}
              </div>
              <h4 className="text-h3 text-white mb-4">{point.label}</h4>
              <p className="text-body-base text-[#a1a1a1]">{point.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <p className="text-h3 text-white">
            Capital doesn't wait for committees. Neither should you.
          </p>
        </div>
      </div>
    </section>
  );
}

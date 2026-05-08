import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    num: '01',
    title: 'Intelligence',
    desc: 'Geospatial, political, and community risk mapping.',
    outcome: 'Pre-Investment Certainty',
  },
  {
    num: '02',
    title: 'Architecture',
    desc: 'Mapping the real decision-makers, not just the org chart.',
    outcome: 'Stakeholder Alignment',
  },
  {
    num: '03',
    title: 'Navigation',
    desc: 'Parallel-track permitting across EPRA, NEMA, and Treasury.',
    outcome: 'Compressed Time-to-Market',
  },
  {
    num: '04',
    title: 'Continuity',
    desc: 'Local content strategy and community Social License to Operate.',
    outcome: 'Operational Longevity',
  },
];

export default function Solution() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading animation
      gsap.fromTo(
        headingRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Steps highlight on scroll
      stepsRef.current.forEach((step, i) => {
        if (!step) return;

        const rowTexts = step.querySelectorAll('.step-text');
        const rowLine = step.querySelector('.step-line');

        // Initial state
        gsap.set(rowTexts, { color: '#a1a1a1' });
        gsap.set(rowLine, { scaleX: 0, transformOrigin: 'left center' });

        // Entry animation
        gsap.fromTo(
          step,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: i * 0.12,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: step,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );

        // Highlight animation on scroll
        ScrollTrigger.create({
          trigger: step,
          start: 'top 60%',
          end: 'bottom 40%',
          onEnter: () => {
            gsap.to(rowTexts, {
              color: '#ffffff',
              duration: 0.6,
              ease: 'power2.out',
            });
            gsap.to(rowLine, {
              scaleX: 1,
              duration: 0.8,
              ease: 'power3.out',
            });
          },
          onLeaveBack: () => {
            gsap.to(rowTexts, {
              color: '#a1a1a1',
              duration: 0.4,
              ease: 'power2.in',
            });
            gsap.to(rowLine, {
              scaleX: 0,
              duration: 0.4,
              ease: 'power2.in',
            });
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="solution"
      className="relative bg-[#0a0a0c] py-[120px] overflow-hidden"
    >
      {/* Subtle topographic map lines - decorative */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden">
        <svg width="100%" height="100%" className="absolute top-0 left-0">
          <defs>
            <pattern
              id="topo"
              x="0"
              y="0"
              width="200"
              height="200"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="100"
                cy="100"
                r="40"
                fill="none"
                stroke="white"
                strokeWidth="0.5"
              />
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="white"
                strokeWidth="0.5"
              />
              <circle
                cx="100"
                cy="100"
                r="120"
                fill="none"
                stroke="white"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo)" />
        </svg>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 relative z-10">
        <div ref={headingRef}>
          <h2 className="text-h2 text-white">
            Introducing the Regulatory Concierge.
          </h2>
          <p className="text-body-lg text-[#a1a1a1] mt-6 max-w-[700px]">
            This is not consulting. This is active project stewardship. Most
            advisory firms hand you a 200-page report and wish you luck. We
            don't exit until the license is in your hand and the ground is
            broken.
          </p>
          <p className="text-h3 text-white mt-8">
            From Site Acquisition to Final Licensing—We Own the Timeline.
          </p>
        </div>

        {/* Steps table */}
        <div className="mt-16 space-y-0">
          {steps.map((step, i) => (
            <div
              key={step.num}
              ref={(el) => {
                if (el) stepsRef.current[i] = el;
              }}
              className="group"
            >
              <div className="step-line h-px bg-[#d4af37]/50 mb-0" />
              <div className="grid grid-cols-12 gap-6 py-10 items-start">
                {/* Number */}
                <div className="col-span-2 md:col-span-1">
                  <span className="text-display text-[#d4af37] text-[48px] md:text-[64px]">
                    {step.num}
                  </span>
                </div>
                {/* Title */}
                <div className="col-span-10 md:col-span-3">
                  <h4 className="text-h3 step-text text-white">
                    {step.title}
                  </h4>
                </div>
                {/* Description */}
                <div className="col-span-12 md:col-span-5 md:col-start-5">
                  <p className="text-body-base step-text text-[#a1a1a1]">
                    {step.desc}
                  </p>
                </div>
                {/* Outcome */}
                <div className="col-span-12 md:col-span-3 text-right">
                  <span className="text-label step-text text-[#e8ff47]">
                    {step.outcome}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {/* Final line */}
          <div className="h-px bg-[#d4af37]/50" />
        </div>
      </div>
    </section>
  );
}

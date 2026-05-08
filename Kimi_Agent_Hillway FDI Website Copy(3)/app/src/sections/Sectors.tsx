import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const sectors = [
  {
    title: 'Geothermal \u0026 Renewable Energy',
    image: '/images/geothermal.jpg',
    body: 'Kenya sits on 10,000 MW of untapped baseload power. But surface rights and GDC negotiation structures have buried more projects than geology ever has. We navigate the Geothermal Resources Act to secure your PPA.',
  },
  {
    title: 'AI Data Centers \u0026 HPC',
    image: '/images/datacenter.jpg',
    body: 'Nairobi is the continent\'s compute hub. But power redundancy and the Data Protection Act (2019) frameworks are evolving. We build entry strategies that ensure you\'re ahead of the regulator, not chasing the law.',
  },
  {
    title: 'Critical Mineral Mining',
    image: '/images/minerals.jpg',
    body: 'Titanium, Niobium, and Rare Earths are the new gold. Exploration licenses are political instruments. We secure tenure by aligning technical ESG credibility with national development priorities.',
  },
];

export default function Sectors() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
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

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const img = card.querySelector('.sector-img');
        gsap.fromTo(
          card,
          { y: 80, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            delay: i * 0.2,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: cardsContainerRef.current,
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          }
        );

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.05 },
            {
              scale: 1,
              duration: 1.2,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 80%',
                toggleActions: 'play none none none',
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sectors"
      className="relative bg-[#0a0a0c] py-[120px]"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <div ref={headingRef}>
          <h2 className="text-h2 text-white">
            We Don't Chase Trends. We Decode Complexity.
          </h2>
        </div>

        <div
          ref={cardsContainerRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16"
        >
          {sectors.map((sector, i) => (
            <div
              key={sector.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="relative bg-[#141416] overflow-hidden cursor-pointer group"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                transform:
                  hoveredIndex === i ? 'scale(1.02)' : 'scale(1)',
                transition: 'transform 0.3s ease',
              }}
            >
              {/* Image */}
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={sector.image}
                  alt={sector.title}
                  className="sector-img w-full h-full object-cover"
                  style={{
                    transform:
                      hoveredIndex === i ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.6s ease',
                  }}
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-h3 text-white">{sector.title}</h3>
                  <div
                    className="flex-shrink-0 w-8 h-8 flex items-center justify-center border border-[#e8ff47] text-[#e8ff47] mt-1"
                    style={{
                      backgroundColor:
                        hoveredIndex === i ? '#e8ff47' : 'transparent',
                      color:
                        hoveredIndex === i ? '#0a0a0c' : '#e8ff47',
                      transition: 'none',
                    }}
                  >
                    <Plus size={16} />
                  </div>
                </div>
                <p
                  className="text-body-base text-[#a1a1a1] mt-4 overflow-hidden"
                  style={{
                    maxHeight: hoveredIndex === i ? '200px' : '0px',
                    opacity: hoveredIndex === i ? 1 : 0,
                    transition:
                      'max-height 0.5s ease, opacity 0.4s ease',
                  }}
                >
                  {sector.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

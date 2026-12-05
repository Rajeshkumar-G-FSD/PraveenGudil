import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, intro, align = 'left', light = false }) {
  const center = align === 'center';
  return (
    <Reveal className={`mb-12 max-w-2xl sm:mb-16 ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`eyebrow ${light ? 'text-forest-200' : ''}`}>{eyebrow}</p>}
      <h2 className={`mt-4 font-display text-4xl leading-[1.05] font-medium sm:text-5xl lg:text-6xl ${light ? 'text-white' : 'text-forest-950'}`}>
        {title}
      </h2>
      {intro && <p className={`mt-5 text-base leading-relaxed sm:text-lg ${light ? 'text-white/70' : 'text-charcoal/65'}`}>{intro}</p>}
    </Reveal>
  );
}

import { imageMeta } from '../data/helpers.js';

const BASE = import.meta.env.BASE_URL;

/**
 * Responsive <picture> with AVIF + WebP sources, lazy loading and a blurred
 * placeholder. `name` is the image file name (no extension).
 */
export default function Picture({ name, alt = '', sizes = '100vw', priority = false, className = '', imgClassName = '', ...rest }) {
  const m = imageMeta(name);
  if (!m) return null;
  const set = (fmt) => m.widths.map((w) => `${BASE}images/optimized/${name}-${w}.${fmt} ${w}w`).join(', ');
  const fallbackW = m.widths[Math.min(1, m.widths.length - 1)];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`${BASE}images/optimized/${name}-${fallbackW}.webp`}
        alt={alt}
        width={m.width}
        height={m.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        className={imgClassName}
        style={{ backgroundImage: `url(${m.lqip})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        {...rest}
      />
    </picture>
  );
}

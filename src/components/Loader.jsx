import { motion } from 'framer-motion';
import Logo from './Logo.jsx';

/** Cinematic intro: brand mark draws in, then the curtain lifts. */
export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden="true"
    >
      <div className="text-center">
        <motion.div
          className="mx-auto w-fit"
          initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Logo size={132} alt="" className="shadow-2xl shadow-black/40" />
        </motion.div>
        <motion.p
          className="mt-6 font-display text-3xl tracking-wide text-white sm:text-4xl"
          initial={{ opacity: 0, letterSpacing: '0.4em' }}
          animate={{ opacity: 1, letterSpacing: '0.08em' }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          Praveen Kudil
        </motion.p>
        <motion.p
          className="mt-3 text-[10px] font-semibold uppercase tracking-[0.45em] text-forest-300"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        >
          Coonoor · The Nilgiris
        </motion.p>
      </div>
    </motion.div>
  );
}

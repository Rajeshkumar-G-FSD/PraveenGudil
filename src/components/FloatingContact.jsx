import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { defaultEnquiry, telUrl, whatsappUrl } from '../data/helpers.js';
import { openAssistant } from '../data/booking.js';

/** Fixed WhatsApp & call buttons — shown only when contact details are configured. */
export default function FloatingContact() {
  const wa = whatsappUrl(defaultEnquiry());
  const tel = telUrl();
  if (!wa && !tel) return null;
  return (
    <motion.div
      className="fixed right-4 bottom-4 z-40 flex flex-col gap-3 sm:right-6 sm:bottom-6"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.4 }}
    >
      {tel && (
        <a href={tel} aria-label="Call Praveen Kudil Cottage"
          className="flex h-13 w-13 items-center justify-center rounded-full bg-forest-800 text-white shadow-lg shadow-black/20 transition hover:scale-110 hover:bg-forest-700">
          <Phone className="h-5 w-5" />
        </a>
      )}
      {wa && (
        <button type="button" onClick={() => openAssistant()} aria-label="Open WhatsApp booking assistant"
          className="relative flex h-13 w-13 items-center justify-center rounded-full bg-[#1f8a4c] text-white shadow-lg shadow-black/20 transition hover:scale-110">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#1f8a4c]/40 motion-reduce:hidden" />
          <WhatsAppIcon className="relative h-6 w-6" />
        </button>
      )}
    </motion.div>
  );
}

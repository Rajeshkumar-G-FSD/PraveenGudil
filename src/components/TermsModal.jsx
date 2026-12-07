import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Ban, Banknote, Check, Flame, IdCard, Music, ScrollText, Undo2, X } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import useLockBody from '../hooks/useLockBody.js';
import useKeyboard from '../hooks/useKeyboard.js';
import { terms } from '../data/siteConfig.js';

const ICONS = { 'Booking Advance': Banknote, Music, Campfire: Flame, Cancellation: Ban, 'Advance Refund': Undo2, 'ID Proof': IdCard };

/**
 * Booking terms popup. With `onAccept` the guest must tick "I agree" before the
 * accept button (e.g. "Agree & send on WhatsApp") works; without it, read-only.
 */
export default function TermsModal({ open, onClose, onAccept, acceptLabel = 'Agree & send on WhatsApp', acceptIcon: AcceptIcon = WhatsAppIcon }) {
  const [agreed, setAgreed] = useState(false);
  useEffect(() => { if (open) setAgreed(false); }, [open]);
  useLockBody(open);
  useKeyboard(useMemo(() => ({ Escape: onClose }), [onClose]), open);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-forest-950/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="terms-title"
            className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-ivory text-charcoal shadow-2xl sm:rounded-[2rem]"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 border-b border-black/5 px-6 pt-6 pb-4 sm:px-8">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-800">
                <ScrollText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="terms-title" className="font-display text-2xl leading-tight text-forest-900 sm:text-3xl">{terms.title}</h2>
                <p className="mt-1 text-sm text-charcoal/60">{terms.intro}</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 -mr-2 rounded-full p-2 text-charcoal/50 hover:bg-black/5 hover:text-charcoal">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5 sm:px-8">
              <ul className="space-y-3">
                {terms.items.map(({ title, text }) => {
                  const Icon = ICONS[title] ?? Check;
                  return (
                    <li key={title} className="flex gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                      <p className="text-sm leading-relaxed"><span className="font-semibold text-forest-900">{title}:</span> {text}</p>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 text-sm text-charcoal/70">{terms.closing}</p>
            </div>

            <div className="border-t border-black/5 bg-white/60 px-6 py-5 sm:px-8">
              {onAccept ? (
                <>
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-forest-700" />
                    <span>I have read and agree to the <strong>Terms and Conditions</strong>.</span>
                  </label>
                  <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row">
                    <button type="button" onClick={onClose} className="btn-outline py-3 sm:flex-1">Cancel</button>
                    <button type="button" disabled={!agreed} onClick={onAccept}
                      className="btn-whatsapp py-3 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-[1.6]">
                      <AcceptIcon className="h-5 w-5" /> {acceptLabel}
                    </button>
                  </div>
                </>
              ) : (
                <button type="button" onClick={onClose} className="btn-primary w-full py-3">Close</button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

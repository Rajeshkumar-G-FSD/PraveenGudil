import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { amenityIcons } from '../data/amenityIcons.js';
import { meals, mealsNote } from '../data/siteConfig.js';

/** "Poori & Masala, Ulundhu Vadai, …" — every dish of a meal, all its menus. */
export const mealItems = (meal) => meal.menus.map((m) => (m.title ? `${m.title}: ` : '') + m.items.join(', '));

/**
 * Meal checkboxes (Breakfast, Lunch, Evening Snacks, Dinner) with an optional
 * "View menu" panel. Meals are not complimentary; the cottage confirms charges.
 *   value:    array of ticked meal ids
 *   onChange: (ids) => void
 *   compact:  smaller layout for the chat assistant
 */
export default function MealPicker({ value = [], onChange, compact = false }) {
  const [showMenu, setShowMenu] = useState(false);
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  return (
    <div>
      <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {meals.map((m) => {
          const on = value.includes(m.id);
          const Icon = amenityIcons[m.icon] ?? amenityIcons.Utensils;
          return (
            <label
              key={m.id}
              className={`relative flex cursor-pointer items-center gap-2 rounded-xl border px-3 transition ${compact ? 'py-2 text-xs' : 'py-3 text-sm'} ${
                on ? 'border-forest-700 bg-forest-50 ring-1 ring-forest-700' : 'border-forest-900/15 bg-white hover:border-forest-600'}`}
            >
              <input type="checkbox" checked={on} onChange={() => toggle(m.id)} className="peer sr-only" />
              <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition peer-focus-visible:ring-2 peer-focus-visible:ring-forest-500 ${
                on ? 'border-forest-700 bg-forest-700 text-white' : 'border-charcoal/30 bg-white'}`}>
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <Icon className="h-4 w-4 shrink-0 text-forest-600" strokeWidth={1.75} />
              <span className="font-medium text-charcoal">{m.name}</span>
            </label>
          );
        })}
      </div>

      <button type="button" onClick={() => setShowMenu((s) => !s)} aria-expanded={showMenu}
        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900">
        {showMenu ? 'Hide menu' : 'View menu'}
        <ChevronDown className={`h-3.5 w-3.5 transition ${showMenu ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {showMenu && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <dl className={`mt-2 space-y-2 rounded-xl bg-white p-3 ${compact ? 'text-[11px]' : 'text-xs'} text-charcoal/70 shadow-sm`}>
              {meals.map((m) => (
                <div key={m.id}>
                  <dt className="font-semibold text-charcoal">{m.name}</dt>
                  {mealItems(m).map((line) => <dd key={line}>{line}</dd>)}
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
      <p className={`mt-1.5 text-charcoal/50 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
        Meals are not included in the room rate. {mealsNote} Meal charges are confirmed on WhatsApp.
      </p>
    </div>
  );
}

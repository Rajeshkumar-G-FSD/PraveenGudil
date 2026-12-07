import { motion } from 'framer-motion';
import { amenityIcons } from '../data/amenityIcons.js';
import { meals, mealsNote } from '../data/siteConfig.js';
import { Fold, Subtitle } from './AnimatedText.jsx';

/** Sample menu cards (Breakfast, Lunch, Evening Snacks, Dinner) shown in the Rooms section. */
export default function MealMenu() {
  return (
    <div id="meals" className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow"><Fold text="Meals & menu" /></p>
          <h3 className="mt-2 font-display text-3xl text-forest-900"><Fold text="Home-cooked meals, on request" /></h3>
        </div>
        <Subtitle text={`Meals are not included in the room rate. Tick the meals you'd like when you book. ${mealsNote}`}
          className="max-w-md text-sm text-charcoal/60" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {meals.map((m, i) => {
          const Icon = amenityIcons[m.icon] ?? amenityIcons.Utensils;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: i % 2 ? -60 : 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.33, 1, 0.68, 1] }}
              className="rounded-3xl border border-forest-900/10 bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <p className="mt-4 font-display text-xl text-forest-900"><Fold text={m.name} /></p>
              {m.menus.map((menu) => (
                <div key={menu.title ?? m.id} className="mt-3">
                  {menu.title && <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-600">{menu.title}</p>}
                  <ul className="mt-1 space-y-1 text-sm text-charcoal/70">
                    {menu.items.map((item) => <li key={item} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-forest-500" />{item}</li>)}
                  </ul>
                </div>
              ))}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

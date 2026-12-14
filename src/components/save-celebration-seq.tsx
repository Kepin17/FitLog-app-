import { useState } from 'react';

import { SaveCelebration } from '@/components/save-celebration';
import type { CelebrationStep } from '@/lib/food-scan';

/** Memutar animasi simpan berurutan (mis. makan lalu minum bila satu proses berisi keduanya), lalu `onDone`. */
export function SaveCelebrationSeq({ steps, onDone }: { steps: CelebrationStep[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  if (!s) return null;
  return <SaveCelebration key={i} category={s.category} name={s.name} kcal={s.kcal} onDone={() => (i + 1 < steps.length ? setI(i + 1) : onDone())} />;
}

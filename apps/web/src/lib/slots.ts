/**
 * Слоты самовывоза на сегодня: от «сейчас + leadMin» до закрытия, с шагом stepMin.
 * Возвращает строки "HH:MM". Пустой массив, если кофейня уже закрыта или ещё не открылась
 * так, что до закрытия не остаётся ни одного слота.
 */
export function pickupSlots(
  now: Date,
  open: string,
  close: string,
  stepMin = 15,
  leadMin = 10,
): string[] {
  const [oh, om] = open.split(':').map(Number)
  const [ch, cm] = close.split(':').map(Number)

  const opensAt = new Date(now)
  opensAt.setHours(oh, om, 0, 0)
  const closesAt = new Date(now)
  closesAt.setHours(ch, cm, 0, 0)

  // Ближайшее время с учётом подготовки, округлённое вверх до шага
  const earliest = new Date(now.getTime() + leadMin * 60_000)
  const ms = stepMin * 60_000
  const rounded = new Date(Math.ceil(earliest.getTime() / ms) * ms)

  let cursor = rounded < opensAt ? opensAt : rounded
  const out: string[] = []
  while (cursor <= closesAt) {
    out.push(hhmm(cursor))
    cursor = new Date(cursor.getTime() + ms)
  }
  return out
}

/**
 * Слоты на сегодня, а если сегодня уже закрыто, то на завтра с открытия.
 * Слоты на завтра помечены " завтра", чтобы бариста и гость видели день.
 * shortcut: только «сегодня» и «завтра», выходных нет, потому что кофейня работает ежедневно.
 */
export function pickupOptions(now: Date, open: string, close: string, stepMin = 15): { tomorrow: boolean; slots: string[] } {
  const today = pickupSlots(now, open, close, stepMin)
  if (today.length) return { tomorrow: false, slots: today }
  const nextDay = new Date(now)
  nextDay.setDate(now.getDate() + 1)
  nextDay.setHours(0, 0, 0, 0)
  return { tomorrow: true, slots: pickupSlots(nextDay, open, close, stepMin).map((s) => `${s} завтра`) }
}

function hhmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

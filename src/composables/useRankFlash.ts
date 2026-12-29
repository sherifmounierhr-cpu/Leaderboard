import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/**
 * مين طلع في الترتيب؟ بيرجّع مجموعة معرّفات اللي تقدّم مركزه آخر لحظات، عشان
 * الصف يوهّج ثواني والعين تلحقه وهو بينزلق لمكانه الجديد.
 *
 * - أول تحميل مفيهوش وميض (مفيش «قبل» نقارن بيه).
 * - اللي دخل القايمة جديد ما يتحسبش طالع.
 * - الترتيب اللي بيتغيّر بس بسبب فلترة البحث مش مقصود: مرّر القايمة الكاملة.
 */
export const FLASH_MS = 2600

export function trackRisers(prev: ReadonlyMap<string, number>, ids: readonly string[]): string[] {
  const up: string[] = []
  ids.forEach((id, index) => {
    const before = prev.get(id)
    if (before !== undefined && index < before) up.push(id)
  })
  return up
}

export function useRankFlash(ids: Readonly<Ref<readonly string[]>>): Readonly<Ref<ReadonlySet<string>>> {
  const flashing = ref<ReadonlySet<string>>(new Set())
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  let previous = new Map<string, number>(ids.value.map((id, i) => [id, i]))

  watch(ids, (now) => {
    const risers = trackRisers(previous, now)
    previous = new Map(now.map((id, i) => [id, i]))
    if (!risers.length) return
    const next = new Set(flashing.value)
    for (const id of risers) {
      next.add(id)
      clearTimeout(timers.get(id))
      timers.set(id, setTimeout(() => {
        const rest = new Set(flashing.value)
        rest.delete(id)
        flashing.value = rest
        timers.delete(id)
      }, FLASH_MS))
    }
    flashing.value = next
  })

  onBeforeUnmount(() => timers.forEach(clearTimeout))
  return flashing
}

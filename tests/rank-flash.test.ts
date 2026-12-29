import { describe, expect, it } from 'vitest'
import { trackRisers } from '@/composables/useRankFlash'

describe('trackRisers', () => {
  const prev = new Map([['a', 0], ['b', 1], ['c', 2]])
  it('يرجّع اللي تقدّم مركزه فقط', () => {
    expect(trackRisers(prev, ['a', 'c', 'b'])).toEqual(['c'])
  })
  it('ما يحسبش الجديد ولا اللي نزل', () => {
    expect(trackRisers(prev, ['d', 'a', 'b'])).toEqual([])
  })
  it('ترتيب ثابت = مفيش حد', () => {
    expect(trackRisers(prev, ['a', 'b', 'c'])).toEqual([])
  })
})

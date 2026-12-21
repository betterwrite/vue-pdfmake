import { describe, expect, it } from 'vitest'
import * as lib from '../src/index'
import { PDFMakeKey, PDFPlugin } from '../src/plugin'
import { usePDF } from '../src/use'

describe('public API', () => {
  it('re-exports everything from plugin and use', () => {
    expect(lib.PDFPlugin).toBe(PDFPlugin)
    expect(lib.PDFMakeKey).toBe(PDFMakeKey)
    expect(lib.usePDF).toBe(usePDF)
  })

  it('exposes only the expected runtime exports', () => {
    expect(Object.keys(lib).sort()).toEqual(['PDFMakeKey', 'PDFPlugin', 'usePDF'])
  })
})

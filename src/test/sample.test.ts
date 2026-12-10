import { describe, expect, it } from 'vitest'
import { starters } from '../data/regions'
import { zoneSigns } from '../data/safety'
import { sampleSummary } from '../lib/sample'

describe('resumo de exemplo para parceiros', () => {
  const text = sampleSummary(new Date('2026-12-10T10:00:00Z'))

  it('sai dos mesmos dados que o resumo real: frase de exemplo e todos os sinais da zona', () => {
    expect(text).toContain(`- ${starters[0]}`)
    for (const sign of zoneSigns.neck) {
      expect(text).toContain(`- ${sign.text}`)
    }
    expect(text).toContain('Contexto que mencionei: ecrã ou posição parada')
    expect(text).toContain('- Movimento suave: antes 6, depois 4')
    expect(text).toContain('Este resumo não é um diagnóstico.')
  })
})

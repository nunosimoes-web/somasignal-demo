import { starters } from '../data/regions'
import { zoneSigns } from '../data/safety'
import { analyse } from './analysis'
import { buildSummary } from './summary'

/**
 * Resumo de exemplo para quem avalia a demo sem fazer o percurso (clínicos, clínicas, investidores).
 * Sai das mesmas funções e dos mesmos dados que o resumo real, por isso nunca diverge dele.
 * A frase é o primeiro exemplo da página; os dois valores de dor são ilustrativos.
 */
export function sampleSummary(date: Date): string {
  const words = [starters[0]]
  const analysis = analyse('neck', words.join('. '))
  return buildSummary(
    analysis,
    words,
    [{ action: analysis.region.actions[0].label, before: 6, after: 4 }],
    date,
    zoneSigns[analysis.region.signs].map((sign) => sign.text),
  )
}

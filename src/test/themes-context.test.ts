import { describe, expect, it } from 'vitest'
import { findThemes } from '../lib/analysis'

const ids = (text: string) => findThemes(text).map((theme) => theme.id)

// Auditoria de 10/12/2026, problema 7: «a minha mulher diz que ressono» dava «conflito ou tensão numa relação».
// Falar de alguém próximo, ou usar «em relação a», não é falar de conflito.
const neutral = [
  'a minha mulher diz que ressono e acordo com dor de cabeça',
  'o meu marido acha que devia ir ao médico por causa das costas',
  'a minha namorada reparou que coxeio ao fim do dia',
  'o meu namorado faz-me massagens nos ombros',
  'em relação à dor, piora ao fim do dia',
  'tenho uma boa relação com a minha família e dói-me o pescoço',
  'a mulher do meu irmão também tem enxaquecas',
  'levo o meu marido ao trabalho e depois dói-me a lombar',
  'dói-me o joelho em relação ao esforço que faço',
  'a minha mulher e eu caminhamos juntos e fico com dor nos pés',
]

const conflict = [
  'discuti com o meu marido e fiquei com dor de cabeça',
  'depois de discussões com a minha mulher dói-me o maxilar',
  'zanguei-me com a namorada e fiquei com o peito apertado',
  'estou a passar por um divórcio e tenho dor nas costas',
  'há muito conflito em casa e dói-me a barriga',
]

describe('contexto «conflito» só com palavras de conflito', () => {
  it.each(neutral)('não inventa conflito: %s', (text) => {
    expect(ids(text)).not.toContain('conflict')
  })

  it.each(conflict)('continua a reconhecer conflito: %s', (text) => {
    expect(ids(text)).toContain('conflict')
  })

  it('a frase da auditoria fica só com sono', () => {
    expect(ids('a minha mulher diz que ressono e acordo com dor de cabeça')).toEqual(['sleep'])
  })
})

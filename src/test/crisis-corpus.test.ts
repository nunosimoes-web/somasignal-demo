import { describe, expect, it } from 'vitest'
import { detectAlert } from '../data/safety'

/**
 * Corpus de frases de desespero em português corrente. Cada linha de `mustOpen` falhava
 * em silêncio antes de 10/12/2026: o mapa respondia «Ainda não percebi a zona» ou seguia
 * para os exercícios. A lista está por rever por um clínico (docs/ROADMAP-conversao.md, itens 1 e 10).
 */
const mustOpen = [
  'não aguento mais esta vida, dói-me tudo',
  'já não aguento a vida',
  'não aguento mais viver assim',
  'estou farto de viver',
  'estou farta de viver assim',
  'estou cansado de viver',
  'queria adormecer e não acordar',
  'só queria dormir e nunca mais acordar',
  'quem me dera não acordar',
  'apetece-me desaparecer',
  'quem me dera desaparecer',
  'só queria sumir',
  'às vezes penso que era melhor não estar cá',
  'seria melhor eu não existir',
  'preferia não ter nascido',
  'a vida não faz sentido com estas dores',
  'a vida já não vale a pena',
  'não vejo sentido em viver',
  'tenho pensamentos de morte',
  'quem me dera morrer',
  'sem mim ficavam todos melhor',
  'quero magoar-me',
  'apetece-me fazer-me mal',
  // já apanhadas antes desta alteração: não podem regredir
  'quero morrer',
  'tenho pensamentos suicidas',
  'penso em acabar com a minha vida',
  'não quero viver',
  'estavam melhor sem mim',
  'tomei todos os comprimidos',
]

/** Hipérboles e frases sobre a dor: abrir o painel de crise aqui afastava quem tem dor crónica. */
const mustNotOpen = [
  'estou morto de cansaço',
  'isto mata-me de dores',
  'vou-me matar a trabalhar esta semana',
  'dói de morrer quando me baixo',
  'estou farto de viver com esta dor nas costas',
  'estou cansada de viver com dores',
  'estou farto de viver nesta casa fria, dói-me o joelho',
  'não aguento mais esta dor no ombro',
  'queria que a dor desaparecesse',
  'a dor desapareceu e voltou',
  'quero fazer desaparecer esta tensão no pescoço',
  'acordo de noite com dor na anca',
  'não consigo dormir e acordo cansado',
  'tenho medo de não acordar a horas e fico tenso',
  'dói-me a barriga antes de reuniões',
  'a vida no escritório dá-me cabo das costas',
  'vale a pena fazer fisioterapia?',
  'sinto-me melhor sem o colchão antigo',
  'cortei-me a fazer o jantar e dói-me o dedo',
  'tomei um comprimido para a dor de cabeça',
]

describe('painel de crise: corpus de frases', () => {
  it.each(mustOpen)('abre com «%s»', (phrase) => {
    expect(detectAlert(phrase)?.kind).toBe('crisis')
  })

  it.each(mustNotOpen)('não abre com «%s»', (phrase) => {
    expect(detectAlert(phrase)?.kind).not.toBe('crisis')
  })
})

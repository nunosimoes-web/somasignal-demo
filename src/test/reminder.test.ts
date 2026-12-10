import { describe, expect, it } from 'vitest'
import { buildReminderIcs, describeAge, REMINDER_DAYS } from '../lib/reminder'

const URL = 'https://nunosimoes-web.github.io/somasignal-demo/'

describe('lembrete de calendário', () => {
  const ics = buildReminderIcs(new Date('2026-12-10T09:30:00Z'), URL)
  const unfolded = ics.replace(/\r\n /g, '')

  it('é um VCALENDAR válido, com linhas CRLF de 75 caracteres no máximo', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.split('\r\n').every((row) => row.length <= 75)).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it(`marca o evento para daqui a ${REMINDER_DAYS} dias, à mesma hora, com alarme`, () => {
    expect(REMINDER_DAYS).toBe(2)
    expect(unfolded).toContain('DTSTAMP:20261210T093000Z')
    expect(unfolded).toContain('DTSTART:20261212T093000Z')
    expect(unfolded).toContain('DTEND:20261212T094500Z')
    expect(unfolded).toContain('BEGIN:VALARM')
    expect(unfolded).toContain(`URL:${URL}`)
  })

  it('não leva dados de saúde para o calendário: nem zona, nem valores de dor', () => {
    expect(unfolded).not.toMatch(/costas|pescoço|joelho|cabeça|barriga|peito/i)
    expect(unfolded).not.toMatch(/→|antes \d|depois \d/)
  })

  it('escapa vírgulas e pontos e vírgulas', () => {
    const escaped = buildReminderIcs(new Date('2026-12-10T09:30:00Z'), 'https://exemplo.pt/a,b;c').replace(/\r\n /g, '')
    expect(escaped).toContain(String.raw`URL:https://exemplo.pt/a\,b\;c`)
  })
})

describe('idade do último registo', () => {
  const now = new Date(2026, 11, 10, 8, 0)

  it('conta dias de calendário, não blocos de 24 horas', () => {
    expect(describeAge(new Date(2026, 11, 10, 0, 5).toISOString(), now)).toBe('hoje')
    expect(describeAge(new Date(2026, 11, 9, 23, 50).toISOString(), now)).toBe('ontem')
    expect(describeAge(new Date(2026, 11, 7, 12, 0).toISOString(), now)).toBe('há 3 dias')
  })

  it('nunca devolve dias negativos se o relógio do dispositivo andou para trás', () => {
    expect(describeAge(new Date(2026, 11, 12).toISOString(), now)).toBe('hoje')
  })
})

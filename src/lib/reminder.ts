/** Dias de intervalo do lembrete. O resultado diz «repete noutro dia»; a pessoa pode mudar a data no calendário. */
export const REMINDER_DAYS = 2

const DAY_MS = 24 * 60 * 60 * 1000

function stamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

/** RFC 5545: vírgulas, pontos e vírgulas e barras invertidas levam escape; as linhas longas dobram-se. */
function line(name: string, value: string): string {
  const escaped = value.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
  const full = `${name}:${escaped}`
  const parts: string[] = []
  for (let index = 0; index < full.length; index += 60) {
    parts.push(full.slice(index, index + 60))
  }
  return parts.join('\r\n ')
}

/**
 * Evento de calendário (.ics) para repetir o passo daqui a `days` dias, à mesma hora.
 * De propósito, não leva a zona nem os valores de dor: os calendários sincronizam com
 * a nuvem e a promessa da página é que esses dados ficam no navegador.
 */
export function buildReminderIcs(now: Date, pageUrl: string, days = REMINDER_DAYS): string {
  const start = new Date(now.getTime() + days * DAY_MS)
  const end = new Date(start.getTime() + 15 * 60 * 1000)
  const title = 'SomaSignal: repetir o passo e comparar'

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SomaSignal//Lembrete//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${stamp(now)}@somasignal-demo`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    line('SUMMARY', title),
    line('DESCRIPTION', `Abre o SomaSignal no mesmo navegador para veres o registo anterior: ${pageUrl}`),
    line('URL', pageUrl),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    line('DESCRIPTION', title),
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

/** «hoje», «ontem» ou «há N dias», contando dias de calendário no fuso da pessoa. */
export function describeAge(dateIso: string, now: Date): string {
  const then = new Date(dateIso)
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const days = Math.max(0, Math.round((midnight(now) - midnight(then)) / DAY_MS))
  if (days === 0) {
    return 'hoje'
  }
  return days === 1 ? 'ontem' : `há ${days} dias`
}

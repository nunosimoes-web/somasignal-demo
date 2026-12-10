import { History } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { regionById } from '../data/regions'
import { journalStore, type JournalEntry } from '../lib/journal'
import { describeAge } from '../lib/reminder'

/**
 * Quem volta tem registos guardados neste navegador. Sem este cartão a página abria
 * igual à primeira visita e os registos ficavam várias dobras abaixo.
 */
export function ReturnCard({ onRepeat }: { onRepeat: (entry: JournalEntry) => void }) {
  const entries = useSyncExternalStore(journalStore.subscribe, journalStore.getSnapshot, journalStore.getServerSnapshot)
  const last = entries[0]
  const region = last ? regionById.get(last.regionId) : undefined

  if (!last || !region) {
    return null
  }

  return (
    <section className="return-card" aria-labelledby="regresso">
      <div>
        <h2 id="regresso">
          <History size={18} aria-hidden="true" /> Continuar de onde ficaste
        </h2>
        <p>
          Último registo neste dispositivo, {describeAge(last.date, new Date())}: <strong>{region.label}</strong> ·{' '}
          {last.action} ·{' '}
          <b aria-label={`de ${last.before} para ${last.after}`}>
            {last.before} → {last.after}
          </b>
          .
        </p>
        <p className="field-hint">Antes de repetires, confirmas outra vez os sinais de alerta.</p>
      </div>
      <div className="return-actions">
        <button className="button is-primary" type="button" onClick={() => onRepeat(last)}>
          Repetir este passo
        </button>
        <a className="text-button" href="#registo">
          {entries.length === 1 ? 'Ver o registo' : `Ver os ${entries.length} registos`}
        </a>
      </div>
    </section>
  )
}

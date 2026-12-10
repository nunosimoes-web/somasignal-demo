import { ClipboardCopy, Download, Printer, Share2 } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { downloadText } from '../lib/download'

type Status = 'idle' | 'copied' | 'failed' | 'share-failed'

/** A partilha nativa só existe em alguns navegadores (sobretudo no telemóvel). */
function canShare() {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

export function SummaryCard({ text }: { text: string }) {
  const [status, setStatus] = useState<Status>('idle')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  function download() {
    downloadText('somasignal-resumo.txt', text, 'text/plain')
  }

  async function share() {
    try {
      await navigator.share({ title: 'SomaSignal: resumo para a consulta', text })
      setStatus('idle')
    } catch (error) {
      // Fechar a folha de partilha não é um erro.
      setStatus(error instanceof DOMException && error.name === 'AbortError' ? 'idle' : 'share-failed')
    }
  }

  return (
    <div className="summary-card">
      <h4>Leva isto a uma consulta</h4>
      <p>Junta o que escreveste, o que experimentaste e as perguntas a observar.</p>
      <details>
        <summary>Ver o resumo</summary>
        <pre tabIndex={0} aria-label="Texto do resumo">{text}</pre>
      </details>
      <div className="choice-row">
        <button className="button" type="button" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> Imprimir ou guardar em PDF
        </button>
        {canShare() ? (
          <button className="button" type="button" onClick={share}>
            <Share2 size={16} aria-hidden="true" /> Partilhar
          </button>
        ) : null}
        <button className="button" type="button" onClick={copy}>
          <ClipboardCopy size={16} aria-hidden="true" /> Copiar resumo
        </button>
        <button className="button" type="button" onClick={download}>
          <Download size={16} aria-hidden="true" /> Descarregar
        </button>
      </div>
      <p className="field-hint" role="status">
        {status === 'copied' ? 'Resumo copiado.' : null}
        {status === 'failed' ? 'Não foi possível copiar. Abre «Ver o resumo» e seleciona o texto.' : null}
        {status === 'share-failed' ? 'Não foi possível partilhar. Usa «Copiar resumo» ou «Descarregar».' : null}
      </p>
      {/* Folha de impressão: fora da app, para que imprimir dê só o resumo numa A4 (ver @media print). */}
      {createPortal(
        <div className="print-sheet">
          <pre>{text}</pre>
        </div>,
        document.body,
      )}
    </div>
  )
}

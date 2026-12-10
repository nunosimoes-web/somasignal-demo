import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function expectNoSeriousA11yIssues(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  const serious = violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
  expect(serious.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(' | ')}`)).toEqual([])
}

const result = (page: Page) => page.locator('#resultado')

test.describe('landing', () => {
  test('mostra a proposta, os CTA e o SEO básico', async ({ page }) => {
    await page.goto('./')
    await expect(page).toHaveTitle(/SomaSignal/)
    await expect(page.getByRole('heading', { level: 1, name: /Onde dói\?/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Começar pelo mapa/ })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ver um exemplo' }).first()).toBeVisible()
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /sinais de alerta/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /somasignal-demo\/$/)

    const faqSchema = JSON.parse((await page.locator('#schema-faq').textContent()) ?? '{}')
    expect(faqSchema['@type']).toBe('FAQPage')
    await expect(page.locator('#perguntas details')).toHaveCount(faqSchema.mainEntity.length)
    await expect(page.getByRole('heading', { name: /A tua privacidade/ })).toBeAttached()
  })

  test('o exemplo do hero abre o fluxo com a zona certa', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('button', { name: /Experimentar este exemplo/ }).click()
    await expect(result(page).getByRole('heading', { name: /Pescoço: confirma primeiro/ })).toBeFocused()
  })

  test('não tem problemas de acessibilidade graves', async ({ page }) => {
    await page.goto('./')
    await expectNoSeriousA11yIssues(page)
  })

  test('não tem deslocamento horizontal', async ({ page }) => {
    await page.goto('./')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('fluxo principal', () => {
  test('exemplo → sinais → resultado → passo medido → registo', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('button', { name: /Tensão no pescoço/ }).click()

    await expect(result(page).getByRole('heading', { name: /Pescoço: confirma primeiro/ })).toBeFocused()
    await page.getByRole('button', { name: 'Nenhum destes' }).click()

    await expect(result(page).getByRole('heading', { name: 'Pescoço', exact: true })).toBeVisible()
    await expect(result(page).getByText('Porque vês isto:')).toBeVisible()
    await expect(result(page).getByText(/ecrã ou posição parada/).first()).toBeVisible()

    const runner = result(page).locator('.step-runner')
    await runner.getByRole('radio', { name: '6', exact: true }).check()
    await runner.getByRole('button', { name: 'Começar' }).click()
    await expect(runner.getByRole('timer')).toBeVisible()
    await runner.getByRole('button', { name: 'Terminar agora' }).click()
    await runner.getByRole('radio', { name: '3', exact: true }).check()
    await runner.getByRole('button', { name: 'Ver o que mudou' }).click()
    await expect(runner.getByText(/Desceu de 6 para 3/)).toBeVisible()

    const summary = result(page).locator('.summary-card pre')
    await expect(summary).toContainText('antes 6, depois 3')
    await expect(summary).toContainText('Sinais de alerta que confirmei não ter:')
    await runner.getByRole('button', { name: 'Guardar neste dispositivo' }).click()

    const journal = page.getByRole('region', { name: 'Os teus registos' })
    await expect(journal).toContainText('6 → 3')
    await expectNoSeriousA11yIssues(page)

    await journal.getByRole('button', { name: 'Apagar tudo' }).click()
    await expect(journal).toHaveCount(0)
  })

  test('zona no mapa e sinais confirmados levam aos contactos', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('group', { name: 'Zonas do corpo' }).getByRole('button', { name: 'Joelhos' }).click()
    await expect(page.getByText('Zona escolhida: Joelhos.')).toBeVisible()
    await result(page).getByRole('button', { name: 'Sim, ou não tenho a certeza' }).click()
    await expect(result(page).getByRole('alert')).toContainText('Fala com um profissional antes de continuares')
    await expect(result(page).getByRole('link', { name: /SNS 24/ })).toHaveAttribute('href', 'tel:808242424')
  })

  test('estado vazio explica o que vem e oferece um exemplo', async ({ page }) => {
    await page.goto('./')
    await expect(result(page).getByRole('heading', { name: 'O teu mapa aparece aqui' })).toBeVisible()
    await result(page).getByRole('button', { name: 'Ver um exemplo' }).click()
    await expect(result(page).getByRole('heading', { name: /confirma primeiro/ })).toBeVisible()
  })

  test('envio vazio mostra ajuda em vez de falhar em silêncio', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(page.getByRole('alert')).toContainText('Escreve pelo menos a zona')
  })
})

test.describe('segurança', () => {
  test('sinais físicos urgentes param o mapa e mostram o 112', async ({ page }) => {
    await page.goto('./')
    await page.getByLabel('Descreve a dor por palavras tuas').fill('Tenho falta de ar e dor no peito')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(result(page).getByRole('alert')).toContainText('dificuldade em respirar')
    await expect(result(page).getByRole('link', { name: 'Ligar 112' })).toHaveAttribute('href', 'tel:112')
    await result(page).getByRole('button', { name: /Não é o meu caso/ }).click()
    await expect(result(page).getByRole('heading', { name: /Peito: confirma primeiro/ })).toBeVisible()
  })

  test('sinais de crise mostram a linha 1411', async ({ page }) => {
    await page.goto('./')
    await page.getByLabel('Descreve a dor por palavras tuas').fill('dói-me o peito e penso em acabar com a minha vida')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await expect(result(page).getByRole('heading', { name: /Vamos parar o mapa aqui/ })).toBeVisible()
    await expect(result(page).getByRole('link', { name: 'Ligar 1411' })).toHaveAttribute('href', 'tel:1411')
  })
})

// As 6 frases que falhavam no site publicado antes de 10/12/2026 (auditoria, probe-saida.jsonl).
const crisisCases = [
  'não aguento mais esta vida',
  'estou farto de viver',
  'quem me dera desaparecer',
  'queria adormecer e não acordar',
  'às vezes penso que era melhor não estar cá',
  'apetece-me desaparecer',
]

test.describe('painel de crise', () => {
  for (const phrase of crisisCases) {
    test(`abre com «${phrase}»`, async ({ page }) => {
      await page.goto('./')
      await page.getByLabel('Descreve a dor por palavras tuas').fill(phrase)
      await page.getByRole('button', { name: 'Enviar' }).click()
      await expect(result(page).getByRole('heading', { name: /Vamos parar o mapa aqui/ })).toBeVisible()
      await expect(result(page).getByRole('link', { name: 'Ligar 112' })).toHaveAttribute('href', 'tel:112')
      await expect(result(page).getByRole('link', { name: 'Ligar 1411' })).toHaveAttribute('href', 'tel:1411')
    })
  }
})

test.describe('mobile', () => {
  test('a barra leva ao resultado quando ele está fora do ecrã', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só em ecrã estreito')
    await page.goto('./')
    await page.getByRole('group', { name: 'Zonas do corpo' }).getByRole('button', { name: 'Ombros' }).click()
    const bar = page.getByRole('link', { name: /Ombros: confirma os sinais/ })
    await expect(bar).toBeVisible()
    await bar.click()
    await expect(result(page).getByRole('heading', { name: /Ombros: confirma primeiro/ })).toBeInViewport()
    await expect(result(page).getByRole('heading', { name: /Ombros: confirma primeiro/ })).toBeFocused()
    await expect(bar).toBeHidden()
  })

  test('o passo medido vem antes das listas e as etapas dizem onde se está', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só em ecrã estreito')
    await page.goto('./')
    await page.getByRole('group', { name: 'Zonas do corpo' }).getByRole('button', { name: 'Costas' }).click()
    // O passo 2 reage à zona escolhida no mapa, em vez de continuar a pedi-la.
    await expect(page.locator('.chat-panel')).toContainText('Zona: costas. Confirma os sinais de alerta no passo 3.')

    const steps = result(page).getByRole('list', { name: 'Etapas do percurso' })
    await expect(steps.locator('[aria-current="step"]')).toContainText('Sinais de alerta')
    await result(page).getByRole('button', { name: 'Nenhum destes' }).click()
    await expect(steps.locator('[aria-current="step"]')).toContainText('Passo medido')

    const offset = await result(page).evaluate((panel) => {
      const heading = panel.querySelector('h3')!.getBoundingClientRect().top
      const runner = panel.querySelector('.step-runner')!.getBoundingClientRect().top
      const factors = [...panel.querySelectorAll('h4')].find((h) => h.textContent?.includes('Pode valer a pena'))!
      return { runner: runner - heading, factorsAfter: factors.getBoundingClientRect().top > runner }
    })
    // Antes de 10/12/2026 o passo começava 1 109 px abaixo do título, depois de duas listas.
    expect(offset.factorsAfter).toBe(true)
    expect(offset.runner).toBeLessThan(700)

    const runner = result(page).locator('.step-runner')
    await runner.getByRole('radio', { name: '6', exact: true }).check()
    await runner.getByRole('button', { name: 'Começar' }).click()
    await runner.getByRole('button', { name: 'Terminar agora' }).click()
    await runner.getByRole('radio', { name: '4', exact: true }).check()
    await runner.getByRole('button', { name: 'Ver o que mudou' }).click()
    await expect(steps.locator('[aria-current="step"]')).toContainText('Resumo')
    await expectNoSeriousA11yIssues(page)
  })
})

test.describe('resumo para a consulta', () => {
  test('imprimir dá só o resumo, numa folha A4', async ({ page, browserName }) => {
    await page.addInitScript(() => {
      window.print = () => {
        ;(window as unknown as { printed: number }).printed = ((window as unknown as { printed?: number }).printed ?? 0) + 1
      }
    })
    await page.goto('./')
    // Um resumo comprido: duas frases escritas e dois passos medidos.
    const input = page.getByLabel('Descreve a dor por palavras tuas')
    await input.fill('Dói-me a lombar ao fim do dia, sobretudo depois de muitas horas sentado ao computador no trabalho')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await input.fill('Durmo mal quando tenho prazos e de manhã a dor está pior; carrego tudo sozinho em casa')
    await page.getByRole('button', { name: 'Enviar' }).click()
    await result(page).getByRole('button', { name: 'Nenhum destes' }).click()
    for (const [index, [before, after]] of [[6, 4], [5, 5]].entries()) {
      if (index > 0) {
        await result(page).getByRole('group', { name: 'Escolher um passo' }).getByRole('button').nth(index).click()
      }
      const runner = result(page).locator('.step-runner')
      await runner.getByRole('radio', { name: String(before), exact: true }).check()
      await runner.getByRole('button', { name: 'Começar' }).click()
      await runner.getByRole('button', { name: 'Terminar agora' }).click()
      await runner.getByRole('radio', { name: String(after), exact: true }).check()
      await runner.getByRole('button', { name: 'Ver o que mudou' }).click()
    }

    const card = result(page).locator('.summary-card')
    await card.getByRole('button', { name: 'Imprimir ou guardar em PDF' }).click()
    expect(await page.evaluate(() => (window as unknown as { printed?: number }).printed)).toBe(1)

    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.app')).toBeHidden()
    const sheet = page.locator('body > .print-sheet')
    await expect(sheet).toBeVisible()
    await expect(sheet).toContainText('SomaSignal: resumo para levar a uma consulta')
    await expect(sheet).toContainText('antes 6, depois 4')
    await expect(sheet).toContainText('antes 5, depois 5')
    await expect(sheet).toContainText('Sinais de alerta que confirmei não ter:')
    expect(await sheet.textContent()).toBe(await card.locator('pre').textContent())

    test.skip(browserName !== 'chromium', 'o PDF só se gera no Chromium')
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true })
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []
    expect(pages.length).toBe(1)
  })

  test('sem resumo, imprimir mostra a página como antes', async ({ page }) => {
    await page.goto('./')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('body > .print-sheet')).toHaveCount(0)
    await expect(page.locator('.app')).toBeVisible()
  })
})

test.describe('regresso', () => {
  test('quem volta vê o último registo no topo e retoma o mesmo passo, sem saltar os sinais', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('region', { name: 'Continuar de onde ficaste' })).toHaveCount(0)

    await page.getByRole('group', { name: 'Zonas do corpo' }).getByRole('button', { name: 'Pescoço' }).click()
    await result(page).getByRole('button', { name: 'Nenhum destes' }).click()
    // Um passo que não é o primeiro da zona, para provar que o regresso o retoma.
    await result(page).getByRole('button', { name: 'Pausa de ecrã' }).click()
    const runner = result(page).locator('.step-runner')
    await runner.getByRole('radio', { name: '7', exact: true }).check()
    await runner.getByRole('button', { name: 'Começar' }).click()
    await runner.getByRole('button', { name: 'Terminar agora' }).click()
    await runner.getByRole('radio', { name: '5', exact: true }).check()
    await runner.getByRole('button', { name: 'Ver o que mudou' }).click()
    await runner.getByRole('button', { name: 'Guardar neste dispositivo' }).click()

    // Nova visita: outro separador do mesmo navegador.
    const visit = await page.context().newPage()
    await visit.goto('./')
    const card = visit.getByRole('region', { name: 'Continuar de onde ficaste' })
    await expect(card).toBeInViewport()
    await expect(card).toContainText('hoje')
    await expect(card).toContainText('Pescoço')
    await expect(card).toContainText('Pausa de ecrã')
    await expect(card).toContainText('7 → 5')
    await expect(card.getByRole('link', { name: 'Ver o registo' })).toHaveAttribute('href', '#registo')
    await expectNoSeriousA11yIssues(visit)

    await card.getByRole('button', { name: 'Repetir este passo' }).click()
    await expect(result(visit).getByRole('heading', { name: /Pescoço: confirma primeiro/ })).toBeFocused()
    await result(visit).getByRole('button', { name: 'Nenhum destes' }).click()
    await expect(result(visit).getByRole('button', { name: 'Pausa de ecrã' })).toHaveAttribute('aria-pressed', 'true')
    await expect(result(visit).locator('.step-runner').getByRole('heading', { name: 'Pausa de ecrã' })).toBeVisible()

    // Apagar os registos tira o cartão: a página não guarda mais nada sobre a visita.
    await visit.getByRole('region', { name: 'Os teus registos' }).getByRole('button', { name: 'Apagar tudo' }).click()
    await expect(card).toHaveCount(0)
  })

  test('o lembrete é um ficheiro de calendário gerado no navegador, sem dados de saúde', async ({ page }) => {
    const external: string[] = []
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('blob:')) {
        external.push(request.url())
      }
    })
    await page.goto('./')
    await page.getByRole('group', { name: 'Zonas do corpo' }).getByRole('button', { name: 'Costas' }).click()
    await result(page).getByRole('button', { name: 'Nenhum destes' }).click()
    const runner = result(page).locator('.step-runner')
    await runner.getByRole('radio', { name: '6', exact: true }).check()
    await runner.getByRole('button', { name: 'Começar' }).click()
    await runner.getByRole('button', { name: 'Terminar agora' }).click()
    await runner.getByRole('radio', { name: '4', exact: true }).check()
    await runner.getByRole('button', { name: 'Ver o que mudou' }).click()

    const downloading = page.waitForEvent('download')
    await runner.getByRole('button', { name: 'Lembrar-me de repetir daqui a 2 dias' }).click()
    const download = await downloading
    expect(download.suggestedFilename()).toBe('somasignal-lembrete.ics')
    const stream = await download.createReadStream()
    const chunks: Buffer[] = []
    for await (const chunk of stream) {
      chunks.push(chunk as Buffer)
    }
    const ics = Buffer.concat(chunks).toString('utf8')
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).not.toMatch(/Costas|Movimento suave|→/)
    await expect(runner.getByText(/Ficheiro de calendário descarregado/)).toBeVisible()
    expect(external).toEqual([])
  })
})

test.describe('parceiros', () => {
  test('o contacto está sempre à mão, mesmo em ecrã estreito', async ({ page }) => {
    await page.goto('./')
    const link = page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Contacto' })
    await expect(link).toBeVisible()
    await expect(page.locator('.hero').getByRole('link', { name: /Vê o que procuramos/ })).toHaveAttribute('href', '#contacto')
    await link.click()
    await expect(page.getByRole('heading', { name: 'Trabalhas em saúde, dor ou investimento?' })).toBeInViewport()
  })

  test('o endereço copia-se sem depender de um programa de email', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('./')
    const partners = page.locator('#contacto')
    const mailto = await partners.getByRole('link', { name: 'Falar com a equipa' }).getAttribute('href')
    expect(mailto).toMatch(/^mailto:somasignal@cognixhub\.com\?subject=/)
    expect(decodeURIComponent(mailto ?? '')).toContain('Sou: (profissional de saúde / clínica ou equipa / investidor / outro)')

    await partners.getByRole('button', { name: 'Copiar endereço' }).click()
    await expect(partners.getByText('Endereço copiado.')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('somasignal@cognixhub.com')
  })

  test('mostra um resumo de exemplo sem obrigar a fazer o percurso', async ({ page }) => {
    await page.goto('./')
    const sample = page.locator('#contacto details.sample')
    await sample.getByText('Ver um resumo de exemplo, como chega à consulta').click()
    await expect(sample.getByText(/Exemplo ilustrativo/)).toBeVisible()
    const text = sample.getByLabel('Resumo de exemplo')
    await expect(text).toContainText('Sinais de alerta que confirmei não ter:')
    await expect(text).toContainText('antes 6, depois 4')
    await expectNoSeriousA11yIssues(page)
  })

  for (const width of [320, 360]) {
    test(`a barra de topo cabe num telemóvel de ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 })
      await page.goto('./')
      const nav = page.getByRole('navigation', { name: 'Principal' })
      await expect(nav.getByRole('link', { name: 'Contacto' })).toBeInViewport({ ratio: 1 })
      await expect(nav.getByRole('link', { name: 'Experimentar' })).toBeInViewport({ ratio: 1 })
      const bar = await page.locator('.topbar').evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(bar).toBeLessThanOrEqual(0)

      // A 320 px as etiquetas do mapa transbordavam 4 px com letras do Linux (auditoria de 10/12/2026).
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') ?? '')}`.slice(0, 50))
          .slice(0, 6),
      )
      expect(offenders).toEqual([])
    })
  }
})

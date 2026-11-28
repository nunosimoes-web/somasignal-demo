import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
const head = html.slice(0, html.indexOf('</head>'))
const tags = html.match(/<script\b[^>]*analytics\.paginasemetaforas\.pt[^>]*>/g) ?? []

describe('medição Umami (sem cookies, 1 website só desta demo)', () => {
  it('tem exatamente uma tag, no <head>, com o website da demo', () => {
    expect(tags).toHaveLength(1)
    expect(head).toContain(tags[0])
    expect(tags[0]).toContain('data-website-id="ebee487f-e7e3-4d9a-aba4-995658120711"')
    expect(tags[0]).toMatch(/\sdefer\s/)
  })

  it('só conta no domínio da demo, respeita Do Not Track e não envia query nem hash', () => {
    expect(tags[0]).toContain('data-domains="nunosimoes-web.github.io"')
    expect(tags[0]).toContain('data-do-not-track="true"')
    expect(tags[0]).toContain('data-exclude-search="true"')
    expect(tags[0]).toContain('data-exclude-hash="true"')
  })

  it('não usa o website de outro site do portefólio', () => {
    expect(html).not.toContain('3768b05f-cacd-4d94-98c7-ec1f885e7110') // cognixhub.com
    expect(html).not.toContain('876a846b-d38c-4a75-948c-512442623667') // paginasemetaforas.pt
  })
})

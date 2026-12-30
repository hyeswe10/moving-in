import type { Clause } from '../types'

/** 고른 문구에 번호를 붙여 한 덩어리로 만든다 */
export const clauseText = (clauses: Pick<Clause, 'body'>[]) =>
  clauses.length === 1 ? clauses[0].body : clauses.map((c, i) => `${i + 1}. ${c.body}`).join('\n\n')

/** 날짜나 금액을 O로 비워 둔 칸이 남았는지 */
export const hasBlank = (body: string) => /O/.test(body)

/** 복사는 https 주소나 localhost에서만 된다. 실패하면 false */
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

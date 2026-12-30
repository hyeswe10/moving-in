import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { CHECK_OPTIONS, checkFields, checkGroups } from '../constants/checkFields'
import { houseFields } from '../constants/houseFields'
import { useData } from '../hooks/useStore'
import type { House } from '../types'

interface Row {
  label: string
  show: (h: House) => string | null
}

const isPrice = (f: { group: string }) => f.group === '가격'
const inHeader = ['아파트명', '동', '호수']
const groups: { title: string; rows: Row[] }[] = [
  { title: '가격', rows: houseFields.filter(isPrice) },
  { title: '집 정보', rows: houseFields.filter((f) => !isPrice(f) && !inHeader.includes(f.label)) },
  ...checkGroups.map((g) => ({
    title: `현장 체크: ${g}`,
    rows: checkFields
      .filter((c) => c.group === g)
      .map((c) => ({
        label: c.label,
        show: (h: House) => CHECK_OPTIONS.find((o) => o.value === h.checks[c.key])?.label ?? null,
      })),
  })),
  { title: '기록', rows: [{ label: '메모', show: (h) => h.memo }] },
]

export const Compare = () => {
  const [params] = useSearchParams()
  const { houses: all } = useData()
  const ids = [...new Set((params.get('ids') ?? '').split(','))]
  const houses = ids.flatMap((id) => all.find((h) => h.id === id) ?? []).slice(0, 3)

  if (houses.length < 2)
    return (
      <>
        <PageHeader title="집 비교" back="/houses" />
        <div className="page empty">
          <p>비교하려면 집이 2곳 이상 필요해요.</p>
          <Link className="button" to="/houses">
            집 고르기
          </Link>
        </div>
      </>
    )

  return (
    <>
      <PageHeader title="집 비교" back="/houses" />
      <div className="page">
        <p className="lead">서로 다른 줄은 진하게 표시했어요</p>
        <div className="compare-card">
        <table className="compare">
          <thead>
            <tr>
              <th scope="col">항목</th>
              {houses.map((h) => (
                <th key={h.id} scope="col">
                  <Link to={`/houses/${h.id}`}>{h.apt_name}</Link>
                  <small>{[h.dong && `${h.dong}동`, h.ho && `${h.ho}호`].filter(Boolean).join(' ')}</small>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.title}>
              <tr className="compare-group">
                <th colSpan={houses.length + 1} scope="colgroup">
                  {g.title}
                </th>
              </tr>
              {g.rows.map((r) => {
                const values = houses.map(r.show)
                return (
                  <tr key={r.label} className={new Set(values).size > 1 ? 'is-different' : undefined}>
                    <th scope="row">{r.label}</th>
                    {values.map((v, i) => (
                      <td key={houses[i].id} data-value={v}>
                        {v ?? '–'}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
        </div>
      </div>
    </>
  )
}

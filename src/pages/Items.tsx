import { useState } from 'react'
import { Icon } from '../components/Icon'
import { NumberInput } from '../components/Inputs'
import { PageHeader } from '../components/PageHeader'
import { SaveStatus } from '../components/SaveStatus'
import { Sheet } from '../components/Sheet'
import { useAutoSave } from '../hooks/useAutoSave'
import { useData, useStore } from '../hooks/useStore'
import { itemTotals, won } from '../lib/money'
import { toast } from '../lib/toast'
import { uuid } from '../lib/uuid'
import type { Item, ItemKind } from '../types'

const BIG_WASTE = '대형폐기물 신고'

const KINDS: { kind: ItemKind; title: string; done: string }[] = [
  { kind: 'buy', title: '살 것', done: '샀어요' },
  { kind: 'take', title: '가져갈 것', done: '챙겼어요' },
  { kind: 'toss', title: '버릴 것', done: '버렸어요' },
]

const ItemSheet = ({ item, onClose }: { item: Item; onClose: () => void }) => {
  const store = useStore()
  const { row, set, missing, state, retry } = useAutoSave('items', item.id, item, ['name'])
  const remove = async () => {
    onClose()
    toast('물건을 지웠어요', () => store.create('items', row, true))
    if (!(await store.remove('items', row.id))) toast('지우지 못했어요. 인터넷을 확인해 주세요')
  }
  return (
    <Sheet title="물건 수정" side={<SaveStatus state={state} retry={retry} />} onClose={onClose}>
      <label className="field">
        <span className="field-label">이름</span>
        <input type="text" value={row.name} onChange={(e) => set({ name: e.target.value })} />
        {missing && <span className="note is-warn">이름을 적어 주세요</span>}
      </label>
      {row.kind === 'buy' && (
        <div className="field">
          <p className="field-label">예상 가격</p>
          <NumberInput label="예상 가격" unit="원" value={row.price} onChange={(price) => set({ price })} />
        </div>
      )}
      {row.kind === 'toss' && (
        <label className="check-line">
          <input
            type="checkbox"
            checked={row.memo === BIG_WASTE}
            onChange={(e) => set({ memo: e.target.checked ? BIG_WASTE : null })}
          />
          큰 물건이라 {BIG_WASTE}가 필요해요
        </label>
      )}
      <button type="button" className="button is-danger-quiet" onClick={() => void remove()}>
        물건 삭제
      </button>
    </Sheet>
  )
}

const AddItem = ({ kind, title }: { kind: ItemKind; title: string }) => {
  const store = useStore()
  const [name, setName] = useState('')
  return (
    <form
      className="add-item"
      onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim()) return
        store.create(
          'items',
          { id: uuid(), kind, name: name.trim(), price: null, memo: null, is_done: false, created_at: new Date().toISOString() },
          true,
        )
        setName('')
      }}
    >
      <input
        type="text"
        enterKeyHint="done"
        autoComplete="off"
        aria-label={`${title} 이름`}
        placeholder="이름을 적고 Enter"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit" className="button">
        추가
      </button>
    </form>
  )
}

export const Items = () => {
  const store = useStore()
  const { items } = useData()
  const [openId, setOpenId] = useState<string | null>(null)
  const open = items.find((i) => i.id === openId)
  const total = itemTotals(items)

  return (
    <>
      <PageHeader title="이사 물건">
        <span className="count">
          {items.filter((i) => i.is_done).length}/{items.length} 완료
        </span>
      </PageHeader>
      <div className="page">
        <dl className="totals">
          <div className="is-main">
            <dt>예상 합계</dt>
            <dd>{won(total.estimate)}원</dd>
          </div>
          <div>
            <dt>남은 금액</dt>
            <dd>{won(total.left)}원</dd>
          </div>
        </dl>
        <div className="item-columns">
          {KINDS.map(({ kind, title, done }) => {
            const rows = items
              .filter((i) => i.kind === kind)
              .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
            return (
              <section key={kind} className="panel">
                <div className="section-head">
                  <h2>{title}</h2>
                  <span className="count">
                    {rows.filter((r) => r.is_done).length}/{rows.length}
                  </span>
                </div>
                <AddItem kind={kind} title={title} />
                <ul className="rows">
                  {rows.map((i) => (
                    <li key={i.id} className={i.is_done ? 'row is-done' : 'row'}>
                      <label className="row-label">
                        <span className="row-check">
                          <input
                            type="checkbox"
                            aria-label={`${i.name} ${done}`}
                            checked={i.is_done}
                            onChange={() => store.edit('items', i.id, { is_done: !i.is_done }, true)}
                          />
                        </span>
                        <span className="row-body">
                          <span className="row-title">{i.name}</span>
                          {i.memo && <span className="row-sub">{i.memo}</span>}
                        </span>
                      </label>
                      {kind === 'buy' ? (
                        <button type="button" className="price-button" aria-label={`${i.name} 가격과 이름 수정`} onClick={() => setOpenId(i.id)}>
                          {i.price === null ? '가격 적기' : won(i.price)}
                        </button>
                      ) : (
                        <button type="button" className="icon-button" aria-label={`${i.name} 수정`} onClick={() => setOpenId(i.id)}>
                          <Icon name="edit" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                {!rows.length && <p className="empty">아직 적은 물건이 없어요</p>}
              </section>
            )
          })}
        </div>
      </div>
      {open && <ItemSheet key={open.id} item={open} onClose={() => setOpenId(null)} />}
    </>
  )
}

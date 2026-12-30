import { useState } from 'react'
import { supabase } from '../lib/supabase'

const messages: Record<string, string> = {
  invalid_credentials: '이메일이나 비밀번호가 맞지 않아요',
  email_not_confirmed: '메일함에서 확인 링크를 먼저 눌러 주세요',
  over_request_rate_limit: '너무 여러 번 시도했어요. 잠시 뒤 다시 시도해 주세요',
}

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const submit = async () => {
    if (!supabase) return
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMessage(messages[error.code ?? ''] ?? '연결하지 못했어요. 인터넷을 확인하고 다시 시도해 주세요')
  }

  return (
    <main className="login">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <h1>이사 노트</h1>
        <p>집 보러 간 자리에서 기록하고, 계약과 이삿짐까지 챙기세요.</p>
        <label className="field">
          <span className="field-label">이메일</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">비밀번호</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {message && (
          <p className="note is-warn" role="alert">
            {message}
          </p>
        )}
        <button type="submit" className="button is-primary" disabled={busy}>
          {busy ? '확인 중' : '로그인'}
        </button>
      </form>
    </main>
  )
}

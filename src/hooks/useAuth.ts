import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/** undefined: 확인 중, null: 로그인 안 함, 글자: 사용자 id */
export const useAuth = () => {
  const [userId, setUserId] = useState<string | null | undefined>(supabase ? undefined : 'local')
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  return userId
}

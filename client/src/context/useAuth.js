import { useContext } from 'react'
import { AuthContext } from './AuthContext'

export function useAuth() {
  const deger = useContext(AuthContext)
  if (!deger) {
    throw new Error('useAuth, AuthProvider içinde kullanılmalı')
  }
  return deger
}
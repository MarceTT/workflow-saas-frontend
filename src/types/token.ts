export interface PersonalAccessToken {
  id: number
  name: string
  token?: string // Only returned when creating
  abilities: string[]
  last_used_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateTokenData {
  name: string
  abilities?: string[]
  expires_at?: string
}

export interface TokenUsage {
  requests_count: number
  last_request_at: string | null
  requests_per_day: Array<{
    date: string
    count: number
  }>
}
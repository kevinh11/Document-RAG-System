import { useState, useCallback } from 'react'
import axios from 'axios'

interface UseRequestOptions {
  headers?: Record<string, string>
  baseURL?: string
}

interface UseRequestReturn<T = any> {
  data: T | null
  loading: boolean
  error: string | null
  execute: (url: string, method?: string, requestData?: any) => Promise<T>
}

const useRequest = <T = any>(
  options: UseRequestOptions = {}
): UseRequestReturn<T> => {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(
    async (url: string, method: string = 'GET', requestData?: any): Promise<T> => {
      setLoading(true)
      setError(null)

      try {
        const isFormData = requestData instanceof FormData

        const response = await axios({
          url,                     // <-- IMPORTANT: relative path only
          method,
          data: requestData,
          baseURL: options.baseURL ?? 'http://localhost:8000',
          headers: {
            ...options.headers,
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
          },
        })

        setData(response.data)
        return response.data
      } catch (err: any) {
        const msg =
          err.response?.data?.response_msg ||
          err.message ||
          'Request failed'
        setError(msg)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [options.baseURL, options.headers]
  )

  return { data, loading, error, execute }
}

export default useRequest

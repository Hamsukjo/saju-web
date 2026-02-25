import { createClient } from './supabase/server'

const FASTAPI_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

async function getAuthHeaders() {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session?.access_token) {
        throw new Error('Unauthorized: No access token')
    }

    return {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json'
    }
}

export async function fetchFromAPI(endpoint: string, options: RequestInit = {}) {
    const headers = await getAuthHeaders()

    const response = await fetch(`${FASTAPI_URL}${endpoint}`, {
        ...options,
        headers: {
            ...headers,
            ...options.headers,
        }
    })

    if (!response.ok) {
        const errorDetails = await response.text()
        throw new Error(`API Request failed: ${response.status} - ${errorDetails}`)
    }

    return response.json()
}

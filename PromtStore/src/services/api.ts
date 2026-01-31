const API_BASE = 'http://localhost:3000/api'

export interface PromptMetadata {
    id: number
    prompt_name: string
    prompt_description: string
    test_case_1_question: string
    test_case_1_answer: string
    test_case_2_question: string
    test_case_2_answer: string
    prompt_price: string
    // aes_key removed
    contract_id?: number
    encrypted_content_url: string
    created_at: string
    category: string
    seller: string
    sales: number
}

export interface CreatePromptRequest {
    prompt_name: string
    prompt_description: string
    prompt_content: string
    test_case_1_question: string
    test_case_2_question: string
    prompt_price: string
    category?: string
    seller?: string
}

export interface CreatePromptResponse {
    id: number
    encrypted_content_url: string
    metadata_url: string
    created_at: string
}

/**
 * Fetch all prompts from REST API
 */
export async function fetchPrompts(): Promise<PromptMetadata[]> {
    const response = await fetch(`${API_BASE}/prompts`)
    if (!response.ok) {
        throw new Error('Failed to fetch prompts')
    }
    return response.json()
}

/**
 * Get single prompt metadata
 */
export async function fetchPrompt(id: number): Promise<PromptMetadata> {
    const response = await fetch(`${API_BASE}/prompts/${id}`)
    if (!response.ok) {
        throw new Error('Failed to fetch prompt')
    }
    return response.json()
}

/**
 * Create new prompt (server handles OpenAI + encryption)
 */
export async function createPrompt(data: CreatePromptRequest): Promise<CreatePromptResponse> {
    const response = await fetch(`${API_BASE}/prompts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })

    if (!response.ok) {
        const errorText = await response.text()
        try {
            const error = JSON.parse(errorText)
            throw new Error(error.error || 'Failed to create prompt')
        } catch {
            throw new Error(`Server error: ${errorText}`)
        }
    }

    return response.json()
}

/**
 * Get encrypted content (requires ownership verification)
 */
export async function fetchEncryptedContent(id: number): Promise<Blob> {
    const response = await fetch(`${API_BASE}/prompts/${id}/encrypted`)
    if (!response.ok) {
        throw new Error('Failed to fetch encrypted content')
    }
    return response.blob()
}

export async function requestDecryptionKey(listingId: number, signature: string, timestamp: number): Promise<string> {
    const response = await fetch(`${API_BASE}/prompts/decrypt`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            listing_id: listingId,
            signature: signature,
            timestamp: timestamp
        })
    })

    if (!response.ok) {
        let errorMsg = 'Decryption request failed'
        try {
            const error = await response.json()
            errorMsg = error.error || errorMsg
        } catch {
            const text = await response.text()
            errorMsg = text || errorMsg
        }
        throw new Error(errorMsg)
    }

    const data = await response.json()
    return data.aes_key
}

export async function updatePromptContractId(id: number, contractId: number): Promise<void> {
    const response = await fetch(`${API_BASE}/prompts/${id}/contract`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contract_id: contractId
        })
    })

    if (!response.ok) {
        throw new Error('Failed to update contract ID')
    }
}

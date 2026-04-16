import { NextResponse } from 'next/server'
import { firebaseConfig } from '@/lib/firebase'

const FIREBASE_PROJECT_ID = firebaseConfig.projectId
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`

export async function POST(request) {
  try {
    const payload = await request.json()
    const response = await fetch(`${FIRESTORE_BASE_URL}/enquiries?key=${firebaseConfig.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          name: { stringValue: payload.name || '' },
          email: { stringValue: payload.email || '' },
          phone: { stringValue: payload.phone || '' },
          message: { stringValue: payload.message || '' },
          status: { stringValue: payload.status || 'new' },
          source: { stringValue: payload.source || 'website' },
          createdAt: { timestampValue: payload.createdAt || new Date().toISOString() },
        },
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      return NextResponse.json({ error }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}

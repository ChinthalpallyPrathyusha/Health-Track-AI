import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'

const MOCK_SYMPTOMS = [
  'Fever',
  'Headache',
  'Cough',
  'Runny nose',
  'Sneezing',
  'Sore throat',
  'Fatigue',
]

const MOCK_MODEL_INFO = {
  model_type: 'RandomForestClassifier',
  total_records: 480,
  num_classes: 12,
  classes: ['Common Cold', 'Influenza', 'Migraine'],
  metrics: {
    accuracy: 0.8438,
    f1_weighted: 0.8384,
  },
}

const MOCK_PREDICT_RESPONSE = {
  recognized_symptoms: ['Runny nose', 'Sneezing'],
  unknown_symptoms: [],
  inconclusive: false,
  inconclusive_reason: null,
  notes: 'Started this morning',
  analyzed_at: '2026-12-14T18:00:00Z',
  predictions: [
    {
      rank: 1,
      rank_label: 'Top Match',
      condition: 'Common Cold',
      confidence: 71.5,
      probability: 0.715,
      description: 'A common viral infection of the upper respiratory tract.',
      associated_symptoms: ['Runny nose', 'Sneezing', 'Sore throat'],
      general_guidance: 'Rest and stay hydrated.',
    },
    {
      rank: 2,
      rank_label: 'Second Match',
      condition: 'Allergy',
      confidence: 20.0,
      probability: 0.2,
      description: 'An immune response triggered by environmental allergens.',
      associated_symptoms: ['Sneezing', 'Runny nose', 'Itching'],
      general_guidance: 'Limit exposure to triggers.',
    },
    {
      rank: 3,
      rank_label: 'Third Match',
      condition: 'Sinusitis',
      confidence: 8.5,
      probability: 0.085,
      description: 'Inflammation of the sinus cavities.',
      associated_symptoms: ['Nasal congestion', 'Headache'],
      general_guidance: 'Consider consulting a healthcare provider.',
    },
  ],
}

function createJsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name) =>
        name.toLowerCase() === 'content-type' ? 'application/json' : null,
    },
    json: () => Promise.resolve(data),
  })
}

describe('HealthTrack AI Frontend Workflows', () => {
  let savedAssessments = []

  beforeEach(() => {
    savedAssessments = []
    vi.restoreAllMocks()

    globalThis.fetch = vi.fn((url, options = {}) => {
      const method = (options.method || 'GET').toUpperCase()

      if (url.endsWith('/health')) {
        return createJsonResponse({ status: 'ok', model_ready: true })
      }
      if (url.endsWith('/symptoms')) {
        return createJsonResponse({
          symptoms: MOCK_SYMPTOMS,
          count: MOCK_SYMPTOMS.length,
        })
      }
      if (url.endsWith('/model-info')) {
        return createJsonResponse(MOCK_MODEL_INFO)
      }
      if (url.endsWith('/history') && method === 'GET') {
        return createJsonResponse({
          assessments: savedAssessments,
          total: savedAssessments.length,
        })
      }
      if (url.endsWith('/predict') && method === 'POST') {
        return createJsonResponse(MOCK_PREDICT_RESPONSE)
      }
      if (url.endsWith('/save-result') && method === 'POST') {
        const body = JSON.parse(options.body)
        const saved = {
          id: 1,
          selected_symptoms: body.selected_symptoms,
          predictions: body.predictions,
          top_condition: body.predictions[0].condition,
          top_confidence: body.predictions[0].confidence,
          notes: body.notes || '',
          inconclusive: Boolean(body.inconclusive),
          created_at: body.analyzed_at,
        }
        savedAssessments = [saved]
        return createJsonResponse({ message: 'Saved', assessment: saved }, 201)
      }
      return createJsonResponse({ error: 'Not found' }, 404)
    })
  })

  it('shows exact validation error when submitting without symptoms and does not call backend', async () => {
    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Your Health Insights, Powered by AI')).toBeInTheDocument()
    })

    await user.click(screen.getAllByRole('button', { name: /Check Your Symptoms/i })[0])

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Runny nose' })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /Analyze Symptoms/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter at least one symptom'
    )

    const predictCalls = globalThis.fetch.mock.calls.filter(([u]) =>
      u.endsWith('/predict')
    )
    expect(predictCalls).toHaveLength(0)
  })

  it('allows selecting and removing symptoms, displays top 3 results, and saves results', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getAllByRole('button', { name: /Check Your Symptoms/i })[0])

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Runny nose' })).toBeInTheDocument()
    })

    // Select 3 symptoms, then remove 1
    await user.click(screen.getByRole('button', { name: 'Runny nose' }))
    await user.click(screen.getByRole('button', { name: 'Sneezing' }))
    await user.click(screen.getByRole('button', { name: 'Fever' }))
    expect(screen.getByText('Selected Symptoms (3)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove Fever' }))
    expect(screen.getByText('Selected Symptoms (2)')).toBeInTheDocument()

    // Analyze symptoms
    await user.click(screen.getByRole('button', { name: /Analyze Symptoms/i }))

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: 'Your Health Insights' })
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Common Cold')).toBeInTheDocument()
    expect(screen.getByText('71.5%')).toBeInTheDocument()
    expect(screen.getByText('Allergy')).toBeInTheDocument()
    expect(screen.getByText('Sinusitis')).toBeInTheDocument()
    expect(screen.getByText('Top Match')).toBeInTheDocument()
    expect(screen.getByText('Second Match')).toBeInTheDocument()
    expect(screen.getByText('Third Match')).toBeInTheDocument()

    // Save results
    await user.click(screen.getByRole('button', { name: /Save Results/i }))

    await waitFor(() => {
      expect(screen.getByText('Saved to Reports')).toBeInTheDocument()
    })

    // Navigate to My Health Reports and verify saved item appears
    await user.click(screen.getByRole('button', { name: /My Health Reports/i }))
    await waitFor(() => {
      expect(screen.getByText('#1')).toBeInTheDocument()
    })
  })

  it('displays prediction error message when prediction endpoint fails', async () => {
    const user = userEvent.setup()
    const baseFetch = globalThis.fetch
    globalThis.fetch = vi.fn((url, options = {}) => {
      if (url.endsWith('/predict')) {
        return createJsonResponse(
          { error: 'Unable to predict conditions at this time' },
          503
        )
      }
      return baseFetch(url, options)
    })

    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /Check Your Symptoms/i })[0])

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Fever' })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Fever' }))
    await user.click(screen.getByRole('button', { name: /Analyze Symptoms/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Unable to predict conditions at this time'
      )
    })
  })
})

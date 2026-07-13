import { useState } from 'react'

export const EVENT_TYPE_PRESETS = [
  'applied',
  'hr_screen_scheduled',
  'hr_screen',
  'phone_screen',
  'technical_interview',
  'onsite_interview',
  'take_home_assignment',
  'reference_check',
  'offer_received',
  'offer_negotiation',
  'rejected',
  'withdrew',
  'follow_up',
  'other',
] as const

export const EVENT_TYPE_LABELS: Record<string, string> = {
  applied: 'Applied',
  hr_screen_scheduled: 'HR Screen Scheduled',
  hr_screen: 'HR Screen',
  phone_screen: 'Phone Screen',
  technical_interview: 'Technical Interview',
  onsite_interview: 'Onsite Interview',
  take_home_assignment: 'Take-home Assignment',
  reference_check: 'Reference Check',
  offer_received: 'Offer Received',
  offer_negotiation: 'Offer Negotiation',
  rejected: 'Rejected',
  withdrew: 'Withdrew',
  follow_up: 'Follow Up',
  other: 'Other',
}

export function eventTypeLabel(eventType: string): string {
  return EVENT_TYPE_LABELS[eventType] ?? eventType
}

interface EventTypeSelectProps {
  value: string
  onChange: (value: string) => void
}

export function EventTypeSelect({ value, onChange }: EventTypeSelectProps) {
  const [customMode, setCustomMode] = useState(
    () => value !== '' && !(EVENT_TYPE_PRESETS as readonly string[]).includes(value),
  )

  if (customMode) {
    return (
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="custom event type"
          className="w-full rounded-md border border-gray-300 px-2 py-1"
        />
        <button
          type="button"
          onClick={() => {
            setCustomMode(false)
            onChange(EVENT_TYPE_PRESETS[0])
          }}
          className="shrink-0 text-sm text-gray-500 underline"
        >
          presets
        </button>
      </div>
    )
  }

  return (
    <select
      value={value}
      onChange={(e) => {
        if (e.target.value === '__custom__') {
          setCustomMode(true)
          onChange('')
        } else {
          onChange(e.target.value)
        }
      }}
      className="w-full rounded-md border border-gray-300 px-2 py-1"
    >
      {EVENT_TYPE_PRESETS.map((preset) => (
        <option key={preset} value={preset}>
          {eventTypeLabel(preset)}
        </option>
      ))}
      <option value="__custom__">Other / custom…</option>
    </select>
  )
}

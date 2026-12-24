import { useState } from 'react'
import { addActivity } from '../api'

const TYPES = ['RUNNING', 'WALKING', 'CYCLING', 'SWIMMING', 'WEIGHT_TRAINING', 'YOGA', 'HIIT', 'CARDIO', 'STRETCHING', 'OTHER']

export default function ActivityForm({ onAdded }) {
  const [form, setForm] = useState({ type: 'RUNNING', duration: '', caloriesBurned: '' })
  const [error, setError] = useState('')

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await addActivity({
        type: form.type,
        duration: Number(form.duration),
        caloriesBurned: Number(form.caloriesBurned),
        startTime: new Date().toISOString().slice(0, 19),
        additionalMetrics: {},
      })
      setForm({ type: 'RUNNING', duration: '', caloriesBurned: '' })
      onAdded()
    } catch (err) {
      setError('Could not save the activity. Are all services running?')
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h3>Add a workout</h3>
      <select name="type" value={form.type} onChange={update}>
        {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <input name="duration" type="number" min="1" placeholder="Duration (minutes)" value={form.duration} onChange={update} required />
      <input name="caloriesBurned" type="number" min="0" placeholder="Calories burned" value={form.caloriesBurned} onChange={update} required />
      <button type="submit">Add</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

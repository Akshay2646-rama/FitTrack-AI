import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getActivity, getRecommendation } from '../api'

export default function ActivityDetailPage() {
  const { id } = useParams()
  const [activity, setActivity] = useState(null)
  const [rec, setRec] = useState(null)

  useEffect(() => {
    getActivity(id).then((res) => setActivity(res.data))
    // The AI works in the background, so we check every 3 seconds until the tip is ready
    const check = () => getRecommendation(id).then((res) => setRec(res.data)).catch(() => {})
    check()
    const timer = setInterval(check, 3000)
    return () => clearInterval(timer)
  }, [id])

  if (!activity) return <p>Loading...</p>

  return (
    <>
      <Link to="/activities">← Back</Link>
      <div className="card">
        <h3>{activity.type}</h3>
        <p>{activity.duration} minutes · {activity.caloriesBurned} kcal</p>
      </div>
      <div className="card">
        <h3>🤖 AI coach</h3>
        {!rec && <p className="muted">The AI is analysing your workout... (a few seconds)</p>}
        {rec && (
          <>
            <p>{rec.recommendation}</p>
            <Section title="Improvements" items={rec.improvements} />
            <Section title="Next workout ideas" items={rec.suggestions} />
            <Section title="Safety tips" items={rec.safety} />
          </>
        )}
      </div>
    </>
  )
}

function Section({ title, items }) {
  if (!items?.length) return null
  return (
    <>
      <h4>{title}</h4>
      <ul>{items.map((i, n) => <li key={n}>{i}</li>)}</ul>
    </>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getActivities } from '../api'
import ActivityForm from '../components/ActivityForm'

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([])

  const load = () => getActivities().then((res) => setActivities(res.data)).catch(() => setActivities([]))

  useEffect(() => { load() }, [])

  return (
    <>
      <ActivityForm onAdded={load} />
      <h3>Your workouts</h3>
      {activities.length === 0 && <p className="muted">No workouts yet. Add your first one above!</p>}
      <div className="grid">
        {activities.map((a) => (
          <Link to={`/activities/${a.id}`} key={a.id} className="card activity">
            <strong>{a.type}</strong>
            <span>{a.duration} min · {a.caloriesBurned} kcal</span>
            <span className="muted">{a.startTime?.replace('T', ' ').slice(0, 16)}</span>
          </Link>
        ))}
      </div>
    </>
  )
}

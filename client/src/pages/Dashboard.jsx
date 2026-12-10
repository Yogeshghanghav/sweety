import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import ReadingForm from '../components/ReadingForm';
import { SLOT_LABELS, todayString, formatDate } from '../constants';

export default function Dashboard() {
  const [date, setDate] = useState(todayString());
  const [readings, setReadings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadReadings() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/readings', { params: { date } });
      setReadings(res.data.readings);
    } catch (err) {
      const errors = getErrors(err);
      setError(errors.general || errors.date || 'Could not load readings.');
    } finally {
      setLoading(false);
    }
  }

  // reload whenever the selected date changes
  useEffect(() => {
    setEditing(null);
    loadReadings();
  }, [date]);

  function handleDateChange(e) {
    if (e.target.value) setDate(e.target.value);
  }

  function handleSaved() {
    setEditing(null);
    loadReadings();
  }

  async function handleDelete(reading) {
    if (!window.confirm(`Delete the "${SLOT_LABELS[reading.slot]}" reading?`)) return;
    try {
      await api.delete(`/readings/${reading.id}`);
      if (editing && editing.id === reading.id) setEditing(null);
      loadReadings();
    } catch (err) {
      setError(getErrors(err).general || 'Could not delete the reading.');
    }
  }

  return (
    <>
      <div className="card">
        <label>
          Date
          <input type="date" value={date} max={todayString()} onChange={handleDateChange} />
        </label>
        <p className="muted">{readings.length} of 4 readings added for this day</p>
      </div>

      <ReadingForm date={date} editing={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />

      <div className="card">
        <h2>Readings for {formatDate(date)}</h2>
        {error && <p className="error-banner">{error}</p>}
        {loading ? (
          <p className="muted">Loading...</p>
        ) : readings.length === 0 ? (
          <p className="empty">No readings for this day yet. Add your first one above.</p>
        ) : (
          <ul className="reading-list">
            {readings.map((reading) => (
              <li key={reading.id}>
                <div>
                  <span className="slot">{SLOT_LABELS[reading.slot]}</span>
                  <strong>{reading.value} mg/dl</strong>
                </div>
                <div className="button-row">
                  <button className="btn-small" onClick={() => setEditing(reading)}>Edit</button>
                  <button className="btn-small btn-danger" onClick={() => handleDelete(reading)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

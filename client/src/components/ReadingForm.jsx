import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import { SLOTS, formatDate } from '../constants';

// Adds a new reading, or edits one when "editing" is set.
// The date comes from the date picker on the Dashboard.
export default function ReadingForm({ date, editing, onSaved, onCancel }) {
  const [slot, setSlot] = useState(SLOTS[0].value);
  const [value, setValue] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // fill the form when a reading is picked for editing, clear it otherwise
  useEffect(() => {
    if (editing) {
      setSlot(editing.slot);
      setValue(String(editing.value));
    } else {
      setValue('');
    }
    setErrors({});
  }, [editing, date]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSaving(true);

    const body = { date, slot, value };
    try {
      if (editing) {
        await api.put(`/readings/${editing.id}`, body);
      } else {
        await api.post('/readings', body);
      }
      setValue('');
      onSaved();
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setSaving(false);
    }
  }

  const bannerError = errors.date || errors.general;

  return (
    <div className="card">
      <h2>{editing ? 'Edit reading' : 'Add reading'} for {formatDate(date)}</h2>
      {bannerError && <p className="error-banner">{bannerError}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Time slot
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {errors.slot && <span className="field-error">{errors.slot}</span>}
        </label>
        <label>
          Glucose value (mg/dl)
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. 110"
          />
          {errors.value && <span className="field-error">{errors.value}</span>}
        </label>
        <div className="button-row">
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Update' : 'Add reading'}
          </button>
          {editing && (
            <button className="btn btn-secondary" type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

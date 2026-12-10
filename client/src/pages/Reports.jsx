import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import { SLOT_LABELS, todayString, formatDate } from '../constants';

function rangeText(report) {
  if (report.from === report.to) return formatDate(report.from);
  return `${formatDate(report.from)} - ${formatDate(report.to)}`;
}

function Summary({ summary }) {
  if (summary.empty) {
    return <p className="empty">No readings for this period yet.</p>;
  }
  return (
    <div className="stats">
      <div><span>Highest</span><strong>{summary.highest}</strong></div>
      <div><span>Lowest</span><strong>{summary.lowest}</strong></div>
      <div><span>Average</span><strong>{summary.average.toFixed(1)}</strong></div>
      <div><span>Readings</span><strong>{summary.count}</strong></div>
    </div>
  );
}

function ReportCard({ title, report }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="muted">{rangeText(report)}</p>
      <Summary summary={report.summary} />
      {/* only the daily report has a list of readings */}
      {report.readings && report.readings.length > 0 && (
        <ul className="reading-list">
          {report.readings.map((reading) => (
            <li key={reading.id}>
              <span className="slot">{SLOT_LABELS[reading.slot]}</span>
              <strong>{reading.value} mg/dl</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Reports() {
  const [date, setDate] = useState(todayString());
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReports() {
      setLoading(true);
      setError('');
      try {
        const params = { date };
        const [daily, monthToDate, monthly] = await Promise.all([
          api.get('/reports/daily', { params }),
          api.get('/reports/month-to-date', { params }),
          api.get('/reports/monthly', { params }),
        ]);
        setReports({ daily: daily.data, monthToDate: monthToDate.data, monthly: monthly.data });
      } catch (err) {
        const errors = getErrors(err);
        setError(errors.general || errors.date || 'Could not load reports.');
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, [date]);

  function handleDateChange(e) {
    if (e.target.value) setDate(e.target.value);
  }

  return (
    <>
      <div className="card">
        <label>
          Select date
          <input type="date" value={date} max={todayString()} onChange={handleDateChange} />
        </label>
      </div>

      {error && <p className="error-banner">{error}</p>}
      {loading && <p className="muted">Loading reports...</p>}

      {!loading && reports && (
        <>
          <ReportCard title="Daily report" report={reports.daily} />
          <ReportCard title="Month-to-date report" report={reports.monthToDate} />
          <ReportCard title="Monthly report (previous month)" report={reports.monthly} />
        </>
      )}
    </>
  );
}

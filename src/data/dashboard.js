const VALID_STATUSES = new Set(['present', 'absent', 'late']);

function formatShortDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

export function getAttendanceTrend(records, maxPoints = 7) {
  const entries = (records?.attendance || []).filter(
    (item) => item?.attendance_date && VALID_STATUSES.has(String(item.status || '').toLowerCase()),
  );
  if (!entries.length) return [];

  const byDate = new Map();
  for (const entry of entries) {
    const date = String(entry.attendance_date).slice(0, 10);
    const bucket = byDate.get(date) || { total: 0, present: 0 };
    bucket.total += 1;
    if (String(entry.status).toLowerCase() === 'present') bucket.present += 1;
    byDate.set(date, bucket);
  }

  const dates = Array.from(byDate.keys()).sort();
  if (dates.length <= maxPoints) {
    return dates.map((date) => {
      const { total, present } = byDate.get(date);
      return { label: formatShortDate(date), value: Math.round((present / total) * 100) };
    });
  }

  const points = [];
  for (let i = 0; i < maxPoints; i += 1) {
    const start = Math.floor((i * dates.length) / maxPoints);
    const end = Math.floor(((i + 1) * dates.length) / maxPoints);
    let total = 0;
    let present = 0;
    for (let j = start; j < end; j += 1) {
      const counts = byDate.get(dates[j]);
      total += counts.total;
      present += counts.present;
    }
    if (total > 0) {
      const firstLabel = formatShortDate(dates[start]);
      const lastLabel = dates[end - 1] !== dates[start] ? formatShortDate(dates[end - 1]).replace(/^[A-Za-z]+\s+/, '') : '';
      points.push({
        label: lastLabel ? `${firstLabel}–${lastLabel}` : firstLabel,
        value: Math.round((present / total) * 100),
      });
    }
  }
  return points;
}

export function getDashboardData(records) {
  return {
    totalStudents: records.student?.length ?? 0,
    totalFaculty: records.faculty?.length ?? 0,
    totalCourses: records.course?.length ?? 0,
    totalDepartments: records.department?.length ?? 0,
    recentStudents: (records.student || []).slice(-5).reverse(),
    attendanceTrend: getAttendanceTrend(records),
  };
}

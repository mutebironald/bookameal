import React from 'react';

const DAYS = [
  { key: 'monday',    value: 'Monday' },
  { key: 'tuesday',   value: 'Tuesday' },
  { key: 'wednesday', value: 'Wednesday' },
  { key: 'thursday',  value: 'Thursday' },
  { key: 'friday',    value: 'Friday' },
  { key: 'saturday',  value: 'Saturday' },
  { key: 'sunday',    value: 'Sunday' }
];

const Weekdays = ({ getMenu, activeDay }) => (
  <>
    {DAYS.map(day => (
      <button
        key={day.key}
        className={`day-btn${activeDay === day.key ? ' active' : ''}`}
        onClick={() => getMenu(day.key)}
      >
        {day.value}
      </button>
    ))}
  </>
);

export default Weekdays;

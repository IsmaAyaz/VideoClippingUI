import React from 'react';
import '../styles/StatBar.css';

export default function StatBar({ stats }) {
  return React.createElement(
    'div',
    { className: 'stat-bar' },
    stats.map((stat, i) =>
      React.createElement(
        'div',
        { key: i, className: 'stat-item' },
        React.createElement('span', { className: 'stat-value' }, stat.value),
        React.createElement('span', { className: 'stat-label' }, stat.label)
      )
    )
  );
}

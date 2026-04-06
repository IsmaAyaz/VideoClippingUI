import React from 'react';
import '../styles/Sidebar.css';

const ICON_SVG = {
  play: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('polygon', { points: '5 3 19 12 5 21 5 3' })
  ),
  music: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('path', { d: 'M9 18V5l12-2v13' }),
    React.createElement('circle', { cx: 6, cy: 18, r: 3 }),
    React.createElement('circle', { cx: 18, cy: 16, r: 3 })
  ),
  'file-text': React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
    React.createElement('polyline', { points: '14 2 14 8 20 8' }),
    React.createElement('line', { x1: 16, y1: 13, x2: 8, y2: 13 }),
    React.createElement('line', { x1: 16, y1: 17, x2: 8, y2: 17 }),
    React.createElement('polyline', { points: '10 9 9 9 8 9' })
  ),
  mic: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('path', { d: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z' }),
    React.createElement('path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }),
    React.createElement('line', { x1: 12, y1: 19, x2: 12, y2: 23 }),
    React.createElement('line', { x1: 8, y1: 23, x2: 16, y2: 23 })
  ),
  volume: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }),
    React.createElement('path', { d: 'M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07' })
  ),
  captions: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('rect', { x: 2, y: 5, width: 20, height: 14, rx: 2 }),
    React.createElement('line', { x1: 6, y1: 11, x2: 12, y2: 11 }),
    React.createElement('line', { x1: 14, y1: 11, x2: 18, y2: 11 }),
    React.createElement('line', { x1: 6, y1: 15, x2: 10, y2: 15 }),
    React.createElement('line', { x1: 12, y1: 15, x2: 18, y2: 15 })
  ),
  crop: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('path', { d: 'M6.13 1L6 16a2 2 0 0 0 2 2h15' }),
    React.createElement('path', { d: 'M1 6.13L16 6a2 2 0 0 1 2 2v15' })
  ),
  scissors: React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    React.createElement('circle', { cx: 6, cy: 6, r: 3 }),
    React.createElement('circle', { cx: 6, cy: 18, r: 3 }),
    React.createElement('line', { x1: 20, y1: 4, x2: 8.12, y2: 15.88 }),
    React.createElement('line', { x1: 14.47, y1: 14.48, x2: 20, y2: 20 }),
    React.createElement('line', { x1: 8.12, y1: 8.12, x2: 12, y2: 12 })
  ),
};

export default function Sidebar({ modules, activeModule, onModuleChange }) {
  return React.createElement(
    'aside',
    { className: 'sidebar' },

    // Logo
    React.createElement(
      'div',
      { className: 'sidebar-logo' },
      React.createElement(
        'div',
        { className: 'logo-icon' },
        React.createElement('span', { className: 'logo-plus' }, '+')
      ),
      React.createElement(
        'div',
        { className: 'logo-text' },
        React.createElement('span', { className: 'logo-name' }, 'ClipForge'),
        React.createElement('span', { className: 'logo-sub' }, 'AI VIDEO STUDIO')
      )
    ),

    // Tools label
    React.createElement('div', { className: 'sidebar-section-label' }, 'TOOLS'),

    // Nav items
    React.createElement(
      'nav',
      { className: 'sidebar-nav' },
      modules.map((mod) =>
        React.createElement(
          'button',
          {
            key: mod.id,
            className: `sidebar-nav-item ${activeModule === mod.id ? 'active' : ''}`,
            onClick: () => onModuleChange(mod.id),
          },
          React.createElement(
            'span',
            { className: 'nav-item-inner' },
            React.createElement('span', { className: 'nav-icon' }, ICON_SVG[mod.icon]),
            React.createElement('span', { className: 'nav-label' }, mod.label)
          ),
          mod.tag &&
            React.createElement('span', { className: 'nav-tag' }, mod.tag)
        )
      )
    ),

    // Footer
    React.createElement(
      'div',
      { className: 'sidebar-footer' },
      React.createElement(
        'div',
        { className: 'plan-badge' },
        React.createElement('div', { className: 'plan-dot' }),
        React.createElement(
          'div',
          { className: 'plan-info' },
          React.createElement('span', { className: 'plan-name' }, 'Studio Pro'),
          React.createElement('span', { className: 'plan-label' }, 'Active Plan')
        )
      )
    )
  );
}

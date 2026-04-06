import React from 'react';
import '../styles/ModuleHeader.css';

export default function ModuleHeader({ badge, title, titleHighlight, description }) {
  return React.createElement(
    'div',
    { className: 'module-header' },
    React.createElement(
      'div',
      { className: 'module-badge' },
      React.createElement('span', { className: 'badge-dot' }),
      badge
    ),
    React.createElement(
      'h1',
      { className: 'module-title' },
      title,
      ' ',
      React.createElement('span', { className: 'module-title-highlight' }, titleHighlight)
    ),
    React.createElement('p', { className: 'module-description' }, description)
  );
}

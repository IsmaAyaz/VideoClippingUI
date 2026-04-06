import React, { useState } from 'react';
import '../styles/UploadZone.css';

export default function UploadZone({ accepts = 'MP4, MOV, AVI', maxSize = 'Max 30 minutes · Up to 4K', onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && onFileSelect) onFileSelect(file);
  };

  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file && onFileSelect) onFileSelect(file);
  };

  return React.createElement(
    'div',
    {
      className: `upload-zone ${isDragging ? 'dragging' : ''}`,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
    React.createElement(
      'div',
      { className: 'upload-zone-inner' },
      React.createElement(
        'div',
        { className: 'upload-icon' },
        React.createElement(
          'svg',
          { width: 44, height: 44, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 },
          React.createElement('rect', { x: 2, y: 2, width: 20, height: 20, rx: 3, ry: 3 }),
          React.createElement('path', { d: 'M10 9l5 3-5 3V9z' }),
          React.createElement('line', { x1: 8, y1: 2, x2: 8, y2: 6 }),
          React.createElement('line', { x1: 16, y1: 2, x2: 16, y2: 6 }),
          React.createElement('line', { x1: 2, y1: 8, x2: 8, y2: 8 }),
          React.createElement('line', { x1: 16, y1: 8, x2: 22, y2: 8 })
        )
      ),
      React.createElement('h3', { className: 'upload-title' }, 'Drop your video here'),
      React.createElement(
        'p',
        { className: 'upload-meta' },
        `${accepts} · ${maxSize}`
      ),
      React.createElement(
        'label',
        { className: 'browse-btn' },
        'Browse Files',
        React.createElement('input', {
          type: 'file',
          accept: 'video/*,audio/*',
          style: { display: 'none' },
          onChange: handleChange,
        })
      )
    )
  );
}

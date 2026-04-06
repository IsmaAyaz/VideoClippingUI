import React, { useState } from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';
import './AspectRatio.css';

const RATIOS = ['9:16', '16:9', '1:1', '4:5', '4:3', '21:9'];

export default function AspectRatio() {
  const [selectedRatio, setSelectedRatio] = useState('9:16');

  const stats = [
    { value: selectedRatio, label: 'Target Ratio' },
    { value: 'AI', label: 'Reframe Mode' },
    { value: '4K', label: 'Max Output' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'SMART REFRAME',
      title: 'Reframe video to',
      titleHighlight: 'any aspect ratio',
      description: 'AI-powered smart reframing keeps your subject in frame as you change the output ratio for any platform.',
    }),
    React.createElement(
      'div',
      { className: 'ratio-grid' },
      RATIOS.map((ratio) =>
        React.createElement(
          'button',
          {
            key: ratio,
            className: `ratio-btn ${selectedRatio === ratio ? 'active' : ''}`,
            onClick: () => setSelectedRatio(ratio),
          },
          ratio
        )
      )
    ),
    React.createElement(UploadZone, {
      accepts: 'MP4, MOV, AVI',
      maxSize: 'Max 1 hour · Smart AI reframe',
    }),
    React.createElement(StatBar, { stats })
  );
}

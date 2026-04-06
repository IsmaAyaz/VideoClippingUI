import React from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';
import './VideoToClips.css';

export default function VideoToClips() {
  const stats = [
    { value: '30min', label: 'Max Duration' },
    { value: '9:16', label: 'Output Format' },
    { value: 'Auto', label: 'Subtitles' },
  ];

  return React.createElement(
    'div',
    { className: 'vtc-module' },
    React.createElement(ModuleHeader, {
      badge: 'AI-POWERED PIPELINE',
      title: 'Transform long videos',
      titleHighlight: 'into viral clips',
      description: 'Upload once. Our AI detects key moments, reframes to 9:16, and adds captions — ready to publish.',
    }),
    React.createElement(UploadZone, {
      accepts: 'MP4, MOV, AVI',
      maxSize: 'Max 30 minutes · Up to 4K',
    }),
    React.createElement(StatBar, { stats })
  );
}

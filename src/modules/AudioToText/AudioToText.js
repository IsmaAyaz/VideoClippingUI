import React from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';

export default function AudioToText() {
  const stats = [
    { value: '98%', label: 'Accuracy' },
    { value: 'MP3 / WAV', label: 'Input' },
    { value: 'Instant', label: 'Processing' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'SPEECH TO TEXT',
      title: 'Turn audio into',
      titleHighlight: 'perfect text',
      description: 'Upload any audio file and receive an accurate, timestamped transcript. Supports podcasts, meetings, interviews.',
    }),
    React.createElement(UploadZone, {
      accepts: 'MP3, WAV, AAC, FLAC, OGG',
      maxSize: 'Max 5 hours · Any sample rate',
    }),
    React.createElement(StatBar, { stats })
  );
}

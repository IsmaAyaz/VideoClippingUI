import React from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';

export default function VideoToText() {
  const stats = [
    { value: '99%', label: 'Accuracy' },
    { value: '50+', label: 'Languages' },
    { value: 'TXT / SRT', label: 'Export' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'AI TRANSCRIPTION',
      title: 'Transcribe videos',
      titleHighlight: 'in seconds',
      description: 'Upload your video and get a full transcript with timestamps. Export as plain text, SRT, or Word doc.',
    }),
    React.createElement(UploadZone, {
      accepts: 'MP4, MOV, AVI, MKV',
      maxSize: 'Max 3 hours · Supports 50+ languages',
    }),
    React.createElement(StatBar, { stats })
  );
}

import React from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';

export default function VideoToAudio() {
  const stats = [
    { value: 'MP3', label: 'Output Format' },
    { value: '320kbps', label: 'Quality' },
    { value: '2hr', label: 'Max Length' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'AUDIO EXTRACTION',
      title: 'Extract crystal-clear',
      titleHighlight: 'audio tracks',
      description: 'Pull high-quality audio from any video file. Export as MP3, WAV, or AAC — studio ready.',
    }),
    React.createElement(UploadZone, {
      accepts: 'MP4, MOV, AVI, MKV',
      maxSize: 'Max 2 hours · Up to 4K source',
    }),
    React.createElement(StatBar, { stats })
  );
}

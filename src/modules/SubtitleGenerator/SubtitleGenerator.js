import React from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import UploadZone from '../../components/UploadZone.js';
import StatBar from '../../components/StatBar.js';

export default function SubtitleGenerator() {
  const stats = [
    { value: 'Auto', label: 'Language Detection' },
    { value: 'SRT / VTT', label: 'Export Format' },
    { value: 'Styled', label: 'Caption Type' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'AUTO CAPTIONING',
      title: 'Generate subtitles',
      titleHighlight: 'automatically',
      description: 'Upload your video and get auto-generated, synced subtitles. Export as SRT or VTT for any platform.',
    }),
    React.createElement(UploadZone, {
      accepts: 'MP4, MOV, AVI, MKV',
      maxSize: 'Max 2 hours · Auto language detection',
    }),
    React.createElement(StatBar, { stats })
  );
}

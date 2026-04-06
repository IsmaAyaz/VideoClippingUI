import React from 'react';
import VideoToClips from '../modules/VideoToClips/VideoToClips.js';
import VideoToAudio from '../modules/VideoToAudio/VideoToAudio.js';
import VideoToText from '../modules/VideoToText/VideoToText.js';
import AudioToText from '../modules/AudioToText/AudioToText.js';
import TextToSpeech from '../modules/TextToSpeech/TextToSpeech.js';
import SubtitleGenerator from '../modules/SubtitleGenerator/SubtitleGenerator.js';
import AspectRatio from '../modules/AspectRatio/AspectRatio.js';
import ManualClipping from '../modules/ManualClipping/ManualClipping.js';
import '../styles/MainContent.css';

const MODULE_MAP = {
  'video-to-clips': VideoToClips,
  'video-to-audio': VideoToAudio,
  'video-to-text': VideoToText,
  'audio-to-text': AudioToText,
  'text-to-speech': TextToSpeech,
  'subtitle-generator': SubtitleGenerator,
  'aspect-ratio': AspectRatio,
  'manual-clipping': ManualClipping,
};

const MODULE_LABELS = {
  'video-to-clips': 'Reel Generator',
  'video-to-audio': 'Video to Audio',
  'video-to-text': 'Video to Text',
  'audio-to-text': 'Audio to Text',
  'text-to-speech': 'Text to Speech',
  'subtitle-generator': 'Subtitle Generator',
  'aspect-ratio': 'Vedio Resizer',
  'manual-clipping': 'Manual Clipping',
};

export default function MainContent({ activeModule }) {
  const ActiveComponent = MODULE_MAP[activeModule];
  const label = MODULE_LABELS[activeModule];

  return React.createElement(
    'main',
    { className: 'main-content' },
    React.createElement(
      'div',
      { className: 'breadcrumb' },
      React.createElement('span', { className: 'breadcrumb-parent' }, 'Studio'),
      React.createElement('span', { className: 'breadcrumb-sep' }, '/'),
      React.createElement('span', { className: 'breadcrumb-current' }, label)
    ),
    React.createElement(
      'div',
      { className: 'module-container' },
      ActiveComponent
        ? React.createElement(ActiveComponent)
        : React.createElement('div', { className: 'module-placeholder' }, 'Module not found')
    )
  );
}

import React, { useState } from 'react';
import ModuleHeader from '../../components/ModuleHeader.js';
import StatBar from '../../components/StatBar.js';
import './TextToSpeech.css';

const VOICES = ['Nova', 'Echo', 'Onyx', 'Shimmer', 'Fable'];

export default function TextToSpeech() {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Nova');

  const stats = [
    { value: '5', label: 'AI Voices' },
    { value: 'MP3', label: 'Output' },
    { value: 'HD', label: 'Quality' },
  ];

  return React.createElement(
    'div',
    { style: { maxWidth: '100%' } },
    React.createElement(ModuleHeader, {
      badge: 'AI VOICE SYNTHESIS',
      title: 'Convert text to',
      titleHighlight: 'natural speech',
      description: 'Paste your script and choose a voice. Our AI generates studio-quality voiceovers ready for any project.',
    }),
    React.createElement(
      'div',
      { className: 'tts-voices' },
      VOICES.map((voice) =>
        React.createElement(
          'button',
          {
            key: voice,
            className: `tts-voice-btn ${selectedVoice === voice ? 'active' : ''}`,
            onClick: () => setSelectedVoice(voice),
          },
          voice
        )
      )
    ),
    React.createElement(
      'textarea',
      {
        className: 'tts-textarea',
        placeholder: 'Paste your script here…',
        value: text,
        onChange: (e) => setText(e.target.value),
        rows: 8,
      }
    ),
    React.createElement(
      'button',
      { className: 'tts-generate-btn', disabled: !text.trim() },
      'Generate Audio'
    ),
    React.createElement(StatBar, { stats })
  );
}

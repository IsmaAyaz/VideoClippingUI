import React, { useState } from 'react';
import Sidebar from './components/Sidebar.js';
import MainContent from './components/MainContent.js';
import './styles/App.css';

const MODULES = [
  { id: 'video-to-clips', label: 'Reel Generator', tag: 'MAIN', icon: 'play' },
  { id: 'video-to-audio', label: 'Video to Audio', icon: 'music' },
  { id: 'video-to-text', label: 'Video to Text', icon: 'file-text' },
  { id: 'audio-to-text', label: 'Audio to Text', icon: 'mic' },
  { id: 'text-to-speech', label: 'Text to Speech', icon: 'volume' },
  { id: 'subtitle-generator', label: 'Subtitle Generator', icon: 'captions' },
  { id: 'aspect-ratio', label: 'Vedio Resizer', icon: 'crop' },
  { id: 'manual-clipping', label: 'Manual Clipping', icon: 'scissors' },
];

export default function App() {
  const [activeModule, setActiveModule] = useState('video-to-clips');

  return React.createElement(
    'div',
    { className: 'app-layout' },
    React.createElement(Sidebar, {
      modules: MODULES,
      activeModule,
      onModuleChange: setActiveModule,
    }),
    React.createElement(MainContent, {
      activeModule,
      modules: MODULES,
    })
  );
}

import React from 'react';
import { createRoot } from 'react-dom/client';
import AlgorithmVisualizer from './main.jsx';

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <AlgorithmVisualizer />
  </React.StrictMode>
);
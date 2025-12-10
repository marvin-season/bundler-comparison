// src/App.tsx
import React, { useState } from 'react';

export const App: React.FC = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="app-container">
      <h1>Hello from React!</h1>
      <p>Current count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <p>This is a test of different bundlers.</p>
    </div>
  );
};
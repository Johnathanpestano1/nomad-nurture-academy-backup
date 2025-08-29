import React from 'react';

export default function TestApp() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Test App Loading Successfully!</h1>
      <p>If you can see this, the React app is working.</p>
      <p>Current time: {new Date().toLocaleString()}</p>
    </div>
  );
}
import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { HistoryView } from './components/HistoryView';

function App() {
  const [view, setView] = useState<'dashboard' | 'history'>('dashboard');

  return (
    <main style={{ paddingBottom: '2rem' }}>
      {view === 'dashboard' ? (
        <Dashboard onNavigateHistory={() => setView('history')} />
      ) : (
        <HistoryView onBack={() => setView('dashboard')} />
      )}
    </main>
  )
}

export default App

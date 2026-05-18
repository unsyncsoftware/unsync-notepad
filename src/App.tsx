import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { SyncStatus } from './components/SyncStatus';
import { PairingModal } from './components/PairingModal';
import { IdentityManager } from './network/AntiGravityIdentity';
import { AntiGravityClient } from './network/AntiGravityClient';
import { AntiGravityProvider } from './network/AntiGravityProvider';
import { noteManager } from './store/NoteManager';
import type { AntiGravityIdentity } from './store/types';
import { Lock } from 'lucide-react';

function App() {
  const [identity, setIdentity] = useState<AntiGravityIdentity | null>(null);
  const [client, setClient] = useState<AntiGravityClient | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [showPairing, setShowPairing] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        await noteManager.whenSynced();

        const id = await IdentityManager.getOrGenerateIdentity();
        setIdentity(id);

        const agClient = new AntiGravityClient(id);
        new AntiGravityProvider(noteManager.doc, agClient);
        
        await agClient.connect();
        
        setClient(agClient);
      } catch (e) {
        console.error('Failed to initialize AntiGravity protocol', e);
      } finally {
        setIsInitializing(false);
      }
    };

    init();
  }, []);

  if (isInitializing) {
    return (
      <div className="app-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)' }}>Initializing AntiGravity Environment...</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '280px', borderRight: '1px solid var(--border)' }} className="glass">
        <Sidebar 
          activeNoteId={activeNoteId} 
          onSelectNote={setActiveNoteId} 
          onOpenPairing={() => setShowPairing(true)}
        />
        <div className="sidebar-footer">
          <SyncStatus client={client} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
            <Lock size={12} /> End-to-End Encrypted
          </div>
        </div>
      </div>
      
      <main className="main-content">
        {activeNoteId ? (
          <Editor noteId={activeNoteId} onDelete={() => setActiveNoteId(null)} />
        ) : (
          <div className="empty-state">
            <Lock size={48} opacity={0.2} />
            <div style={{ fontSize: '18px', fontWeight: 500 }}>Unsync Notepad</div>
            <div style={{ fontSize: '14px', maxWidth: '300px', textAlign: 'center' }}>
              Your notes are completely private, stored locally, and synced directly to your devices.
            </div>
            <button className="button" style={{ marginTop: '16px' }} onClick={() => setShowPairing(true)}>
              View Identity
            </button>
          </div>
        )}
      </main>

      {showPairing && (
        <PairingModal identity={identity} onClose={() => setShowPairing(false)} />
      )}
    </div>
  );
}

export default App;

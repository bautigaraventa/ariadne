import type { ReactNode } from 'react';
import { BRAND } from '../../config/brand';
import { NEW_HIRE } from '../../data/dataset';
import { getManager } from '../../data/selectors';
import { AgentMark } from '../AgentMark';
import { Avatar } from '../Avatar';

/**
 * A Teams-like desktop client (new Teams layout): app rail, chat list,
 * 1:1 chat with the agent, compose box, optional right-hand panel.
 * Styled after the reference screenshot; all content is from the dataset.
 */
export function TeamsFrame({
  children,
  side,
  viewerId = NEW_HIRE.id,
}: {
  children: ReactNode;
  side?: ReactNode;
  viewerId?: string;
}) {
  const manager = getManager();
  const chats = [
    { id: 'agent', name: BRAND.agentName, active: true },
    { id: NEW_HIRE.id, name: NEW_HIRE.name },
    { id: manager.id, name: manager.name },
    { id: 'team', name: `${NEW_HIRE.team} team`, group: true },
    { id: 'welcome', name: 'New colleagues welcome sessions', group: true },
  ].filter((c) => c.id !== viewerId);

  return (
    <div className="teams">
      <nav className="teams-rail" aria-hidden="true">
        {RAIL.map((r, i) => (
          <div key={r.label} className={`teams-rail-item${i === 2 ? ' is-active' : ''}`}>
            <RailIcon d={r.d} />
            <span>{r.label}</span>
          </div>
        ))}
      </nav>
      <aside className="teams-list">
        <div className="teams-list-head">
          <h2>Chat</h2>
          <div className="teams-list-tools">⋯</div>
        </div>
        <div className="teams-filters">
          {['Unread', 'Channels', 'Chats', 'Meeting chats'].map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
        <div className="teams-section">Pinned</div>
        {chats.map((c) => (
          <div key={c.id} className={`teams-chat${c.active ? ' is-active' : ''}`}>
            {c.id === 'agent' ? (
              <AgentMark size={28} />
            ) : c.group ? (
              <span className="avatar is-group" style={{ width: 28, height: 28 }}>
                {c.name.slice(0, 1)}
              </span>
            ) : (
              <Avatar id={c.id} size={28} />
            )}
            <span>{c.name}</span>
          </div>
        ))}
      </aside>
      <main className="teams-main">
        <header className="teams-header">
          <AgentMark size={32} />
          <strong>{BRAND.agentName}</strong>
          <span className="teams-tab is-active">Chat</span>
          <span className="teams-tab">About</span>
        </header>
        <div className="teams-body">
          <div className="teams-thread">{children}</div>
          {side && <aside className="teams-side">{side}</aside>}
        </div>
        <footer className="teams-compose">
          <span>Type a message</span>
        </footer>
      </main>
    </div>
  );
}

function RailIcon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const RAIL = [
  { label: 'Activity', d: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 20h4' },
  { label: 'Copilot', d: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z' },
  { label: 'Chat', d: 'M4 5h16v11H9l-5 4V5Z' },
  { label: 'Teams', d: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a2.5 2.5 0 1 0 0-5M3 19c0-3 2.5-5 5-5s5 2 5 5M15 14c3 0 6 1.5 6 5' },
  { label: 'Calendar', d: 'M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4' },
  { label: 'Calls', d: 'M6 3h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2Z' },
  { label: 'Apps', d: 'M5 5h5v5H5V5Zm9 0h5v5h-5V5ZM5 14h5v5H5v-5Zm9 0h5v5h-5v-5Z' },
];

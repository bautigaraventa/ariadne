import type { ReactNode } from 'react';
import { BRAND } from '../../config/brand';
import { NEW_HIRE } from '../../data/dataset';
import { AgentMark } from '../AgentMark';
import { Avatar } from '../Avatar';
import { Themed } from '../Themed';

/**
 * A Slack-like desktop client (layout after reference screenshot 4): workspace
 * sidebar, DM with the agent app. Channels are fictional. Wrap with the 'slack'
 * look (neutral if its screenshot is missing).
 */
export function SlackFrame({ children, viewerId = NEW_HIRE.id }: { children: ReactNode; viewerId?: string }) {
  return (
    <Themed theme="slack">
      <div className="slack">
        <nav className="slack-rail" aria-hidden="true">
          <div className="slack-ws">C</div>
          {['Home', 'DMs', 'Activity', 'Files'].map((l, i) => (
            <div key={l} className={`slack-rail-item${i === 1 ? ' is-active' : ''}`}>
              <span className="slack-rail-icon" />
              {l}
            </div>
          ))}
          <div className="slack-rail-me">
            <Avatar id={viewerId} size={34} />
          </div>
        </nav>
        <aside className="slack-side">
          <div className="slack-side-head">CVS Health ▾</div>
          <div className="slack-section">Channels</div>
          {['onboarding-help', 'rx-claims-portal-qa', 'new-colleagues'].map((c) => (
            <div key={c} className="slack-item">
              # {c}
            </div>
          ))}
          <div className="slack-section">Direct messages</div>
          <div className="slack-item is-active">
            <AgentMark size={20} /> {BRAND.agentName} <span className="slack-app">APP</span>
          </div>
          <div className="slack-section">Apps</div>
          <div className="slack-item">
            <AgentMark size={20} /> {BRAND.agentName}
          </div>
        </aside>
        <main className="slack-main">
          <header className="slack-header">
            <AgentMark size={28} />
            <b>{BRAND.agentName}</b>
            <span className="slack-app">APP</span>
            <span className="slack-tab is-active">Messages</span>
            <span className="slack-tab">About</span>
          </header>
          <div className="slack-thread">{children}</div>
          <footer className="slack-compose">Message {BRAND.agentName}</footer>
        </main>
      </div>
    </Themed>
  );
}

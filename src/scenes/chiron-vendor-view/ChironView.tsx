/**
 * Mock Chiron web app (look after reference screenshot 8): sidebar with
 * workspace and projects, a white board panel with the wave's milestones,
 * a "What's shared" panel and the Chiron agent chat. Shared fields only:
 * new hire (name or ID), milestone, date.
 */
import { Avatar } from '../../components/Avatar';
import { ChatThread } from '../../components/Chat';
import { ChironMark } from '../../components/AgentMark';
import { BRAND } from '../../config/brand';
import { CHIRON_SHARING, DAY_LABELS, MILESTONES, WAVE } from '../../data/dataset';
import { getPerson, getVendorManager, milestonesAt, type MilestoneAt } from '../../data/selectors';
import type { SceneViewProps } from '../../engine/types';

const vm = getVendorManager();
const shownMilestones = MILESTONES.filter((m) => m.sharedWithVendor);

export function ChironView({ state, freshMessageIds }: SceneViewProps) {
  const panel = state.extra.panel as 'share' | 'chat' | undefined;
  const rows = WAVE.map((w) => ({ w, ms: milestonesAt(w.personId, state.day, state.time) }));
  const blocked = rows.filter((r) => r.ms.some((m) => m.state === 'blocked')).length;
  const ready = rows.filter((r) => r.ms.every((m) => m.state === 'reached')).length;

  return (
    <div className="chiron" data-testid="chiron-page">
      <aside className="ch-side">
        <div className="ch-logo">
          <span className="ch-logo-mark">◎</span> {BRAND.vendorPlatform.toLowerCase()}.
        </div>
        <div className="ch-ws">
          <span className="ch-ws-badge">T</span> {BRAND.vendorName} ▾
        </div>
        <div className="ch-label">PROJECTS</div>
        <div className="ch-project is-open">
          <span className="ch-dot is-red">C</span> CVS onboarding wave
        </div>
        <div className="ch-sub">
          {['Overview', 'Milestones', 'Agents', 'Settings'].map((s) => (
            <div key={s} className={`ch-sub-item${s === 'Milestones' ? ' is-active' : ''}`}>
              {s}
            </div>
          ))}
        </div>
        {['Delivery staffing', 'Internal tools'].map((p, i) => (
          <div key={p} className="ch-project">
            <span className={`ch-dot ${i ? 'is-green' : 'is-blue'}`}>{p[0]}</span> {p}
          </div>
        ))}
        <div className="ch-side-bottom">
          <div className="ch-box">◎ {BRAND.vendorPlatform.toLowerCase()} studio</div>
          <div className="ch-box">◎ {BRAND.vendorPlatform.toLowerCase()} agents</div>
          <div className="ch-user">
            <Avatar id={vm.id} size={28} /> {vm.name}
          </div>
        </div>
      </aside>

      <main className="ch-main">
        <header className="ch-head">
          <div>
            <div className="ch-eyebrow">
              <span className="ch-addon">Optional add-on · Proposal 2</span> Milestones shared from {BRAND.agentName}
            </div>
            <h1>CVS onboarding wave · {WAVE.length} new hires</h1>
          </div>
          <div className="ch-summary">
            <span className="ch-chip is-green">{ready} fully set up</span>
            <span className={`ch-chip ${blocked ? 'is-amber' : ''}`} data-testid="blocked-count">
              {blocked} blocked
            </span>
            <span className={`ch-toggle${panel === 'share' ? ' is-on' : ''}`}>What's shared</span>
          </div>
        </header>

        <div className="ch-content">
          <div className="ch-board">
            <table className="ch-table" data-testid="milestone-table">
              <thead>
                <tr>
                  <th data-field="who">New hire</th>
                  {shownMilestones.map((m) => (
                    <th key={m.id} data-field="milestone">
                      {m.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ w, ms }) => {
                  const p = getPerson(w.personId);
                  const isBlocked = ms.some((m) => m.state === 'blocked');
                  return (
                    <tr key={w.personId} data-person={w.personId} className={isBlocked ? 'is-blocked' : undefined}>
                      <td className="ch-who">
                        <Avatar id={p.id} size={30} />
                        <div>
                          <b>{p.name}</b>
                          <div className="ch-mono">{w.shareId}</div>
                        </div>
                      </td>
                      {ms.map((m) => (
                        <MilestoneCell key={m.milestone.id} m={m} />
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="ch-foot">
              {DAY_LABELS[state.day]}
              {state.time ? ` · ${state.time}` : ''} · updated as {BRAND.agentName} records each milestone
            </p>
          </div>

          {panel === 'share' && <SharePanel />}
          {panel === 'chat' && (
            <aside className="ch-chat" data-testid="chiron-chat">
              <header>
                <ChironMark size={26} /> <b>{BRAND.vendorPlatform} chat</b>
              </header>
              <div className="ch-chat-thread">
                <ChatThread
                  messages={state.messages.filter((m) => m.thread === 'chiron')}
                  freshIds={freshMessageIds}
                  statuses={state.requestStatuses}
                  selfId={vm.id}
                />
              </div>
              <div className="ch-chat-input">Ask {BRAND.vendorPlatform}…</div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}

function MilestoneCell({ m }: { m: MilestoneAt }) {
  return (
    <td data-milestone={m.milestone.id} data-state={m.state} data-day={m.day ?? ''} data-field="date">
      {m.state === 'reached' && <span className="ch-done">✓ {DAY_LABELS[m.day!]}</span>}
      {m.state === 'blocked' && <span className="ch-blocked">Blocked since {DAY_LABELS[m.day!]}</span>}
      {m.state === 'pending' && <span className="ch-pending">—</span>}
    </td>
  );
}

function SharePanel() {
  return (
    <aside className="ch-share" data-testid="share-panel">
      <h2>What's shared from CVS</h2>
      <p className="ch-muted">Per new hire, per milestone. Exactly these fields:</p>
      <ul className="ch-fields">
        {CHIRON_SHARING.fields.map((f) => (
          <li key={f.key} data-testid="shared-field" data-field={f.key}>
            <b>{f.label}</b>
            <span>{f.detail}</span>
          </li>
        ))}
      </ul>
      <p className="ch-muted">Nothing else. Never shared:</p>
      <ul className="ch-never">
        {CHIRON_SHARING.neverShared.map((n) => (
          <li key={n}>✕ {n}</li>
        ))}
      </ul>
      <div className="ch-switch" data-testid="switch-off">
        <span className="ch-switch-toggle" aria-hidden="true">
          <span />
        </span>
        <div>
          <b>Sharing on</b>
          <span>{CHIRON_SHARING.switchOff}.</span>
        </div>
      </div>
    </aside>
  );
}

/**
 * Generic Service Desk console (layout after reference screenshot 5; no real
 * tool name) with the agent's side panel. Content from the dataset only.
 */
import { AgentMark } from '../../components/AgentMark';
import { Avatar } from '../../components/Avatar';
import { ChatThread } from '../../components/Chat';
import { CvsLogo } from '../../components/CvsLogo';
import { Themed } from '../../components/Themed';
import { BRAND } from '../../config/brand';
import { CONTACTS, NEW_HIRE, PRESTART_CHECKLIST, SERVICE_DESK_CALL } from '../../data/dataset';
import { formatLongDate, getKbDoc, getKbTopic, getPerson } from '../../data/selectors';
import type { SceneViewProps } from '../../engine/types';

const caller = getPerson(SERVICE_DESK_CALL.callerId);
const analyst = getPerson(SERVICE_DESK_CALL.analystId);
const topic = getKbTopic(SERVICE_DESK_CALL.topicId);

export function ServiceDeskView({ state, freshMessageIds }: SceneViewProps) {
  const resolved = state.extra.ticket === 'resolved';
  return (
    <Themed theme="servicedesk">
      <div className="sd">
        <header className="sd-top">
          <CvsLogo height={34} />
          <span className="sd-product">{CONTACTS.serviceDeskConsole}</span>
          <div className="sd-search">Search tickets, people, knowledge</div>
          <Avatar id={analyst.id} size={34} />
        </header>
        <div className="sd-body">
          <nav className="sd-nav" aria-hidden="true">
            {['Calls', 'Tickets', 'People', 'Knowledge', 'Reports'].map((n, i) => (
              <div key={n} className={`sd-nav-item${i === 0 ? ' is-active' : ''}`}>
                {n}
              </div>
            ))}
          </nav>
          <main className="sd-main">
            <div className={`sd-call${resolved ? ' is-ended' : ''}`}>
              <span className="sd-call-dot" />
              <b>{resolved ? 'Call ended' : 'On call'}</b>
              <span>
                {caller.name} · new hire, starts {formatLongDate(NEW_HIRE.startDate)}
              </span>
              <span className="sd-call-time">{resolved ? '6 min' : '00:04:12'}</span>
            </div>
            <section className="sd-ticket" data-testid="sd-ticket">
              <div className="sd-ticket-head">
                <div>
                  <div className="sd-eyebrow">Call ticket</div>
                  <div className="sd-ticket-id">{SERVICE_DESK_CALL.id}</div>
                </div>
                <span className={`sd-state ${resolved ? 'is-resolved' : 'is-open'}`} data-testid="sd-state">
                  {resolved ? 'Resolved on first call' : 'In progress'}
                </span>
              </div>
              <h1>{topic.problem}</h1>
              <dl className="sd-fields">
                <div>
                  <dt>Caller</dt>
                  <dd>{caller.name}</dd>
                </div>
                <div>
                  <dt>New-hire ID</dt>
                  <dd>{PRESTART_CHECKLIST.newHireId}</dd>
                </div>
                <div>
                  <dt>Vendor</dt>
                  <dd>{NEW_HIRE.vendor}</dd>
                </div>
                <div>
                  <dt>Team</dt>
                  <dd>{NEW_HIRE.team}</dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>Virtual desktop · sign-in</dd>
                </div>
                <div>
                  <dt>Assigned to</dt>
                  <dd>{analyst.name}</dd>
                </div>
              </dl>
              <div className="sd-activity">
                <div className="sd-eyebrow">Activity</div>
                <p>
                  <b>{analyst.name}</b> · Caller can't sign in to the virtual machine; MFA prompt not received. Verified identity
                  with new-hire ID and start date.
                </p>
                {resolved && (
                  <p className="sd-activity-new" data-testid="sd-resolution">
                    <b>{analyst.name}</b> · MFA re-registered; caller signed in and approved the new prompt. Steps from{' '}
                    <code>{getKbDoc(topic.docId).path}</code>, the same as in the caller's pre-start checklist.
                  </p>
                )}
              </div>
            </section>
          </main>
          <aside className="sd-assist" data-testid="sd-assist">
            <header>
              <AgentMark size={30} />
              <div>
                <b>{BRAND.agentName}</b>
                <span>Service Desk assist</span>
              </div>
            </header>
            <div className="sd-assist-thread">
              {state.messages.length === 0 && (
                <p className="sd-assist-empty">Ask about any onboarding step. Answers come from the CVS onboarding knowledge base.</p>
              )}
              <ChatThread messages={state.messages} freshIds={freshMessageIds} statuses={state.requestStatuses} selfId={analyst.id} />
            </div>
            <div className="sd-assist-input">Ask {BRAND.agentName}…</div>
          </aside>
        </div>
      </div>
    </Themed>
  );
}

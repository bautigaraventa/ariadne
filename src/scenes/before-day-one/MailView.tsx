/**
 * Generic webmail (layout after reference screenshot 2, no webmail brand):
 * the inbox, then the pre-start checklist email. Content from the dataset only.
 */
import { Avatar } from '../../components/Avatar';
import { KbSource, TopicSteps } from '../../components/Kb';
import { BRAND } from '../../config/brand';
import { CONTACTS, NEW_HIRE, PRESTART_CHECKLIST } from '../../data/dataset';
import { formatLongDate, getKbTopic, getPerson, getVendorManager } from '../../data/selectors';
import type { SceneViewProps } from '../../engine/types';

const vendorManager = getVendorManager();
const firstName = NEW_HIRE.name.split(' ')[0];
const sender = CONTACTS.onboardingSender;

export const PRESTART_SUBJECT = `Before your first day at CVS Health: your pre-start checklist`;

const INBOX = [
  {
    id: 'prestart',
    from: sender.name,
    subject: PRESTART_SUBJECT,
    snippet: `Hi ${firstName}, everything to get ready before your virtual machine works…`,
    when: '3:38 PM',
    unread: true,
  },
  {
    id: 'vendor',
    from: vendorManager.name,
    subject: 'Welcome to the CVS Health project!',
    snippet: `Your start date is confirmed: ${formatLongDate(NEW_HIRE.startDate)}, ${NEW_HIRE.team}…`,
    when: '11:02 AM',
  },
  {
    id: 'welcome',
    from: sender.name,
    subject: 'Your network ID and remote-desktop access',
    snippet: 'Your network ID, temporary password and the authenticator QR code are below…',
    when: '9:15 AM',
  },
];

export function MailView({ state }: SceneViewProps) {
  const open = state.view === 'email';
  return (
    <div className="mail">
      <header className="mail-top">
        <div className="mail-brand">
          <span className="mail-brand-mark" aria-hidden="true">
            ✉
          </span>
          Mail
        </div>
        <div className="mail-search">Search mail</div>
        <Avatar id={NEW_HIRE.id} size={36} />
      </header>
      <div className="mail-body">
        <nav className="mail-nav">
          <div className="mail-compose">✎ Compose</div>
          {['Inbox', 'Starred', 'Snoozed', 'Sent', 'Drafts'].map((f, i) => (
            <div key={f} className={`mail-folder${i === 0 ? ' is-active' : ''}`}>
              <span>{f}</span>
              {i === 0 && <b>{open ? '' : '1'}</b>}
            </div>
          ))}
        </nav>
        <main className="mail-main">{open ? <Email highlight={state.extra.highlight === 'service-desk'} /> : <Inbox />}</main>
      </div>
    </div>
  );
}

function Inbox() {
  return (
    <div className="mail-list" data-testid="inbox">
      <div className="mail-list-head">Primary</div>
      {INBOX.map((m) => (
        <div key={m.id} className={`mail-row${m.unread ? ' is-unread' : ''}`} data-mail={m.id}>
          <span className="mail-row-from">{m.from}</span>
          <span className="mail-row-text">
            <b>{m.subject}</b> — {m.snippet}
          </span>
          <span className="mail-row-when">{m.when}</span>
        </div>
      ))}
    </div>
  );
}

function Email({ highlight }: { highlight: boolean }) {
  const hire = getPerson(NEW_HIRE.id);
  return (
    <article className="mail-email" data-testid="prestart-email">
      <h1 className="mail-subject">
        {PRESTART_SUBJECT} <span className="mail-label">Inbox</span>
      </h1>
      <div className="mail-meta">
        <span className="mail-sender-mark" aria-hidden="true">
          ♥
        </span>
        <div>
          <div>
            <b>{sender.name}</b> <span className="mail-addr">&lt;{sender.email}&gt;</span>
          </div>
          <div className="mail-recipients">
            to <span data-testid="mail-to">{hire.name} &lt;{hire.email}&gt;</span>, cc{' '}
            <span data-testid="mail-cc">
              {vendorManager.name} &lt;{vendorManager.email}&gt;
            </span>
          </div>
        </div>
        <span className="mail-when">Fri, 3:38 PM</span>
      </div>
      <div className="mail-content">
        <p>
          Hi {firstName}, you start at CVS Health on <b>{formatLongDate(NEW_HIRE.startDate)}</b> ({NEW_HIRE.team}). Your new-hire
          ID is <b>{PRESTART_CHECKLIST.newHireId}</b>. Here is everything to get ready before your virtual machine works.
        </p>
        <div className="prestart-grid">
          {PRESTART_CHECKLIST.sections.map((s) => (
            <section
              key={s.id}
              className={`prestart-section${s.id === 'service-desk' ? ' is-desk' : ''}${highlight && s.id === 'service-desk' ? ' is-highlighted' : ''}`}
              data-section={s.id}
            >
              <h2>{s.title}</h2>
              <ul>
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              {s.topicIds?.map((tid) => (
                <div key={tid} className="prestart-topic">
                  <div className="prestart-topic-title">If it fails — {getKbTopic(tid).problem}</div>
                  <TopicSteps topicId={tid} />
                </div>
              ))}
              {s.id === 'service-desk' && (
                <p className="prestart-phone">
                  Service Desk: <b>{CONTACTS.serviceDeskPhone}</b> ({CONTACTS.serviceDeskHours})
                </p>
              )}
            </section>
          ))}
        </div>
        <footer className="prestart-source">
          <p>
            This checklist is generated from the <b>CVS-owned onboarding knowledge base</b>, the same one {BRAND.agentName} uses
            in Teams and Slack. From day one, just ask {BRAND.agentName}.
          </p>
          <KbSource docId={PRESTART_CHECKLIST.docId} />
        </footer>
      </div>
    </article>
  );
}

/**
 * Mock Artemis AI catalog and asset detail (look after reference screenshot 7).
 * All assets, ids and figures are fictional and come from the dataset.
 */
import { AgentMark } from '../../components/AgentMark';
import { Themed } from '../../components/Themed';
import { ARTEMIS, KB_DOCUMENTS } from '../../data/dataset';
import { artemisAdoption, formatDocDate, getPerson } from '../../data/selectors';
import type { SceneViewProps } from '../../engine/types';

const L = ARTEMIS.listing;
const owner = getPerson(L.ownerId);

const NAV = [
  { section: '', items: ['Overview', 'Get started'] },
  { section: 'DISCOVER', items: ['Catalog', 'Marketplace', 'AI Use Cases'] },
  { section: 'BUILD', items: ['Projects', 'Agents', 'MCP Servers', 'Skills', 'Prompts'] },
  { section: 'OBSERVE', items: ['Learn', 'Admin'] },
];

export function ArtemisView({ state }: SceneViewProps) {
  return (
    <Themed theme="artemis">
      <div className="art">
        <header className="art-top">
          <span className="art-logo">
            <span className="art-heart">♥</span> Artemis
          </span>
          <div className="art-search">Search…</div>
          <span className="art-account">Account</span>
        </header>
        <div className="art-body">
          <nav className="art-nav" aria-hidden="true">
            {NAV.map((g) => (
              <div key={g.section || 'top'}>
                {g.section && <div className="art-nav-section">{g.section}</div>}
                {g.items.map((i) => (
                  <div key={i} className={`art-nav-item${i === 'Catalog' ? ' is-active' : ''}`}>
                    {i}
                  </div>
                ))}
              </div>
            ))}
          </nav>
          <main className="art-main">{state.view === 'artemis-detail' ? <Detail /> : <Catalog />}</main>
        </div>
      </div>
    </Themed>
  );
}

function AdoptionCounter({ big = false }: { big?: boolean }) {
  const a = artemisAdoption();
  return (
    <div className={`art-adoption${big ? ' is-big' : ''}`} data-testid="adoption-counter">
      <span className="art-eyebrow">New hires who used it</span>
      <strong data-testid="adoption-used">{a.used}</strong>
      <span>
        of {a.total} in the pilot ({Math.round((a.used / a.total) * 100)}%)
      </span>
    </div>
  );
}

function Catalog() {
  const all = [{ ...L, summary: L.description }, ...ARTEMIS.others];
  const types = [...new Set(all.map((a) => a.type))];
  return (
    <div className="art-catalog" data-testid="artemis-catalog">
      <div className="art-eyebrow">DISCOVER</div>
      <h1>AI Catalog</h1>
      <p className="art-sub">Browse every AI asset you can access. Search by name or describe what you need.</p>
      <div className="art-bigsearch">
        <span>Describe what you need…</span>
        <b>Search</b>
      </div>
      <div className="art-grid-wrap">
        <aside className="art-filters">
          <div className="art-filters-head">Filters</div>
          <div className="art-filters-group">Type</div>
          {types.map((t) => (
            <div key={t} className="art-filter">
              <span className="art-check" /> {t} <em>{all.filter((a) => a.type === t).length}</em>
            </div>
          ))}
        </aside>
        <section>
          <div className="art-count">
            All assets <span>({all.length})</span>
          </div>
          <div className="art-grid">
            <div className="art-card is-featured" data-testid="artemis-listing">
              <div className="art-card-head">
                <AgentMark size={30} />
                <div>
                  <b>{L.displayName}</b>
                  <div className="art-mono">
                    {L.name} · v{L.version}
                  </div>
                </div>
                <span className="art-badge">{L.type.toUpperCase()}</span>
              </div>
              <p>{L.description}</p>
              <div className="art-chips">
                {L.governance.map((g) => (
                  <span key={g} className="art-chip is-ok" data-testid="governance">
                    ● {g}
                  </span>
                ))}
              </div>
              <div className="art-card-meta">
                <span>
                  <span className="art-eyebrow">Owner</span>
                  <b data-testid="listing-owner">
                    {L.ownerTeam} · {owner.name}
                  </b>
                </span>
                <AdoptionCounter />
              </div>
            </div>
            {ARTEMIS.others.map((a) => (
              <div key={a.name} className="art-card">
                <div className="art-card-head">
                  <span className="art-icon">◆</span>
                  <div>
                    <b>{a.displayName}</b>
                    <div className="art-mono">{a.name} · v1.0.0</div>
                  </div>
                  <span className="art-badge">{a.type.toUpperCase()}</span>
                </div>
                <p>{a.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Detail() {
  return (
    <div className="art-detail" data-testid="artemis-detail">
      <div className="art-back">← Catalog</div>
      <div className="art-detail-head">
        <div>
          <h1>{L.name}</h1>
          <div className="art-chips">
            <span className="art-chip art-mono">id {L.id}</span>
            <span className="art-chip is-type">{L.type.toUpperCase()}</span>
            {L.governance.map((g) => (
              <span key={g} className="art-chip is-ok" data-testid="governance">
                ● {g}
              </span>
            ))}
          </div>
        </div>
        <div className="art-actions">
          <span className="art-btn">▷ Open in Teams</span>
          <span className="art-btn is-primary">Open in Slack</span>
        </div>
      </div>
      <div className="art-tabs">
        <span className="is-active">Overview</span>
        <span>Relationships</span>
        <span>Versions</span>
      </div>
      <div className="art-detail-grid">
        <div className="art-detail-main">
          <section className="art-panel">
            <h2>About</h2>
            <p>{L.description}</p>
          </section>
          <section className="art-panel">
            <h2>Adoption</h2>
            <AdoptionCounter big />
            <p className="art-sub">Every new hire who uses {L.displayName} in their first week is a new Artemis user.</p>
          </section>
          <section className="art-panel">
            <h2>Knowledge</h2>
            <p>
              Answers only from <span className="art-mono">onboarding-knowledge/</span>: {KB_DOCUMENTS.length} documents, each with a
              named CVS owner and a review date.
            </p>
          </section>
        </div>
        <aside className="art-panel art-details">
          <h2>Details</h2>
          <dl>
            <dt>Owner</dt>
            <dd data-testid="listing-owner">
              {L.ownerTeam} · {owner.name}
            </dd>
            <dt>Built by</dt>
            <dd>{L.builtBy}, inside CVS</dd>
            <dt>Channels</dt>
            <dd>{L.channels.join(', ')}</dd>
            <dt>Governance</dt>
            <dd>{L.governance.join(' · ')}</dd>
            <dt>Current version</dt>
            <dd className="art-mono">{L.version}</dd>
            <dt>Listed</dt>
            <dd>{formatDocDate(L.listedOn)}</dd>
          </dl>
        </aside>
      </div>
    </div>
  );
}

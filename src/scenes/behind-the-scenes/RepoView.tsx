/**
 * The CVS-owned onboarding knowledge repository, in a document-site look
 * (after reference screenshot 6, no product name): folder tree, index of every
 * document with owner and review date, an open document, and an "Ask the agent"
 * preview panel. Everything comes from the dataset.
 */
import { AgentMark } from '../../components/AgentMark';
import { ChatThread } from '../../components/Chat';
import { KbDocument } from '../../components/KbDocument';
import { BRAND } from '../../config/brand';
import { KB_DOCUMENTS } from '../../data/dataset';
import { docLastReviewed, formatDocDate, getPerson, getRevision } from '../../data/selectors';
import type { SceneViewProps } from '../../engine/types';

const ROOT = 'onboarding-knowledge';

/** Folder tree built from the dataset document paths. */
function tree() {
  const rootFiles = KB_DOCUMENTS.filter((d) => !d.path.includes('/'));
  const folders = [...new Set(KB_DOCUMENTS.filter((d) => d.path.includes('/')).map((d) => d.path.split('/')[0]))];
  return { rootFiles, folders: folders.map((f) => ({ name: f, docs: KB_DOCUMENTS.filter((d) => d.path.startsWith(`${f}/`)) })) };
}

export function RepoView({ state, freshMessageIds }: SceneViewProps) {
  const openDoc = state.extra.openDoc as string | undefined;
  const revisions = (state.extra.revisions as string[] | undefined) ?? [];
  const diff = state.extra.diff as string | undefined;
  const t = tree();
  const fileRow = (d: (typeof KB_DOCUMENTS)[number], label: string) => (
    <div key={d.id} className={`repo-file${openDoc === d.id ? ' is-active' : ''}`} data-testid="repo-file" data-doc={d.id}>
      <span className="repo-file-icon">▤</span> {label}
    </div>
  );

  return (
    <div className="repo">
      <header className="repo-top">
        <span className="repo-brand">▦ Docs</span>
        <div className="repo-search">Search across all your documents</div>
        <span className="repo-create">+ Create</span>
      </header>
      <div className="repo-body">
        <nav className="repo-tree" data-testid="repo-tree">
          <div className="repo-space">CVS Health · IT Onboarding</div>
          <div className="repo-folder is-root">▾ {ROOT}/</div>
          <div className="repo-indent">
            {t.rootFiles.map((d) => fileRow(d, d.path))}
            {t.folders.map((f) => (
              <div key={f.name}>
                <div className="repo-folder">▾ {f.name}/</div>
                <div className="repo-indent">{f.docs.map((d) => fileRow(d, d.path.split('/').slice(1).join('/')))}</div>
              </div>
            ))}
          </div>
        </nav>
        <main className="repo-main">
          <div className="repo-crumbs">
            {ROOT}
            {openDoc ? ` / ${KB_DOCUMENTS.find((d) => d.id === openDoc)!.path}` : ''}
          </div>
          {openDoc ? (
            <>
              {diff && <SavedBanner revisionId={diff} />}
              <KbDocument docId={openDoc} revisionIds={revisions} diffRevisionId={diff} />
            </>
          ) : (
            <Index />
          )}
        </main>
        {openDoc && (
          <aside className="repo-preview" data-testid="agent-preview">
            <header>
              <AgentMark size={28} />
              <div>
                <b>Ask {BRAND.agentName}</b>
                <span>Preview: answers from this knowledge base</span>
              </div>
            </header>
            <div className="repo-preview-thread">
              {state.messages.filter((m) => m.thread === 'kb').length === 0 && (
                <p className="repo-preview-empty">Owners can check how {BRAND.agentName} answers from their documents.</p>
              )}
              <ChatThread
                messages={state.messages.filter((m) => m.thread === 'kb')}
                freshIds={freshMessageIds}
                statuses={state.requestStatuses}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function Index() {
  return (
    <div className="repo-index">
      <h1>Onboarding knowledge</h1>
      <p>
        One Markdown document per topic. Each has an owner and a review date. {BRAND.agentName} and the pre-start checklist read
        only from here.
      </p>
      <table className="repo-table" data-testid="repo-index">
        <thead>
          <tr>
            <th>Document</th>
            <th>Topic</th>
            <th>Owner</th>
            <th>Last reviewed</th>
            <th>Applies to</th>
          </tr>
        </thead>
        <tbody>
          {KB_DOCUMENTS.map((d) => (
            <tr key={d.id} data-doc={d.id}>
              <td className="kb-source-path">{d.path}</td>
              <td>{d.topic}</td>
              <td data-testid="index-owner">{getPerson(d.ownerId).name}</td>
              <td data-testid="index-reviewed">{formatDocDate(d.lastReviewed)}</td>
              <td>{d.appliesTo.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SavedBanner({ revisionId }: { revisionId: string }) {
  const r = getRevision(revisionId);
  return (
    <div className="repo-saved" data-testid="saved-banner">
      ✓ Saved by {getPerson(r.editorId).name}: “{r.note}”. Last reviewed is now {formatDocDate(docLastReviewed(r.docId, [r.id]))}. No
      code change, no deploy.
    </div>
  );
}

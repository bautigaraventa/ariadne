/**
 * A knowledge-base Markdown document rendered from the dataset: its header
 * (topic, owner, last reviewed, applies to) and readable content assembled from
 * the topics, requests, human steps and checklist that cite it. Nothing is
 * written twice, so the document and the agent's answers always agree.
 */
import { CONTACTS, HUMAN_STEPS, KB_TOPICS, NEW_HIRE, PEOPLE, PRESTART_CHECKLIST, REQUESTS } from '../data/dataset';
import { docLastReviewed, getKbDoc, getManager, getPerson, getRevision, topicSteps } from '../data/selectors';

export function KbDocument({
  docId,
  revisionIds = [],
  diffRevisionId,
}: {
  docId: string;
  revisionIds?: readonly string[];
  /** Show this revision as a diff (old line struck through, new line highlighted). */
  diffRevisionId?: string;
}) {
  const d = getKbDoc(docId);
  const owner = getPerson(d.ownerId);
  const reviewed = docLastReviewed(d.id, revisionIds);
  const diff = diffRevisionId ? getRevision(diffRevisionId) : undefined;
  const topics = KB_TOPICS.filter((t) => t.docId === d.id);
  const requests = REQUESTS.filter((r) => r.kbDocId === d.id);
  const human = HUMAN_STEPS.filter((h) => h.docId === d.id);

  return (
    <article className="kbdoc" data-testid="kb-document" data-doc={d.id}>
      <pre className="kbdoc-frontmatter" data-testid="kb-frontmatter">
        {'---\n'}
        <span>topic: </span>
        {d.topic}
        {'\n'}
        <span>owner: </span>
        <b data-testid="doc-owner">
          {owner.name}, {owner.title}
        </b>
        {'\n'}
        <span>last_reviewed: </span>
        <b data-testid="doc-reviewed" className={diff ? 'kbdoc-changed' : undefined}>
          {reviewed}
        </b>
        {'\n'}
        <span>applies_to: </span>
        {d.appliesTo.join(', ')}
        {'\n---'}
      </pre>
      <h1>{d.topic}</h1>

      {d.id === PRESTART_CHECKLIST.docId &&
        PRESTART_CHECKLIST.sections.map((s) => (
          <section key={s.id}>
            <h2>{s.title}</h2>
            <ul>
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ))}

      {topics.map((t) => (
        <section key={t.id} data-topic-section={t.id}>
          <h2>{t.problem}</h2>
          <ol>
            {topicSteps(t.id, revisionIds).map((step, i) =>
              diff && diff.topicId === t.id && diff.stepIndex === i ? (
                <li key={i} className="kbdoc-diff" data-testid="doc-diff">
                  <del>{diff.before}</del>
                  <ins>{diff.after}</ins>
                </li>
              ) : (
                <li key={i}>{step}</li>
              ),
            )}
          </ol>
        </section>
      ))}

      {requests.length > 0 && (
        <section>
          <h2>Requests</h2>
          <table className="kbdoc-table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Where</th>
                <th>Approver</th>
                <th>Typical wait</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}</td>
                  <td>{r.system}</td>
                  <td>{getPerson(r.approverId).title}</td>
                  <td>{r.typicalWait}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {human.map((h) => (
        <section key={h.id}>
          <h2>{h.title}</h2>
          <p>
            Form: {h.form} ({h.whereToFind}). Write: {h.whatToWrite} Approved by the new hire's manager; typical wait: {h.typicalWait.toLowerCase()}.
          </p>
        </section>
      ))}

      {d.id === 'kb-contacts' && (
        <section>
          <h2>Approvers by role</h2>
          <ul>
            {PEOPLE.filter((p) => p.role === 'approver').map((p) => (
              <li key={p.id}>
                {p.title}: {p.name}
              </li>
            ))}
            <li>
              Service Desk: {CONTACTS.serviceDeskPhone} ({CONTACTS.serviceDeskHours})
            </li>
          </ul>
        </section>
      )}

      {d.id === 'kb-team-pack' && (
        <section>
          <h2>{NEW_HIRE.team}</h2>
          <ul>
            <li>Engineering manager: {getManager().name}</li>
            <li>Team channel: #rx-claims-portal-qa</li>
            <li>Standard requests for a {NEW_HIRE.title}: {REQUESTS.length}, all filed on day one.</li>
          </ul>
        </section>
      )}

      <section>
        <h2>If you're stuck, contact</h2>
        <p>
          {owner.name} ({owner.title}), or the Service Desk at {CONTACTS.serviceDeskPhone}.
        </p>
      </section>
    </article>
  );
}

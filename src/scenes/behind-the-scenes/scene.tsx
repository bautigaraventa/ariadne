/**
 * Scene: Behind the scenes — the CVS-owned knowledge base and the Artemis listing.
 * Who keeps the agent correct (owners, review dates, reminders, flags, gap
 * report, edits used right away) and how it fits CVS AI governance (Artemis).
 */
import { ChatThread } from '../../components/Chat';
import { TeamsFrame } from '../../components/frames/TeamsFrame';
import { BRAND } from '../../config/brand';
import { KB_REVISIONS, KNOWLEDGE_GAPS, NEW_HIRE, PITCH, REVIEW_REMINDER_DAYS } from '../../data/dataset';
import { daysSince, getKbDoc, getKbTopic, getPerson, staleDocs } from '../../data/selectors';
import { all, initialState, say, setExtra, setTime, showView } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';
import { ArtemisView } from './ArtemisView';
import { RepoView } from './RepoView';
import './behind-the-scenes.css';

const agent = BRAND.agentName;
const revision = KB_REVISIONS[0];
const editor = getPerson(revision.editorId);
const doc = getKbDoc(revision.docId);
const topic = getKbTopic(revision.topicId);
const stale = staleDocs()[0];
const staleOwner = getPerson(stale.ownerId);

function View(props: SceneViewProps) {
  const { state, freshMessageIds } = props;
  if (state.view === 'owner') {
    return (
      <TeamsFrame viewerId={staleOwner.id}>
        <ChatThread
          messages={state.messages.filter((m) => m.thread === 'owner')}
          freshIds={freshMessageIds}
          statuses={state.requestStatuses}
          selfId={staleOwner.id}
        />
      </TeamsFrame>
    );
  }
  if (state.view === 'artemis-catalog' || state.view === 'artemis-detail') return <ArtemisView {...props} />;
  return <RepoView {...props} />;
}

const scene: Scene = {
  id: 'behind-the-scenes',
  title: 'Behind the scenes — CVS-owned knowledge base and Artemis',
  order: 30,
  theme: 'docs',
  initialState: initialState(3, { view: 'repo', time: '11:00 AM', extra: { revisions: [] } }),
  steps: [
    {
      id: 'folder',
      label: 'The onboarding knowledge base: plain documents owned by CVS',
      notes: {
        talkingPoint: `Who keeps ${agent} correct? CVS does. Its knowledge is a set of plain Markdown documents, one per topic, in a CVS-owned repository. Every document has an owner and a review date.`,
      },
    },
    {
      id: 'open-doc',
      label: `Open ${doc.path}`,
      notes: {
        talkingPoint: 'Each document starts with a short header: topic, owner, last reviewed, who it applies to. Anyone can edit it, every change is tracked, and any AI platform can read it.',
      },
      apply: all(showView('doc'), setExtra({ openDoc: doc.id })),
    },
    {
      id: 'ask-before',
      label: `The owner asks ${agent}: today's answer`,
      notes: {
        talkingPoint: `This is the answer ${NEW_HIRE.name.split(' ')[0]} got in Teams, from this document, reviewed on its current date.`,
      },
      apply: all(
        say('kb-q1', editor.id, topic.problem, undefined, 'kb'),
        say('kb-a1', 'agent', 'From the onboarding knowledge base:', { kind: 'kb-answer', topicId: topic.id, revisionIds: [] }, 'kb'),
      ),
    },
    {
      id: 'edit',
      label: `${editor.name} edits one fact`,
      notes: {
        talkingPoint: `The process changed. ${editor.name}, the owner, edits one line and saves. No code change, no deploy, no ticket to a development team.`,
      },
      apply: all(setTime('11:04 AM'), setExtra({ revisions: [revision.id], diff: revision.id })),
    },
    {
      id: 'ask-after',
      label: `${agent} uses the new version right away`,
      notes: {
        talkingPoint: `Ask again: ${agent} already uses the new version, and the citation shows today's review date.`,
      },
      apply: all(
        setTime('11:05 AM'),
        say('kb-q2', editor.id, topic.problem, undefined, 'kb'),
        say('kb-a2', 'agent', 'From the onboarding knowledge base:', { kind: 'kb-answer', topicId: topic.id, revisionIds: [revision.id] }, 'kb'),
      ),
    },
    {
      id: 'reminder',
      label: `${REVIEW_REMINDER_DAYS}-day review reminder to ${staleOwner.name}`,
      notes: {
        talkingPoint: `Freshness is built in. ${agent} reminds owners when a topic hasn't been reviewed in ${REVIEW_REMINDER_DAYS} days. Here: ${daysSince(stale.lastReviewed)} days.`,
        figure: `Pilot target: 100% of topics with an owner and a review in the last ${REVIEW_REMINDER_DAYS} days.`,
      },
      apply: all(
        setTime('11:30 AM'),
        showView('owner'),
        say(
          'stale',
          'agent',
          `Hi ${staleOwner.name.split(' ')[0]}, one of your onboarding topics is due for review.`,
          { kind: 'stale-reminder', docId: stale.id },
          'owner',
        ),
      ),
    },
    {
      id: 'gaps',
      label: 'Weekly knowledge-gap report',
      notes: {
        talkingPoint: `Every week, the questions ${agent} couldn't answer go to the owners, including the monitor question from earlier, where it said "I don't know". The knowledge base gets better with every new hire.`,
      },
      apply: say(
        'gaps',
        'agent',
        `Your weekly knowledge-gap report: ${KNOWLEDGE_GAPS.length} questions I couldn't answer from the knowledge base this week.`,
        { kind: 'gap-report', title: 'Knowledge-gap report · week of Jan 11' },
        'owner',
      ),
    },
    {
      id: 'artemis',
      label: `${agent} listed in the Artemis catalog`,
      notes: {
        talkingPoint: `${agent} is listed in Artemis, CVS's AI hub, and governed like any other CVS AI asset. Onboarding is the one process everyone goes through, so every new hire's first AI tool at CVS is an Artemis asset.`,
        figure: 'Supports the CVS goal of company-wide Artemis adoption in 2027.',
      },
      apply: all(showView('artemis-catalog'), setExtra({ diff: undefined })),
    },
    {
      id: 'artemis-detail',
      label: 'The listing: owner, governance, adoption',
      notes: {
        talkingPoint: 'Owned by a CVS team, built by Taller, governed through Artemis, and adoption is measurable: every new hire who uses it is a new Artemis user.',
        figure: `Pilot target: 100% of pilot hires use an Artemis asset in week one. ${PITCH.pilotDays}-day pilot.`,
      },
      apply: showView('artemis-detail'),
    },
  ],
  View,
};

export default scene;

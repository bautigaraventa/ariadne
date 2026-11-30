/**
 * Scene: Ariadne in Teams, days 1–3 — checklist, file everything, track, answer.
 * The core of the pitch: the agent ACTS (files everything on day one after the
 * new hire confirms, tracks, reminds, escalates) and answers with sources.
 *
 * Every request status on screen comes from the dataset clock (setClock), so
 * it always matches dataset.ts for that day and time.
 */
import { ChatThread } from '../../components/Chat';
import { SlackFrame } from '../../components/frames/SlackFrame';
import { TeamsFrame } from '../../components/frames/TeamsFrame';
import { ChecklistPanel } from '../../components/Onboarding';
import { BRAND } from '../../config/brand';
import { FILED_TIME, HUMAN_STEPS, NEW_HIRE, OUT_OF_SCOPE, PITCH, REQUESTS, REQUEST_SYSTEMS } from '../../data/dataset';
import { getApprover, getKbTopic, getManager, getPerson, statusesAt, stuckRequests } from '../../data/selectors';
import { all, initialState, say, setClock, setExtra, showView } from '../../engine/helpers';
import type { ChatMessage, Scene, SceneViewProps } from '../../engine/types';
import './teams.css';

const agent = BRAND.agentName;
const firstName = NEW_HIRE.name.split(' ')[0];
const manager = getManager();
const ids = REQUESTS.map((r) => r.id);
const stuck = stuckRequests()[0];
const stuckApprover = getApprover(stuck);
const escalationContact = getPerson(stuck.escalation!.escalatedToId);
const humanStep = HUMAN_STEPS[0];
const howTo = getKbTopic('topic-run-ui-tests');
const outOfScopeContact = getPerson(OUT_OF_SCOPE.contactId);

const bySystem = Object.values(REQUEST_SYSTEMS)
  .map((sys) => ({ sys, n: REQUESTS.filter((r) => r.system === sys).length }))
  .filter((x) => x.n > 0)
  .map((x) => `${x.n} in ${x.sys}`)
  .join(', ');

const countOn = (day: 2 | 3, time: string, status: string) =>
  Object.values(statusesAt(day, time)).filter((s) => s === status).length;

const thread = (messages: ChatMessage[], name: string) => messages.filter((m) => (m.thread ?? 'main') === name);

function View({ state, freshMessageIds }: SceneViewProps) {
  if (state.view === 'slack') {
    return (
      <SlackFrame>
        <ChatThread messages={thread(state.messages, 'slack')} freshIds={freshMessageIds} statuses={state.requestStatuses} />
      </SlackFrame>
    );
  }
  if (state.view === 'manager') {
    return (
      <TeamsFrame viewerId={manager.id}>
        <ChatThread
          messages={thread(state.messages, 'manager')}
          freshIds={freshMessageIds}
          statuses={state.requestStatuses}
          selfId={manager.id}
        />
      </TeamsFrame>
    );
  }
  return (
    <TeamsFrame
      side={
        state.extra.panel ? (
          <ChecklistPanel title={`${firstName}'s onboarding checklist`} requestIds={ids} statuses={state.requestStatuses} />
        ) : undefined
      }
    >
      <ChatThread messages={thread(state.messages, 'main')} freshIds={freshMessageIds} statuses={state.requestStatuses} selfId={NEW_HIRE.id} />
    </TeamsFrame>
  );
}

const scene: Scene = {
  id: 'teams-days-1-3',
  title: `${agent} in Teams, days 1–3`,
  order: 20,
  theme: 'teams',
  initialState: initialState(1, { view: 'teams', time: '8:58 AM', requestStatuses: statusesAt(1, '8:58 AM') }),
  steps: [
    // ------------------------------------------------------------------ Day 1
    {
      id: 'open',
      label: `Day 1: ${firstName} opens Teams`,
      notes: {
        talkingPoint: `Day one. ${firstName}'s VM works thanks to the pre-start checklist. Today this is where needs start being discovered one at a time, and the waits stack up.`,
        figure: `Today: ${PITCH.blockedDaysToday} blocked business days per new hire.`,
      },
    },
    {
      id: 'greet',
      label: `${agent} greets and asks team and role`,
      notes: { talkingPoint: `${agent} lives in Teams and Slack and uses CVS sign-on, so it knows who is asking. It only needs the team and role.` },
      apply: say('greet', 'agent', `Hi ${firstName}, welcome to CVS Health! I'm ${agent}, your onboarding guide. Which team and role are you joining?`),
    },
    {
      id: 'answer',
      label: `${firstName} answers`,
      notes: { talkingPoint: 'One sentence from the new hire.' },
      apply: all(setClock(1, '9:01 AM'), say('answer', NEW_HIRE.id, `${NEW_HIRE.title} on the ${NEW_HIRE.team} team.`)),
    },
    {
      id: 'checklist',
      label: 'Personalised checklist',
      notes: {
        talkingPoint: 'A complete, personalised checklist by team and role: access, environments, software. Nothing missing, nothing extra. It comes from documents CVS owns.',
      },
      apply: all(
        setClock(1, '9:02 AM'),
        say('checklist', 'agent', `Here is everything a ${NEW_HIRE.title} on ${NEW_HIRE.team} needs:`, {
          kind: 'checklist',
          title: `${ids.length} items`,
          requestIds: ids,
        }),
        setExtra({ panel: true }),
      ),
    },
    {
      id: 'summary',
      label: `${agent} summarises what it will file and asks to confirm`,
      notes: {
        talkingPoint: `${agent} never approves or grants anything. It files in ${firstName}'s name through CVS's existing request systems and approval workflows, and only after she confirms.`,
      },
      apply: all(
        setClock(1, '9:03 AM'),
        say(
          'summary',
          'agent',
          `I can file all ${ids.length} requests for you now: ${bySystem}. Each one goes through its normal approver; I don't approve or grant anything myself. Shall I file them?`,
          { kind: 'actions', title: `File ${ids.length} requests?`, actions: ['Confirm and file all', 'Review first'] },
        ),
      ),
    },
    {
      id: 'confirm',
      label: `${firstName} confirms`,
      notes: { talkingPoint: 'The new hire confirms. Nothing is filed before this.' },
      apply: all(setClock(1, '9:05 AM'), say('confirm', NEW_HIRE.id, 'Confirm and file all.')),
    },
    {
      id: 'filed',
      label: 'Everything filed at once',
      notes: {
        talkingPoint: 'This is the core of the pitch: every request goes in on day one, so the waits run at the same time instead of stacking up.',
        figure: 'All standard requests submitted on day one.',
      },
      apply: all(
        setClock(1, FILED_TIME),
        say('filed', 'agent', `Done: all ${ids.length} requests are filed. I'll track every one, remind approvers and escalate anything that gets stuck.`, {
          kind: 'filed',
          title: 'Filed',
          requestIds: ids,
        }),
      ),
    },
    {
      id: 'human-step',
      label: 'Exact instructions for the one step that needs her',
      notes: {
        talkingPoint: `For the one step that still needs a human, ${agent} gives exact instructions: which form, what to write, who approves, how long it takes.`,
      },
      apply: all(
        setClock(1, '9:08 AM'),
        say('human-step', 'agent', `One step still needs you: it unblocks "${REQUESTS.find((r) => r.id === humanStep.requestId)!.title}".`, {
          kind: 'instructions',
          stepId: humanStep.id,
        }),
      ),
    },
    // ------------------------------------------------------------------ Day 2
    {
      id: 'day2',
      label: 'Day 2: status, and a reminder to the approver',
      notes: {
        talkingPoint: `Day 2. Most requests are approved already, because they all started waiting on day one. One passed its typical wait, so ${agent} reminded the approver, without ${firstName} chasing anyone.`,
      },
      apply: all(
        setClock(2, stuck.reminder!.time),
        say(
          'day2',
          'agent',
          `Good morning ${firstName}! ${countOn(2, stuck.reminder!.time, 'done')} of ${ids.length} requests are approved and ${countOn(2, stuck.reminder!.time, 'in_review')} is waiting for approval. "${stuck.title}" passed its typical wait (${stuck.typicalWait}) with no answer, so I sent ${stuckApprover.name} a reminder.`,
          { kind: 'note', title: `Reminder sent to ${stuckApprover.name} · ${stuck.reminder!.time}`, body: `"${stuck.id} for ${NEW_HIRE.name} has been waiting since Day 1. Could you review it today?"` },
        ),
      ),
    },
    {
      id: 'howto-q',
      label: `${firstName} asks a how-to question`,
      notes: { talkingPoint: 'Questions that today bounce between managers, leads and other contractors.' },
      apply: all(setClock(2, '10:15 AM'), say('howto-q', NEW_HIRE.id, howTo.problem)),
    },
    {
      id: 'howto-a',
      label: 'Answer with source, owner, review date, and a flag button',
      notes: {
        talkingPoint: 'Every answer cites the CVS document it came from, its owner and when it was last reviewed. One click flags it as wrong or outdated and notifies the owner.',
      },
      apply: say('howto-a', 'agent', 'From the onboarding knowledge base:', { kind: 'kb-answer', topicId: howTo.id, flaggable: true }),
    },
    {
      id: 'oos-q',
      label: `${firstName} asks something outside the knowledge base`,
      notes: { talkingPoint: 'Now a question the knowledge base does not cover.' },
      apply: all(setClock(2, '11:40 AM'), say('oos-q', NEW_HIRE.id, OUT_OF_SCOPE.question)),
    },
    {
      id: 'oos-a',
      label: `"I don't know", and who to ask`,
      notes: {
        talkingPoint: `Honest fallback: when the answer isn't in the knowledge base, ${agent} says so and sends the person to the right human. It doesn't guess.`,
      },
      apply: say(
        'oos-a',
        'agent',
        `I don't know: that isn't in the CVS onboarding knowledge base, so I won't guess. ${OUT_OF_SCOPE.reason} Please ask ${outOfScopeContact.name}, your ${outOfScopeContact.title.toLowerCase()} at ${outOfScopeContact.org}.`,
      ),
    },
    {
      id: 'escalate',
      label: 'Still stuck: escalated, and Maria is told',
      notes: {
        talkingPoint: `Still no answer after the reminder, so ${agent} escalated to the right person and told ${firstName} what it did. Nothing sits forgotten in a queue.`,
      },
      apply: all(
        setClock(2, stuck.escalation!.time),
        say(
          'escalate',
          'agent',
          `Update: still no answer from ${stuckApprover.name} after this morning's reminder, so I escalated "${stuck.title}" to ${escalationContact.name}, ${escalationContact.title}. I'll let you know as soon as it moves.`,
          { kind: 'note', title: `Escalated to ${escalationContact.name} · ${stuck.escalation!.time}`, body: stuck.escalation!.reason + '.' },
        ),
      ),
    },
    {
      id: 'manager-q',
      label: `Manager ${manager.name} asks for status`,
      notes: { talkingPoint: `The manager's view. Today ${manager.name} finds out status by asking around.` },
      apply: all(
        setClock(2, '3:10 PM'),
        showView('manager'),
        say('manager-q', manager.id, `How is ${NEW_HIRE.name}'s onboarding going?`, undefined, 'manager'),
      ),
    },
    {
      id: 'manager-a',
      label: 'Status of every request in one place',
      notes: {
        talkingPoint: `${agent} answers with every request and its status in one place, including the escalation.`,
      },
      apply: say(
        'manager-a',
        'agent',
        `${firstName} has ${countOn(2, '3:10 PM', 'done')} of ${ids.length} requests done. One is escalated to ${escalationContact.name}; one waits for approval.`,
        { kind: 'status-table', title: 'Status', requestIds: ids },
        'manager',
      ),
    },
    {
      id: 'slack',
      label: 'Same agent in Slack',
      notes: {
        talkingPoint: `Same agent in Slack. One agent behind both channels, the same status wherever ${firstName} asks.`,
      },
      apply: all(
        setClock(2, '4:30 PM'),
        showView('slack'),
        say('slack-q', NEW_HIRE.id, 'Where are my requests at?', undefined, 'slack'),
        say('slack-a', 'agent', 'Here is your status right now:', { kind: 'status-table', title: 'Status', requestIds: ids }, 'slack'),
      ),
    },
    // ------------------------------------------------------------------ Day 3
    {
      id: 'day3',
      label: 'Day 3: fully set up',
      notes: {
        talkingPoint: `Day 3 and ${firstName} is fully set up and productive.`,
        figure: `${PITCH.blockedDaysWithAriadne} blocked days instead of ${PITCH.blockedDaysToday}; ${PITCH.hoursRecovered} hours recovered per ${PITCH.groupSize} new hires.`,
      },
      apply: all(
        setClock(3, '10:00 AM'),
        showView('teams'),
        say('day3', 'agent', `Good news: "${stuck.title}" was approved after the escalation. All ${ids.length} requests are done. You're fully set up!`),
      ),
    },
  ],
  View,
};

export default scene;

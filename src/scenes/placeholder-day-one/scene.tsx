/**
 * PLACEHOLDER scene — proves the shell end to end (steps, back, jump, reset,
 * notes, day clock, typing effect, live request statuses). The real
 * "Ariadne in Teams, days 1–3" scene replaces it; delete this folder then.
 */
import { ChatThread } from '../../components/Chat';
import { TeamsFrame } from '../../components/frames/TeamsFrame';
import { RequestList } from '../../components/RequestList';
import { BRAND } from '../../config/brand';
import { NEW_HIRE, PITCH, REQUESTS } from '../../data/dataset';
import { getApprover, getPerson, stuckRequests, statusesOnDay } from '../../data/selectors';
import { all, initialState, say, setDay, setExtra } from '../../engine/helpers';
import type { Scene, SceneViewProps } from '../../engine/types';
import './day-one.css';

const firstName = NEW_HIRE.name.split(' ')[0];
const allIds = REQUESTS.map((r) => r.id);
const stuck = stuckRequests()[0];
const doneOnDay2 = Object.values(statusesOnDay(2)).filter((s) => s === 'done').length;

function View({ state, freshMessageIds }: SceneViewProps) {
  const showPanel = state.extra.panel === true;
  return (
    <TeamsFrame
      side={
        showPanel ? (
          <div className="dayone-panel" data-testid="request-panel">
            <h3>Your onboarding requests</h3>
            <p>
              {NEW_HIRE.title} · {NEW_HIRE.team}
            </p>
            <RequestList requestIds={allIds} statuses={state.requestStatuses} />
          </div>
        ) : undefined
      }
    >
      <ChatThread messages={state.messages} freshIds={freshMessageIds} statuses={state.requestStatuses} selfId={NEW_HIRE.id} />
    </TeamsFrame>
  );
}

const scene: Scene = {
  id: 'placeholder-day-one',
  title: 'Placeholder — Day one: everything filed at once',
  order: 20,
  theme: 'teams',
  // Day 1 morning, nothing filed yet.
  initialState: initialState(1, { time: '9:02 AM', requestStatuses: statusesOnDay(0) }),
  steps: [
    {
      id: 'open',
      label: `${firstName} opens Teams on day one`,
      notes: {
        talkingPoint: `Meet ${firstName}, a ${NEW_HIRE.title} joining a ${NEW_HIRE.vendor} team at CVS. Today, day one is when the labyrinth starts: needs are discovered one at a time.`,
        figure: `Today: ${PITCH.blockedDaysToday} blocked business days per new hire.`,
      },
    },
    {
      id: 'greet',
      label: `${BRAND.agentName} greets and asks team and role`,
      notes: { talkingPoint: `${BRAND.agentName} lives in Teams and Slack. It starts by asking which team and role she is joining — that's all it needs.` },
      apply: say(
        'greet',
        'agent',
        `Hi ${firstName}, welcome to CVS Health! I'm ${BRAND.agentName}, your onboarding guide. Which team and role are you joining?`,
      ),
    },
    {
      id: 'answer',
      label: `${firstName} answers`,
      notes: { talkingPoint: 'One sentence from the new hire.' },
      apply: say('answer', NEW_HIRE.id, `${NEW_HIRE.title} on the ${NEW_HIRE.team} team.`),
    },
    {
      id: 'checklist',
      label: 'Personalised checklist appears',
      notes: {
        talkingPoint: 'A complete, personalised checklist by team and role: nothing missing, nothing extra. It comes from documents CVS owns.',
      },
      apply: all(
        say('checklist', 'agent', `Here is everything a ${NEW_HIRE.title} on ${NEW_HIRE.team} needs: ${allIds.length} requests. Shall I file them all now?`, {
          kind: 'actions',
          title: `${allIds.length} requests ready to file`,
          actions: ['File all', 'Review first'],
        }),
        setExtra({ panel: true }),
      ),
    },
    {
      id: 'confirm',
      label: `${firstName} confirms`,
      notes: { talkingPoint: 'Nothing is filed without the new hire confirming. Every request still goes through the normal CVS approvals.' },
      apply: say('confirm', NEW_HIRE.id, 'Yes, file them all.'),
    },
    {
      id: 'filed',
      label: 'Everything filed at once',
      notes: {
        talkingPoint: 'This is the core idea: every request goes in on day one, so the waits run at the same time instead of stacking up.',
        figure: 'All standard requests submitted on day one.',
      },
      apply: all(
        setDay(1, '9:06 AM'),
        say('filed', 'agent', `Done. All ${allIds.length} requests are filed. I'll track each one, remind approvers and escalate anything that gets stuck.`),
      ),
    },
    {
      id: 'day2',
      label: 'Day 2: one request stuck, escalated',
      notes: {
        talkingPoint: `Day 2. Most requests are already done. One got stuck: ${BRAND.agentName} noticed and escalated it to the right person, without ${firstName} chasing anyone.`,
      },
      apply: all(
        setDay(2, '10:00 AM'),
        say(
          'day2',
          'agent',
          `Good morning ${firstName}! ${doneOnDay2} of ${allIds.length} requests are done. "${stuck.title}" had no answer from ${getApprover(stuck).name} after the typical wait (${stuck.typicalWait}), so I escalated it to ${getPerson(stuck.escalation!.escalatedToId).name}.`,
          { kind: 'requests', title: 'Escalated request (live status)', requestIds: [stuck.id] },
        ),
      ),
    },
    {
      id: 'day3',
      label: 'Day 3: fully set up',
      notes: {
        talkingPoint: `Day 3 and ${firstName} is fully set up and productive.`,
        figure: `${PITCH.blockedDaysWithAriadne} blocked days instead of ${PITCH.blockedDaysToday}; ${PITCH.hoursRecovered} hours recovered per ${PITCH.groupSize} new hires.`,
      },
      apply: all(setDay(3, '11:30 AM'), say('day3', 'agent', `You're fully set up: all ${allIds.length} requests are done. Welcome aboard!`)),
    },
  ],
  View,
};

export default scene;

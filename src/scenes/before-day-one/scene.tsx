/**
 * Scene: Before day one — pre-start checklist (webmail) and Service Desk assist.
 * Before the VM works, Teams and Slack are unreachable; the only channel is a
 * phone call to the Service Desk. Everything shown comes from the dataset.
 */
import { BRAND } from '../../config/brand';
import { CONTACTS, NEW_HIRE, SERVICE_DESK_CALL } from '../../data/dataset';
import { getKbTopic, getPerson, getVendorManager } from '../../data/selectors';
import { all, initialState, say, setExtra, setTime, showView } from '../../engine/helpers';
import { ServiceDeskView } from './ServiceDeskView';
import { MailView } from './MailView';
import type { Scene, SceneViewProps } from '../../engine/types';
import './before-day-one.css';

const firstName = NEW_HIRE.name.split(' ')[0];
const analyst = getPerson(SERVICE_DESK_CALL.analystId);
const topic = getKbTopic(SERVICE_DESK_CALL.topicId);

function View(props: SceneViewProps) {
  return props.state.view === 'desk' ? <ServiceDeskView {...props} /> : <MailView {...props} />;
}

const scene: Scene = {
  id: 'before-day-one',
  title: 'Before day one — pre-start checklist and Service Desk assist',
  order: 10,
  theme: 'email',
  initialState: initialState(0, { view: 'inbox', time: '3:40 PM' }),
  steps: [
    {
      id: 'inbox',
      label: `${firstName}'s inbox, the Friday before she starts`,
      notes: {
        talkingPoint: `The hardest days are the ones before the virtual machine works. ${firstName} has no Teams, no Slack: before the VM works, the only channel is a phone call to the Service Desk.`,
        figure: 'Today a new contractor loses 5–10 business days getting set up.',
      },
    },
    {
      id: 'open-email',
      label: 'Open the pre-start checklist',
      notes: {
        talkingPoint: `Before day one, ${BRAND.agentName} sends a pre-start checklist to the new hire and the vendor manager (${getVendorManager().name} in copy): VM setup, credentials and MFA, what to have ready.`,
      },
      apply: showView('email'),
    },
    {
      id: 'highlight',
      label: 'What to tell the Service Desk',
      notes: {
        talkingPoint: `It even says exactly what to tell the Service Desk if something fails. And it is generated from the CVS-owned knowledge base that ${BRAND.agentName} uses, so the checklist and the agent never contradict each other.`,
      },
      apply: setExtra({ highlight: 'service-desk' }),
    },
    {
      id: 'call',
      label: `${firstName} calls the Service Desk`,
      notes: {
        talkingPoint: `${firstName} tries the VM and the MFA prompt never arrives. She calls the Service Desk: the only channel she has. ${analyst.name} takes the call.`,
      },
      apply: all(showView('desk'), setTime('4:25 PM'), setExtra({ highlight: undefined, ticket: 'in_progress' })),
    },
    {
      id: 'ask',
      label: `The analyst asks ${BRAND.agentName}`,
      notes: {
        talkingPoint: `Service Desk staff can ask ${BRAND.agentName} during the call. No searching through wikis while the new hire waits on the line.`,
      },
      apply: say('sd-ask', analyst.id, `New hire on the line can't log in to the VM: the MFA prompt doesn't arrive. What do I do?`),
    },
    {
      id: 'answer',
      label: `${BRAND.agentName} answers step by step, with its source`,
      notes: {
        talkingPoint: `A step-by-step answer, with the document it came from, its owner and when it was last reviewed. Exactly the same steps that are in ${firstName}'s checklist.`,
        figure: 'Answers tied to sources; if it is not in the knowledge base, the agent says so.',
      },
      apply: say('sd-answer', 'agent', `Here are the steps from the onboarding knowledge base:`, { kind: 'kb-answer', topicId: topic.id }),
    },
    {
      id: 'resolved',
      label: 'Resolved on the first call',
      notes: {
        talkingPoint: `Resolved on the first call, and ${firstName} is ready for Monday. Faster, consistent answers for new hires who can't reach Teams or Slack yet.`,
        figure: `Pilot target: fewer Service Desk contacts per new hire. Service Desk: ${CONTACTS.serviceDeskPhone}.`,
      },
      apply: all(setTime('4:31 PM'), setExtra({ ticket: 'resolved' })),
    },
  ],
  View,
};

export default scene;

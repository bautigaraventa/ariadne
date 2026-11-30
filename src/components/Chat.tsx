import { useEffect, useState } from 'react';
import type { RequestStatus } from '../data/dataset';
import type { ChatCard, ChatMessage } from '../engine/types';
import { Avatar, displayName, isAgentSender } from './Avatar';
import { GapReport, KbAnswer, StaleReminder } from './Kb';
import { BlockedList, ChecklistCard, FiledCards, InstructionsCard, StatusTable } from './Onboarding';
import { RequestList } from './RequestList';

export const TYPING_MS = 900;

/**
 * Chat thread. Agent messages listed in `freshIds` show a short "typing…"
 * indicator before their text, so a click reads as a live agent. Moving back
 * or jumping never animates (freshIds is empty then).
 */
export function ChatThread({
  messages,
  freshIds,
  statuses,
  selfId,
}: {
  messages: ChatMessage[];
  freshIds: string[];
  statuses: Record<string, RequestStatus>;
  /** Person whose own messages are right-aligned (the viewer). */
  selfId?: string;
}) {
  return (
    <div className="chat-thread" data-testid="chat-thread">
      {messages.map((m) => (
        <ChatMessageView
          key={m.id}
          message={m}
          animate={isAgentSender(m.from) && freshIds.includes(m.id)}
          statuses={statuses}
          mine={m.from === selfId}
        />
      ))}
    </div>
  );
}

function ChatMessageView({
  message,
  animate,
  statuses,
  mine,
}: {
  message: ChatMessage;
  animate: boolean;
  statuses: Record<string, RequestStatus>;
  mine: boolean;
}) {
  const [typing, setTyping] = useState(animate);
  useEffect(() => {
    // If the presenter clicks on before the delay ends, show the text at once.
    if (!animate) {
      setTyping(false);
      return;
    }
    const t = window.setTimeout(() => setTyping(false), TYPING_MS);
    return () => window.clearTimeout(t);
  }, [animate]);

  return (
    <div className={`chat-msg${mine ? ' is-mine' : ''}`} data-message={message.id} data-from={message.from}>
      {!mine && <Avatar id={message.from} size={32} />}
      <div className="chat-msg-body">
        {!mine && <div className="chat-msg-author">{displayName(message.from)}</div>}
        {typing ? (
          <div className="chat-typing" data-testid="typing" aria-label="typing">
            <span />
            <span />
            <span />
          </div>
        ) : (
          <div className="chat-bubble">
            {message.text && <p>{message.text}</p>}
            {message.card && <Card card={message.card} statuses={statuses} />}
          </div>
        )}
      </div>
    </div>
  );
}

function Card({ card, statuses }: { card: ChatCard; statuses: Record<string, RequestStatus> }) {
  return (
    <div className="chat-card">
      {'title' in card && <div className="chat-card-title">{card.title}</div>}
      {card.kind === 'requests' && <RequestList requestIds={card.requestIds} statuses={statuses} compact />}
      {card.kind === 'actions' && (
        <div className="chat-card-actions">
          {card.actions.map((a) => (
            <span key={a} className="chat-card-button">
              {a}
            </span>
          ))}
        </div>
      )}
      {card.kind === 'note' && <p className="chat-card-note">{card.body}</p>}
      {card.kind === 'kb-answer' && <KbAnswer topicId={card.topicId} flaggable={card.flaggable} revisionIds={card.revisionIds} />}
      {card.kind === 'checklist' && <ChecklistCard requestIds={card.requestIds} statuses={statuses} />}
      {card.kind === 'filed' && <FiledCards requestIds={card.requestIds} statuses={statuses} />}
      {card.kind === 'instructions' && <InstructionsCard stepId={card.stepId} />}
      {card.kind === 'stale-reminder' && <StaleReminder docId={card.docId} />}
      {card.kind === 'gap-report' && <GapReport />}
      {card.kind === 'blocked-list' && <BlockedList day={card.day} time={card.time} />}
      {card.kind === 'status-table' && <StatusTable requestIds={card.requestIds} statuses={statuses} />}
    </div>
  );
}

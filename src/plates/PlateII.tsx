import {
  PlateSheet,
  PlateTitleRow,
  PlateLede,
  PlateCaption,
  PlateFooter,
  PlatePanel,
} from '@/components/PlateSheet'

interface ConversationRow {
  role: string
  text: string
  borderClass: string
  roleClass: string
  textClass: string
}

// illustrative — design-reference values, not measured
const CONVERSATION: ConversationRow[] = [
  {
    role: 'USER',
    text: 'What is a context window?',
    borderClass: 'border-ink-nav/28',
    roleClass: 'text-ink-nav',
    textClass: 'text-ink-body',
  },
  {
    role: 'ASSISTANT',
    text: 'It is the span of tokens held in view…',
    borderClass: 'border-ink-nav/18',
    roleClass: 'text-ink-muted',
    textClass: 'text-ink-soft',
  },
  {
    role: 'USER',
    text: 'And how does retrieval help?',
    borderClass: 'border-ink-nav/28',
    roleClass: 'text-ink-nav',
    textClass: 'text-ink-body',
  },
]

interface OrderEntry {
  term: string
  gloss: string
}

const ORDERS: OrderEntry[] = [
  { term: 'Role', gloss: 'who the model acts as.' },
  { term: 'Voice & Tone', gloss: 'how it should sound.' },
  { term: 'Boundaries', gloss: 'what it must refuse or avoid.' },
  { term: 'Tools', gloss: 'instruments it may call.' },
  { term: 'Format', gloss: 'the shape of its replies.' },
  { term: 'Knowledge', gloss: 'facts and context to assume.' },
]

/** Plate II — the system prompt as standing orders. */
export function PlateII() {
  return (
    <PlateSheet label="Plate II — System Prompt">
      <PlateTitleRow no={'PLATE\u00A0II'} title="Standing Orders" subject="SUBJECT · SYSTEM" />
      <PlateLede>
        Before a single word of conversation, the model reads its standing orders — a hidden brief,
        pinned first and re-read every turn, that fixes who it is and how it must answer.
      </PlateLede>

      <div className="grid gap-[34px] @3xl:grid-cols-2 @3xl:gap-[40px] @5xl:gap-[56px]">
        <div>
          <PlateCaption>THE ORDER OF READING</PlateCaption>

          <div className="mb-[10px] flex items-center gap-[14px] rounded-[2px] border border-gold bg-gold/10 px-[16px] py-[14px]">
            <div className="h-[9px] w-[9px] flex-none rotate-45 bg-gold" />
            <div className="flex-1">
              <div className="font-mono text-label font-medium tracking-[.1em] text-gold">
                SYSTEM · PINNED
              </div>
              <div className="mt-[3px] font-body text-note text-ink-bright">
                “You are a careful guide to language models…”
              </div>
            </div>
          </div>

          {CONVERSATION.map((row) => (
            <div
              key={`${row.role}-${row.text}`}
              className={`mb-[10px] flex flex-col gap-x-[14px] gap-y-[2px] rounded-[2px] border px-[16px] py-[12px] @2xl:flex-row @2xl:items-baseline ${row.borderClass}`}
            >
              <span
                className={`w-[84px] flex-none font-mono text-label font-medium tracking-[.1em] ${row.roleClass}`}
              >
                {row.role}
              </span>
              <span className={`font-body text-note ${row.textClass}`}>{row.text}</span>
            </div>
          ))}

          <p className="mt-[16px] font-body text-note text-ink-muted italic">
            The orders sit beneath every exchange. The reader never sees them — only their effect.
          </p>
        </div>

        <div>
          <PlateCaption>WHAT THE ORDERS SET</PlateCaption>

          <div className="flex flex-col gap-[13px]">
            {ORDERS.map((entry) => (
              <div key={entry.term} className="flex items-baseline gap-[14px]">
                <span className="h-[9px] w-[9px] flex-none rounded-full border-[1.5px] border-gold" />
                <div>
                  <span className="font-display text-[18px] font-medium text-ink-bright">
                    {entry.term}
                  </span>
                  <span className="font-body text-note text-ink-soft">
                    {' — '}
                    {entry.gloss}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <PlatePanel caption="COST · 412 TOKENS" className="mt-[24px]">
            <p className="font-body text-note text-ink-soft">
              The orders occupy the first stretch of the context window — small, but always present.
            </p>
          </PlatePanel>
        </div>
      </div>

      <PlateFooter left="SURVEYED MMXXVI · THE ATLAS" right="READ FIRST · EVERY TURN" />
    </PlateSheet>
  )
}

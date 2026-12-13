/// <reference lib="esnext.temporal" preserve="true" />

export type CalendarDate = Temporal.PlainDate | Temporal.Instant | Temporal.ZonedDateTime

export type RelType = 'PARENT' | 'CHILD' | 'SIBLING'

export type RelatedTo = {
  uid: string
  reltype: RelType
}

export type Address = string | {
  name: string
  uri: string
}

export enum Day {
  mo = 'MO',
  tu = 'TU',
  we = 'WE',
  th = 'TH',
  fr = 'FR',
  sa = 'SA',
  su = 'SU',
}

export enum Frequency {
  daily = 'DAILY',
  weekly = 'WEEKLY',
  monthly = 'MONTHLY',
  yearly = 'YEARLY',
}

export type RuleFreq = `${Frequency}`

export type RuleDay = `${Day}`

export type Rule = {
  freq: RuleFreq
  count?: number
  interval?: number
  until?: CalendarDate
  wkst?: `${Day.mo | Day.su}`
  byday?: RuleDay | RuleDay[]
  byweekno?: number | number[]
  bymonth?: number | number[]
  bymonthday?: number | number[]
  byyearday?: number | number[]
  byhour?: number | number[]
  byminute?: number | number[]
}

export type EventStatus = 'TENTATIVE' | 'CONFIRMED' | 'CANCELLED'

export type Klass = 'PUBLIC' | 'PRIVATE' | 'CONFIDENTIAL'

export type Transp = 'TRANSPARENT' | 'OPAQUE'

type Seconds = `${number}S`
type Minutes = `${number}M${'' | Seconds}`
type Hours = `${number}H${'' | Minutes}`
type Time = `T${Hours | Minutes | Seconds}`

export type Duration =
  | `P${number}W`
  | `P${number}D${'' | Time}`
  | `P${Time}`

export type FreeBusyType = 'FREE' | 'BUSY' | 'BUSY-TENTATIVE' | 'BUSY-UNAVAILABLE'

export type BusyType = 'BUSY' | 'BUSY-UNAVAILABLE' | 'BUSY-TENTATIVE'

export type EndDatePropertyName = 'DTEND' | 'DUE'

export type DateListPropertyName = 'RDATE' | 'EXDATE'

export interface Availability {
  uid?: string
  stamp?: Temporal.Instant
  start?: Temporal.Instant | Temporal.ZonedDateTime
  end?: Temporal.Instant | Temporal.ZonedDateTime
  duration?: Duration
  busyType?: BusyType
  klass?: Klass
  created?: Temporal.Instant
  lastModified?: Temporal.Instant
  location?: string
  organizer?: Address
  priority?: number
  sequence?: number
  summary?: string
  description?: string
  url?: URL
  categories?: string[]
  xProps?: { [xKey: string]: string }
}

export interface Available {
  uid?: string
  stamp?: Temporal.Instant
  start: Temporal.Instant | Temporal.ZonedDateTime
  end?: Temporal.Instant | Temporal.ZonedDateTime
  duration?: Duration
  created?: Temporal.Instant
  description?: string
  lastModified?: Temporal.Instant
  location?: string
  recurrenceId?: Temporal.Instant | Temporal.ZonedDateTime
  rrule?: Rule
  summary?: string
  categories?: string[]
  rdate?: (Temporal.Instant | Temporal.ZonedDateTime)[]
  exdate?: (Temporal.Instant | Temporal.ZonedDateTime)[]
  xProps?: { [xKey: string]: string }
}

export type FreeBusyPeriod = {
  start: Temporal.Instant | Temporal.ZonedDateTime
  type?: FreeBusyType
} & (
  | { end: Temporal.Instant | Temporal.ZonedDateTime; duration?: never }
  | { end?: never; duration: Duration }
)

export interface FreeBusy {
  uid?: string
  stamp?: Temporal.Instant
  start?: Temporal.Instant | Temporal.ZonedDateTime
  end?: Temporal.Instant | Temporal.ZonedDateTime
  organizer?: Address
  attendee?: Address | Address[]
  contact?: string | string[]
  comment?: string | string[]
  url?: URL | string
  freeBusy: FreeBusyPeriod[]
  xProps?: { [xKey: string]: string }
}

interface EventBase<T extends CalendarDate> {
  uid: string
  relatedTo?: RelatedTo | RelatedTo[]
  location?: string
  geo?: number[]
  summary?: string
  description?: string
  stamp?: Temporal.Instant
  start: T
  end?: T
  startTz?: never
  endTz?: never
  attach?: string | string[]
  url?: URL
  status?: EventStatus
  categories?: string[]
  rrule?: Rule
  rdate?: CalendarDate[]
  exdate?: CalendarDate[]
  klass?: Klass
  transp?: Transp
  sequence?: number
  priority?: number
  lastModified?: Temporal.Instant
  [xKey: `X-${string}` | `x-${string}`]: unknown
}

type PersonalEvent = {
  organizer?: never
  attendee?: never
}

type GroupEvent = {
  organizer: Address
  attendee: Address | Address[]
}

export type Event = (
  | EventBase<Temporal.PlainDate>
  | EventBase<Temporal.Instant | Temporal.ZonedDateTime>
) & (PersonalEvent | GroupEvent)

export type TodoStatus = 'NEEDS-ACTION' | 'COMPLETED' | 'IN-PROCESS' | 'CANCELLED'

export type Action = 'DISPLAY' | 'AUDIO' | 'EMAIL' | 'PROCEDURE'

export type RecurrenceStart =
  | { rrule: Rule; start: CalendarDate }
  | { rrule?: never; start?: CalendarDate }

export type TodoDates =
  | { start?: Temporal.PlainDate; due?: Temporal.PlainDate }
  | { start?: Temporal.Instant | Temporal.ZonedDateTime; due?: Temporal.Instant | Temporal.ZonedDateTime }

export interface Todo {
  uid: string
  relatedTo?: RelatedTo | RelatedTo[]
  stamp?: Temporal.Instant
  start?: CalendarDate
  rrule?: Rule
  due?: CalendarDate
  summary?: string
  categories?: string[]
  description?: string
  priority?: number
  status?: TodoStatus
  klass?: Klass
}

export interface Journal {
  uid: string
  relatedTo?: RelatedTo | RelatedTo[]
  stamp?: Temporal.Instant
  start?: CalendarDate
  rrule?: Rule
  summary?: string
  description?: string
}

export interface Alarm {
  action: Action
  trigger: string
  description?: string
  summary?: string
  attendee?: Address | Address[]
  attach?: string | string[]
  duration?: Duration
  repeat?: number
  xProps?: { [xKey: string]: string }
}

export interface Timezone {
  start: Temporal.PlainDateTime
  tzOffsetFrom: string
  tzOffsetTo: string
  tzname: string
}

export type Method  = 'PUBLISH' | 'REQUEST' | 'REPLY' | 'CANCEL'

export type Calscale = 'GREGORIAN' | 'CHINESE'

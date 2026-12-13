import { Day, Frequency, type Rule } from './types.ts'

export function isSecondOccurrence(value: Temporal.ZonedDateTime): boolean {
  // RFC 5545 resolves an ambiguous local date-time to its first occurrence.
  return value.toPlainDateTime().toZonedDateTime(value.timeZoneId, { disambiguation: 'earlier' }).epochNanoseconds !== value.epochNanoseconds
}

function values<T>(value: T | T[] | undefined): T[] {
  return value === undefined ? [] : Array.isArray(value) ? value : [value]
}

function validateCount(count: number) {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error('COUNT must be a positive safe integer')
  }
}

function validateInterval(interval: number) {
  if (!Number.isSafeInteger(interval) || interval < 1) {
    throw new Error('INTERVAL must be a positive safe integer')
  }
}

function validateUntil(rule: Rule, start: Temporal.PlainDate | Temporal.Instant | Temporal.ZonedDateTime) {
  if (!start) throw new Error('RRULE requires DTSTART')
  if (rule.until === undefined) return
  if (rule.count) {
    throw new Error('COUNT and UNTIL must not be used together')
  }
  if ((start instanceof Temporal.PlainDate) !== (rule.until instanceof Temporal.PlainDate)) {
    throw new Error('UNTIL must have the same value type as DTSTART')
  }
}

function hasEnumValue(members: Record<string, string>, value: string): boolean {
  for (const key in members) {
    if (Object.hasOwn(members, key) && members[key] === value) return true
  }
  return false
}

function validateFrequencyAndWeekdays(rule: Rule) {
  if (!hasEnumValue(Frequency, rule.freq)) {
    throw new Error('Invalid FREQ')
  }
  if (rule.wkst !== undefined && rule.wkst !== Day.mo && rule.wkst !== Day.su) {
    throw new Error('Invalid WKST')
  }
  for (const day of values(rule.byday)) {
    if (!hasEnumValue(Day, day)) {
      throw new Error('Invalid BYDAY')
    }
  }
}

function validateDateParts(rule: Rule) {
  // RFC 5545 §3.3.10. Empty lists are omitted during serialization.
  for (const month of values(rule.bymonth)) {
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error('BYMONTH must be an integer from 1 to 12')
    }
  }
  for (const day of values(rule.bymonthday)) {
    if (rule.freq === Frequency.weekly) throw new Error('BYMONTHDAY must not be used with WEEKLY')
    if (!Number.isInteger(day) || day === 0 || Math.abs(day) > 31) {
      throw new Error('BYMONTHDAY must be a non-zero integer from -31 to 31')
    }
  }
  for (const week of values(rule.byweekno)) {
    if (rule.freq !== Frequency.yearly) throw new Error('BYWEEKNO requires YEARLY')
    if (!Number.isInteger(week) || week === 0 || Math.abs(week) > 53) {
      throw new Error('BYWEEKNO must be a non-zero integer from -53 to 53')
    }
  }
  for (const day of values(rule.byyearday)) {
    if (rule.freq !== Frequency.yearly) throw new Error('BYYEARDAY requires YEARLY')
    if (!Number.isInteger(day) || day === 0 || Math.abs(day) > 366) {
      throw new Error('BYYEARDAY must be a non-zero integer from -366 to 366')
    }
  }
}

function validateTimeParts(rule: Rule, start: Temporal.PlainDate | Temporal.Instant | Temporal.ZonedDateTime) {
  for (const [part, max] of [['byhour', 23], ['byminute', 59]] as const) {
    const entries = values(rule[part])
    if (!entries.length) continue
    const name = part.toUpperCase()
    if (start instanceof Temporal.PlainDate) {
      throw new Error(`${name} must not be used with Temporal.PlainDate`)
    }
    for (const value of entries) {
      if (!Number.isInteger(value) || value < 0 || value > max) {
        throw new Error(`${name} must be an integer from 0 to ${max}`)
      }
    }
  }
}

export function validateRule(rule: Rule, start: Temporal.PlainDate | Temporal.Instant | Temporal.ZonedDateTime): void {
  validateUntil(rule, start)
  validateFrequencyAndWeekdays(rule)
  if (rule.count) validateCount(rule.count)
  if (rule.interval) validateInterval(rule.interval)
  validateDateParts(rule)
  validateTimeParts(rule, start)

  if (start instanceof Temporal.ZonedDateTime && isSecondOccurrence(start)) {
    throw new Error('RRULE cannot represent the second occurrence of repeated local time with TZID; use the first occurrence or explicitly pass Temporal.Instant for a UTC recurrence')
  }
}

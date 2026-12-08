import type { ChannelPost } from "./crm/types";
export type CalendarEvent = { id: string; title: string; kind: ChannelPost["kind"]; date: string; time: string; channel: string; confirmed: boolean };

/** Recorded publication timestamps only; createdAt is not a schedule. */
export function publicationEvents(posts: ChannelPost[]): CalendarEvent[] {
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return posts.flatMap(post => post.channels.flatMap(channel => {
    if (channel.status !== "published" || !channel.publishedAt) return [];
    const at = new Date(channel.publishedAt);
    if (!Number.isFinite(at.getTime())) return [];
    const parts = fmt.formatToParts(at);
    const value = (type: string) => parts.find(part => part.type === type)?.value ?? "";
    return [{ id: `${post.id}-${channel.name}`, title: post.title, kind: post.kind, date: `${value("year")}-${value("month")}-${value("day")}`, time: `${value("hour")}:${value("minute")}`, channel: channel.name, confirmed: Boolean(channel.resultNote) }];
  })).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
}
export function validCalendarDate(value: string): boolean {
  if (!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

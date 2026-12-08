import test from 'node:test';
import assert from 'node:assert/strict';
import { publicationEvents, validCalendarDate } from '../src/lib/publication-calendar.ts';
import { listLegacyTeam, LEGACY_TEAM_QUERY } from '../src/lib/legacy-team.ts';
test('shows only recorded publication in Bangkok 24-hour time, not creation or pending', () => {
  const posts = [{id:1,kind:'promotion',title:'โปร A',createdAt:'2026-01-01T00:00:00Z',channels:[{name:'line',status:'published',publishedAt:'2026-01-01T17:30:00Z',resultNote:'ok'},{name:'web',status:'pending'},{name:'facebook',status:'published',publishedAt:'bad'}]}];
  const result = publicationEvents(posts);
  assert.equal(result.length,1); assert.equal(result[0].date,'2026-01-02'); assert.equal(result[0].time,'00:30'); assert.equal(result[0].confirmed,true);
});
test('date validation rejects impossible dates', () => { assert.equal(validCalendarDate('2026-02-29'),false); assert.equal(validCalendarDate('2028-02-29'),true); });
test('employee query reads only safe confirmed columns and caps results', async () => {
  assert.doesNotMatch(LEGACY_TEAM_QUERY,/PASSWORD|USERNAME/i);
  const result = await listLegacyTeam(async sql => { assert.equal(sql, LEGACY_TEAM_QUERY); return Array.from({length:101},(_,i)=>({ID:i+1,FULLNAME:'Staff',STATUS:1,LEVEL:'user'})); });
  assert.equal(result.staff.length,100); assert.equal(result.hasMore,true);
});

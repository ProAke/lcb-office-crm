/** Read-only projections based on PHP source, subject to verification against deployed schema. */
export type DetailQuery = (sql: string, params: (number | string)[]) => Promise<Record<string, unknown>[]>;
export async function memberDetail(query: DetailQuery, id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid member id');
  const rows = await query('SELECT `id`, `name`, `lastname`, `phone`, `address`, `job`, `points`, `line_user_id` FROM `tb_member` WHERE `id` = ? LIMIT 1', [id]);
  if (!rows[0]) return null;
  const member = rows[0];
  const bookingLookup = async () => {
    const lineId = member.line_user_id;
    if (typeof lineId !== 'string' || !lineId.trim()) return {rows: null, ambiguous: false};
    const matches = await query('SELECT `id` FROM `tb_member` WHERE `line_user_id` = ? LIMIT 2', [lineId]);
    if (matches.length !== 1 || Number(matches[0].id) !== id) return {rows: null, ambiguous: true};
    // Guard again within the booking query so a duplicate introduced after the check is not exposed.
    const rows = await query('SELECT `appointment_date`, `appointment_time`, `car_plate`, `service_type`, `status` FROM `tb_booking` WHERE `line_user_id` = ? AND (SELECT COUNT(*) FROM `tb_member` WHERE `line_user_id` = ?) = 1 AND EXISTS (SELECT 1 FROM `tb_member` WHERE `id` = ? AND `line_user_id` = ?) ORDER BY `appointment_date` DESC, `appointment_time` DESC LIMIT 100', [lineId, lineId, id, lineId]);
    return {rows, ambiguous: false};
  };
  const [cars, bookings] = await Promise.allSettled([
    query('SELECT `id`, `license_plate`, `brand`, `model`, `year` FROM `tb_car` WHERE `member_id` = ? ORDER BY `id` DESC LIMIT 100', [id]),
    bookingLookup(),
  ]);
  return {member, cars: cars.status === 'fulfilled' ? cars.value : null, bookings: bookings.status === 'fulfilled' ? bookings.value.rows : null, bookingAmbiguous: bookings.status === 'fulfilled' && bookings.value.ambiguous, bookingError: bookings.status === 'rejected'};
}

/** Read-only projections based on PHP source, subject to verification against deployed schema. */
export type DetailQuery = (sql: string, params: (number | string)[]) => Promise<Record<string, unknown>[]>;
export async function memberDetail(query: DetailQuery, id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid member id');
  const rows = await query('SELECT `id`, `name`, `lastname`, `phone`, `address`, `job`, `points`, `line_user_id` FROM `tb_member` WHERE `id` = ? LIMIT 1', [id]);
  if (!rows[0]) return null;
  const member = rows[0];
  const [cars, bookings] = await Promise.allSettled([
    query('SELECT `id`, `license_plate`, `brand`, `model`, `year` FROM `tb_car` WHERE `member_id` = ? ORDER BY `id` DESC LIMIT 100', [id]),
    typeof member.line_user_id === 'string' && member.line_user_id.trim()
      ? query('SELECT `appointment_date`, `appointment_time`, `car_plate`, `service_type`, `status` FROM `tb_booking` WHERE `line_user_id` = ? ORDER BY `appointment_date` DESC, `appointment_time` DESC LIMIT 100', [member.line_user_id])
      : Promise.resolve(null),
  ]);
  return {member, cars: cars.status === 'fulfilled' ? cars.value : null, bookings: bookings.status === 'fulfilled' ? bookings.value : null, bookingError: bookings.status === 'rejected'};
}

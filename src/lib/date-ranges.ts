/**
 * Consistent UTC date-range helpers for RevenueEntry aggregation.
 */
export interface DashboardDateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  thisMonthStart: Date;
  sevenDaysAgoStart: Date;
}

export function getDashboardDateRanges(now: Date = new Date()): DashboardDateRanges {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const date = now.getUTCDate();

  const todayStart = new Date(Date.UTC(year, month, date, 0, 0, 0, 0));
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

  // Start of current week (Monday 00:00 UTC)
  const dayOfWeek = todayStart.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const thisWeekStart = new Date(
    todayStart.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000,
  );
  const lastWeekStart = new Date(
    thisWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000,
  );
  const thisMonthStart = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const sevenDaysAgoStart = new Date(
    todayStart.getTime() - 6 * 24 * 60 * 60 * 1000,
  );

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    thisMonthStart,
    sevenDaysAgoStart,
  };
}

const CALENDAR = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}';

async function graphql(token, query, variables) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      authorization: `bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': 'profile-readme',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`GitHub API responded ${response.status}`);
  const { data, errors } = await response.json();
  if (errors) throw new Error(errors.map((e) => e.message).join('; '));
  if (!data.user) throw new Error(`GitHub user ${variables.login} not found`);
  return data.user;
}

export function summarize(recent, years) {
  const recentDays = recent.weeks.flatMap((w) => w.contributionDays);
  const today = recentDays.at(-1).date;

  const history = new Map();
  for (const year of years) {
    for (const week of year.weeks) {
      for (const day of week.contributionDays) history.set(day.date, day.contributionCount);
    }
  }

  const dates = [...history.keys()].sort();
  let run = 0;
  let longestStreak = 0;
  for (const date of dates) {
    if (date > today) break;
    run = history.get(date) > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }

  return {
    lastYear: recent.totalContributions,
    activeDays: recentDays.slice(-365).filter((d) => d.contributionCount > 0).length,
    longestStreak,
    allTime: years.reduce((sum, y) => sum + y.totalContributions, 0),
    since: Number(dates[0].slice(0, 4)),
    weeks: recent.weeks.map((w) => ({
      start: w.contributionDays[0].date,
      total: w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0),
    })),
  };
}

export async function fetchStats(login, token) {
  const { contributionsCollection: latest } = await graphql(
    token,
    `query($login:String!){user(login:$login){contributionsCollection{contributionYears ${CALENDAR}}}}`,
    { login },
  );

  const perYear = latest.contributionYears
    .map((y) => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){${CALENDAR}}`)
    .join(' ');
  const history = await graphql(token, `query($login:String!){user(login:$login){${perYear}}}`, { login });

  return summarize(
    latest.contributionCalendar,
    Object.values(history).map((y) => y.contributionCalendar),
  );
}

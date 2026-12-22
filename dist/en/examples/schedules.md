# vCrontab · Quartz cron examples

[Quartz cron examples](https://small-stone.github.io/vCrontab/dist/en/examples/) · [Syntax and weekday numbering](https://small-stone.github.io/vCrontab/dist/en/docs/syntax/)

| Schedule | Expression |
| --- | --- |
| Every 15 min | `0 */15 * * * ?` |
| Hourly | `0 0 * * * ?` |
| Daily at 09:00 | `0 0 9 * * ?` |
| Weekdays at 09:00 | `0 0 9 ? * 2-6` |
| First day of each month at midnight | `0 0 0 1 * ?` |
| Every 10 seconds | `*/10 * * * * ?` |
| Daily at 08:00 and 18:00 | `0 0 8,18 * * ?` |
| Hourly from 09:00 to 17:00 | `0 0 9-17 * * ?` |
| Weekends at 10:30 | `0 30 10 ? * 1,7` |
| Mondays at 08:30 | `0 30 8 ? * 2` |
| Last day of each month at 23:00 | `0 0 23 L * ?` |
| Last weekday of each month at 18:00 | `0 0 18 LW * ?` |
| Second Friday of each month at 17:30 | `0 30 17 ? * 6#2` |
| Last Monday of each month at 09:00 | `0 0 9 ? * 2L` |
| January 1 at midnight | `0 0 0 1 1 ?` |
| December 31 at 23:59 | `0 59 23 31 12 ?` |

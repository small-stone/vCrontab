# Cron syntax

**English** · [简体中文](../syntax.md)

vCrontab supports common Quartz-style cron expressions. Separate the six required fields and the optional year with whitespace.

```text
Second  Minute  Hour  Day of month  Month  Day of week  [Year]
0       30      9     ?             *      2-6
```

This schedule runs at 09:30:00 every Monday through Friday. The day of week sets the schedule, so the day of month is `?`.

## Fields and ranges

| Field | Values | Maximum step | Special values |
| --- | --- | --- | --- |
| Second | 0–59 | 59 | — |
| Minute | 0–59 | 59 | — |
| Hour | 0–23 | 23 | — |
| Day of month | 1–31 | 31 | `?`, `L`, `LW`, `nW` |
| Month | 1–12 | 12 | `JAN` through `DEC` |
| Day of week | 1–7 | 7 | `SUN` through `SAT`, `?`, `L`, `dL`, `d#n` |
| Year | 1970–2199 | 230 | Optional |

Three-letter month and weekday names are case-insensitive. The week starts with Sunday (`1`), followed by Monday (`2`), and ends with Saturday (`7`). The ranges `MON-FRI` and `2-6` are equivalent.

## Wildcards, lists, ranges, and steps

| Syntax | Meaning | Example |
| --- | --- | --- |
| `*` | Every value | `*` in the hour field matches every hour. |
| `,` | A list of values | `8,12,18` matches hours 8, 12, and 18. |
| `-` | An ascending range, including both endpoints | `9-17` matches every hour from 9 through 17. |
| `*/n` | Start at the field minimum and step by n | `*/15` matches minutes 0, 15, 30, and 45. |
| `a/n` | Start at a and step by n | `5/20` matches minutes 5, 25, and 45. |
| `a-b/n` | Step by n within a range | `9-17/2` matches hours 9, 11, 13, 15, and 17. |

Steps must be positive integers. The count restarts whenever the field rolls over. For example, `*/40` in the minute field matches 09:00, 09:40, 10:00, and 10:40. The gaps alternate between 40 and 20 minutes.

## Choosing between day of month and day of week

Use `?` to leave a field unspecified. Only the day of month and day of week accept it. Set one of these fields to `?` and put your rule in the other.

| Schedule | Day of month | Day of week | Expression |
| --- | --- | --- | --- |
| Every day at 08:00 | `*` | `?` | `0 0 8 * * ?` |
| The 1st and 15th of each month at 08:00 | `1,15` | `?` | `0 0 8 1,15 * ?` |
| Mondays and Thursdays at 08:00 | `?` | `2,5` | `0 0 8 ? * 2,5` |

To support older schedules, the parser accepts `*` in both fields. It keeps the day of month as `*` and changes the day of week to `?`. When one field has a specific rule and the other contains `*`, the parser changes that `*` to `?`. It rejects two question marks or two specific rules.

## Month boundaries, weekdays, and monthly occurrences

Each special rule below must occupy its entire field. You cannot combine it with other values in a comma-separated list.

| Schedule | Expression | Key field |
| --- | --- | --- |
| Last day of the month at 23:00 | `0 0 23 L * ?` | Day of month `L` |
| Last weekday of the month at 18:00 | `0 0 18 LW * ?` | Day of month `LW` |
| Weekday nearest the 15th at 09:00 | `0 0 9 15W * ?` | Day of month `15W` |
| Last Friday of the month at 18:00 | `0 0 18 ? * 6L` | Day of week `6L` |
| Second Monday of the month at 10:00 | `0 0 10 ? * 2#2` | Day of week `2#2` |

For `W` and `LW`, weekdays are Monday through Friday. These rules ignore public holidays and changes to the working week. The `nW` rule stays within the same month. If the 1st falls on a Saturday, `1W` selects Monday the 3rd. If the month has fewer than n days, the rule skips that month.

In the day-of-week field, `L` on its own means `7`, or every Saturday. In `d#n`, d is the weekday number and n is its occurrence within the month, from 1 to 5. For example, `2#5` skips months with fewer than five Mondays.

## Years and calendar dates

Omit the year for a six-field expression. To restrict the years, add a seventh field. For example, `0 0 9 1 1 ? 2030/2` runs at 09:00 on January 1 every two years starting in 2030.

The preview checks actual calendar dates. The expression `0 0 9 29 2 ?` runs on February 29 in leap years only. All fields in `0 0 9 31 2 ?` are within range, but February never has 31 days, so the preview is empty.

## Converting five-field expressions

Convert five-field Unix cron expressions before entering them. For example, `30 9 * * 1-5` schedules a run at 09:30 Monday through Friday. In vCrontab, use `0 30 9 ? * MON-FRI`. Add a seconds field, verify the weekday numbering, and decide which day field to leave unspecified. If your original scheduler accepts both day fields at once, check how it combines those conditions before converting the schedule.

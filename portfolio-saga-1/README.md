# Saga 1 · Sprint Testing

**Edition 5 · Melina Araceli de Castro · Bunkai QA**

This portfolio covers manual sprint testing in staging. The evidence combines browser checks, API verification and read-only database comparisons. The Jira and Xray links require access to project BK.

## Begin here

- [Parallel E2E suite](automation/BK-2717-e2e/README.md) with Page Object, fixtures and evidence for BK-2949 and BK-2966.

- [Class 4 dashboard](evidence/qa-dashboard.html) with retests, sign-off and automation candidates.
- [Review checklist](#review-checklist) for direct links to Jira and Xray.

## Stories and outcomes

| Story | What I verified | Evidence |
| --- | --- | --- |
| [BK-513 — Workspace Test Runs index](https://upexgalaxy74.atlassian.net/browse/BK-513) | Reviewed workspace-wide visibility, navigation and Project filters. Followed up on the sidebar Run count that stayed stale after a new Run. In the retest, the count updated without a reload and the newly started Run appeared once. | [Acceptance execution BK-2361](https://upexgalaxy74.atlassian.net/browse/BK-2361) · [Defect and sign-off BK-2446](https://upexgalaxy74.atlassian.net/browse/BK-2446) · [Retest BK-2489](https://upexgalaxy74.atlassian.net/browse/BK-2489) |
| [BK-222 — Automated Run submission API](https://upexgalaxy74.atlassian.net/browse/BK-222) | Executed API scenarios for submitted results, step outcomes, validation and replay. Compared the observed token behavior against the agreed product expectation. Recorded unsupported or unavailable staging fixtures as execution deferrals. | [Acceptance execution BK-2472](https://upexgalaxy74.atlassian.net/browse/BK-2472) · [Working-as-designed review BK-2777](https://upexgalaxy74.atlassian.net/browse/BK-2777) |
| [BK-2717 — Filtered Test Runs CSV](https://upexgalaxy74.atlassian.net/browse/BK-2717) | Refined the acceptance criteria and test plan. Verified exported rows, order, filters, permissions and CSV handling across UI, API and DB. Reported the failure to export 5,000 valid multibyte rows, retested the deployed fix and recorded QA sign-off with the execution deferrals. | [Acceptance plan BK-2968](https://upexgalaxy74.atlassian.net/browse/BK-2968) · [Original execution BK-2969](https://upexgalaxy74.atlassian.net/browse/BK-2969) · [Defect BK-3032](https://upexgalaxy74.atlassian.net/browse/BK-3032) · [Retest BK-3107](https://upexgalaxy74.atlassian.net/browse/BK-3107) · [QA sign-off](https://upexgalaxy74.atlassian.net/browse/BK-2717?focusedCommentId=14423) |

## What the CSV retest proved

- Before the fix, a valid 5,000-row multibyte export returned HTTP 413 without a CSV.
- After the fix, the browser and API delivered the complete 5,000-row CSV. The unique IDs and their order matched the database.
- The 5,001-row control still returned HTTP 422 without a file. Xray records the original failure and the passing retest in separate executions.

## Regression decisions

| Test | Scenario | ROI | Verdict |
| --- | --- | ---: | --- |
| [BK-2949](https://upexgalaxy74.atlassian.net/browse/BK-2949) | Download every matching Run exactly once | 4.00 | Candidate |
| [BK-2957](https://upexgalaxy74.atlassian.net/browse/BK-2957) | Reject unauthorized exports | 5.00 | Candidate |
| [BK-2965](https://upexgalaxy74.atlassian.net/browse/BK-2965) | Reject invalid export pagination and allow a healthy retry | 4.00 | Candidate |
| [BK-2966](https://upexgalaxy74.atlassian.net/browse/BK-2966) | Export 5,000 valid multibyte Runs | 1.60 | Candidate |

Eight executed cases received a Deferred ROI verdict. Six execution deferrals are tracked separately in the [QA sign-off](https://upexgalaxy74.atlassian.net/browse/BK-2717?focusedCommentId=14423). The four candidates are documented in Xray and await addition to the [regression plan](https://upexgalaxy74.atlassian.net/browse/BK-831) by a user with edit permission. The Candidate verdict means selected for future automation.

## Review checklist

1. Review the acceptance artifacts and original outcomes for [BK-513](https://upexgalaxy74.atlassian.net/browse/BK-2361), [BK-222](https://upexgalaxy74.atlassian.net/browse/BK-2472) and [BK-2717](https://upexgalaxy74.atlassian.net/browse/BK-2969).
2. Compare the original CSV failure with [the passing retest](https://upexgalaxy74.atlassian.net/browse/BK-3107) and read the [approval and follow-ups](https://upexgalaxy74.atlassian.net/browse/BK-2717?focusedCommentId=14423).
3. Inspect the four formal Xray cases and the signed ROI decision. The [Class 4 dashboard](evidence/qa-dashboard.html) groups these links for review.

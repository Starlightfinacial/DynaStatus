# Contributing to DynaStatus

Bug reports and pull requests are welcome. For a bigger change, open an issue first so we can agree on it before you build it.

## Set up

You need Node.js 24 and Yarn 1. You don't need a Cloudflare account.

    yarn install
    yarn dev

This uses a local database, and `/admin` skips the sign-in. To run the checks too, see [Run it on your computer](README.md#run-it-on-your-computer).

## Where things are

| Path | What's there |
| --- | --- |
| `src/app`, `src/components` | The status page and `/admin` |
| `src/checker` | Checks, incidents and alert emails |
| `migrations` | The database |
| `worker.ts` | Where the Worker starts: serves the page and runs the checks |

## Before you open a pull request

Run what the pull request will be checked with:

    yarn lint
    yarn typecheck
    yarn build

- **Database changes:** add a new file to `migrations`. Never edit one that's already there, because it won't run again for people who have deployed.
- **New settings:** put them in `/admin/settings` (`src/checker/settings.ts`), so people don't have to edit code. Use `vars` in `wrangler.jsonc` only for what has to be there before anyone can sign in.
- **Your own details:** leave your domains, database ID and Access settings out of `wrangler.jsonc`.

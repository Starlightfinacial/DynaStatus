# DynaStatus

An open source status page that checks your services once a minute, with uptime, response times, incidents and alert emails. One Cloudflare Worker serves the page and runs the checks, and a D1 database keeps the history.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Starlightfinacial/DynaStatus)

The button copies this repo to your GitHub or GitLab account, creates the database and deploys the page. After that, every push to your copy deploys again.

## After you deploy

The page is live straight away, with no services on it. You add those in `/admin/settings`, which stays locked until you set up sign-in.

### 1. Give the page your own address

In the Cloudflare dashboard, open the Worker, then **Settings** > **Domains & Routes**, and add a custom domain such as `status.example.com`. The domain has to be on Cloudflare. Sign-in needs this step, because it protects only `/admin` and leaves the rest public.

### 2. Set up sign-in

1. In Cloudflare Zero Trust, add a self-hosted Access application for your address with the path `admin`.
2. Give it an Allow policy that lists the email addresses to let in.
3. In `wrangler.jsonc`, set `ACCESS_TEAM_DOMAIN` to your team domain, such as `example.cloudflareaccess.com`, and `ACCESS_AUD` to the application's Application Audience (AUD) Tag. Then push.

### 3. Add your services

Open `/admin/settings` and choose **Add service**. **Test** tries the address without saving anything.

## Managing the page

`/admin` is for day to day: set a service's status by hand, and post or edit incident messages.

`/admin/settings` is for everything else:

| Section | What you can change |
| --- | --- |
| Services | Name, description, address and order, and how each one is checked |
| Alert emails | Who gets them, and the time zone theirs use |
| Status page | Its name, time zone, **Open app** link and address |

Each service has its own checks:

| Option | What it does |
| --- | --- |
| Slow after | Slower than this shows as Degraded. 1000 ms unless you change it |
| Expected HTTP status | Optional. The only status that counts as working, such as `401` for an address that needs a sign-in. Without it, any success does |
| Text to look for | Optional. An outage if the response doesn't include it, in upper or lower case. Good for a health check that answers even when its database is down |
| Send alert emails | Turn off for services nobody needs waking up for |

## Settings in the code

These are in `vars` in `wrangler.jsonc`. Change them there and push, because a deploy replaces any you set in the dashboard.

| Setting | What it's for |
| --- | --- |
| `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` | Sign-in for `/admin` |
| `ALERT_FROM` | The address alert emails come from |
| `SITE_NAME`, `APP_URL`, `TIME_ZONE`, `STATUS_URL` | What the **Status page** section starts with. Not used once you save that section |

## Alert emails

Optional. An email goes out each time the checks open, update or close an incident.

1. Set up Cloudflare Email Sending for a domain of yours, such as `alerts.example.com`.
2. In `wrangler.jsonc`, set `ALERT_FROM` to an address on it, uncomment `send_email` with the same address (add a comma before it), and push.
3. In `/admin/settings`, add who to email.

## How it works

| Status | Meaning |
| --- | --- |
| Operational | Answered normally |
| Degraded | Slower than the service's limit |
| Outage | No answer in 10 seconds, the wrong HTTP status, or the text it looks for is missing |

A failing check is tried again after 3 seconds, so one blip doesn't open an incident. An incident closes after 10 minutes without an error. You can check up to 20 services, which keeps within Cloudflare's free limits on requests.

The wording of incident messages is in `src/checker/messages.ts`.

## Run it on your computer

    yarn install
    yarn dev

This uses a local database, and `/admin` skips the sign-in. Checks don't run by themselves here. To run them, use `yarn preview`, then:

    curl "http://localhost:8787/__scheduled?cron=*+*+*+*+*"

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE)

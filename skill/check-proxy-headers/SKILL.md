---
name: check-proxy-headers
description: Check which header carries a visitor's real internet address behind a host's proxy (Railway, Render, Fly…), and whether visitors can fake it. Use before code trusts X-Forwarded-For, X-Real-IP or Forwarded for locks, rate limits, warnings or logs, or when recorded addresses look like the host's own machines.
---

# Check proxy headers

A host's front door (its **proxy**) sits between visitors and the app. It may add, keep or replace the headers that name the visitor's address. The only reliable answer comes from a live **echo** behind that same front door: a service that replies with exactly the headers it received. Docs and public echo sites (httpbin and the like) can't stand in for it, because they sit behind a different front door.

The echo is https://github.com/essexgit/header-echo: a `Dockerfile` plus `server.ts`. It replies with JSON giving `connectedFrom` and `headers`.

## 1. Deploy the echo

Deploy the echo on the **same host and region** as the app. Give it **its own project**, so it can't touch the app and can be deleted in one go. The user does this on the host's dashboard. Give them numbered click-by-click steps, and ask for a screenshot wherever the layout is unknown.

For Railway:
1. Click **New Project**, then **Deploy from GitHub repo**, and choose `essexgit/header-echo`. Railway builds from the `Dockerfile`.
2. Open the service, then **Settings → Networking → Generate Domain**, and enter port **8080**.
3. Send back the `https://….up.railway.app` address.

Done when a plain `curl -s <echo-url>` returns the JSON.

## 2. Send the four requests

Use documentation-only addresses as the fakes, so no real machine is named:

```bash
E=<echo-url>
curl -s "$E/plain"
curl -s -H "X-Forwarded-For: 198.51.100.8" "$E/fake-xff"
curl -s -H "X-Real-IP: 203.0.113.7" "$E/fake-xrealip"
curl -s -H "Forwarded: for=192.0.2.9" "$E/fake-forwarded"
```

The visitor's real address is the one in `/plain` that isn't a host machine. Confirm its first part with the user.

Done when all four replies are saved.

## 3. Read the replies

Check each header named in the requests above, plus any host-specific one that `/plain` shows (for example `CF-Connecting-IP`):

- **Trustworthy:** in `/plain` it holds the real address, and in its own fake request it still holds only the real address. The host overwrites it.
- **Fakeable:** the fake value comes through, alone or as the value the app would pick.
- **Appended list** (`X-Forwarded-For`): the host adds entries on the right. Entries to the left of the host's own entries belong to the visitor, who can write anything there. The usable entry is a fixed count from the right. Count how many host machines (often the host's own ranges, such as Railway's 152.233.x.x) follow the real address.

Name one rule for the app, such as "read `X-Real-IP`; ignore `X-Forwarded-For`". Add the evidence: each request's value for each header.

Done when every header above is labelled trustworthy, fakeable or appended, and one rule is named.

## 4. Clean up

Delete the echo's whole project on the host. On Railway, the delete waits like any other change until the user presses **Deploy**. Then check that `curl -s <echo-url>` no longer returns the JSON.

## Reporting

Shorten the user's real address to its first part (`194.x.x.x`) in anything written down: issues, PRs, commits, handovers. Host and documentation addresses may be written in full.

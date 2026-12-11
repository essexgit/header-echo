# header-echo

A tiny throwaway web service that answers every request with the headers it received, as JSON.

Use it to find out what a hosting service's front door (its proxy) does to the headers that carry a visitor's address, such as `X-Forwarded-For` and `X-Real-IP`:

- which header holds the visitor's real address
- whether a visitor can fake it by sending the header themselves

Your app needs that answer before it can trust an address for sign-in locks, warnings or logs.

It keeps nothing and logs nothing. Each caller sees only their own request.

## Run it

- **On a host:** deploy this repo as its own service, in its own project, then give it a public address. Hosts that build from a `Dockerfile` (Railway, Render, Fly) use the one here. It listens on `$PORT`, or 8080 when that isn't set. **Delete the service once the check is done.**
- **On your own PC:** run `bun server.ts`, then open http://localhost:8080.

## The check

The Claude skill in `skill/check-proxy-headers/` gives the whole check:

- the requests to send
- how to read the answers
- the clean-up

To install it, copy that folder into `~/.claude/skills/`.

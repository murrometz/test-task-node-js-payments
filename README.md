Wallet
======

## Getting started

```sh
make up     # docker compose up (database + app replicas behind nginx)
make down   # stop and remove containers and volumes
```

Or:

```sh
docker compose up --build
```

- Use `make up background=yes` to run in the background. Add `log=yes` to follow all logs.
- Both replicas reload changes in `src/`. Run `make logs` to follow them.
- See `prisma/schema.prisma` for the models and `prisma/migrations/` for the data.
- For local editor types, optionally run `npm ci` with Node.js 24.
- Run `make down` to stop the services. The database is preserved.

# Result

```shell
for n in Alice Bob Charlie; do   curl -s -X POST http://127.0.0.1:3000/graphql -H 'Content-Type: application/json'     -d "{\"query\":\"{ user(name: \\\"$n\\\") { name accounts { id currency balance available } } }\"}";   echo; done

{"data":{"user":{"name":"Alice","accounts":[{"id":"101","currency":"USD","balance":"5723.68","available":"5423.68"},{"id":"102","currency":"USD","balance":"501.23","available":"301.23"},{"id":"103","currency":"EUR","balance":"972.62","available":"972.62"},{"id":"104","currency":"GBP","balance":"0.00","available":"0.00"}]}}}

{"data":{"user":{"name":"Bob","accounts":[{"id":"201","currency":"USD","balance":"620.57","available":"560.57"},{"id":"202","currency":"EUR","balance":"309.40","available":"309.40"},{"id":"203","currency":"EUR","balance":"150.00","available":"116.67"}]}}}

{"data":{"user":{"name":"Charlie","accounts":[{"id":"301","currency":"USD","balance":"1047.23","available":"1047.23"},{"id":"302","currency":"GBP","balance":"0.00","available":"0.00"}]}}}
```

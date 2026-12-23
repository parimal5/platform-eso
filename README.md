# SecureApp ESO

A project-first lab for learning External Secrets Operator (ESO) with a Node.js application on local kind Kubernetes. The project will integrate AWS Secrets Manager and HashiCorp Vault as alternative secret providers.

## Milestones

1. Application and container image (current)
2. Deploy the app to kind
3. Install ESO
4. Integrate AWS Secrets Manager
5. Integrate HashiCorp Vault
6. Test refresh/rotation and failure scenarios
7. Document the architecture and demo

## Application contract

The app expects two environment variables:

- `DB_USERNAME`
- `DB_PASSWORD`

Endpoints:

- `GET /health` — process health; does not depend on secrets.
- `GET /ready` — returns HTTP 200 only when both expected variables exist, otherwise HTTP 503.
- `GET /config` — reports whether each variable is configured; never returns secret values.

## Run locally

From the `app/` directory:

```bash
DB_USERNAME=demo-user DB_PASSWORD='local-demo-password' npm start
```

In another terminal:

```bash
curl -i http://localhost:3000/health
curl -i http://localhost:3000/ready
curl -s http://localhost:3000/config
```

To test the missing-secret behavior, stop the app and run `npm start` without the environment variables. `/health` should remain healthy, `/ready` should return HTTP 503, and `/config` should report both values as not configured.

## Build the image

From the repository root:

```bash
docker build -t secureapp:0.1.0 ./app
```

For kind, the next milestone will load it with `kind load docker-image secureapp:0.1.0 --name <your-kind-cluster>`.

## Security notes

- Do not commit real credentials, `.env` files, AWS keys, or Vault tokens.
- `/config` intentionally exposes booleans only, never credential contents.
- The local password above is a disposable test value, not a real credential.

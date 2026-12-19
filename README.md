# Khushi.dev — software engineering portfolio

A learning-oriented full-stack project with independently built applications. The public preview is a static React build using the bundled content. The complete development stack adds an Angular admin workspace, a Java 17 / Spring Boot 3.x API, PostgreSQL, Docker Compose and Kubernetes deployment manifests.

## Architecture

```
Browser ── Nginx gateway ── React public portfolio
                │
                ├── /admin/ ── Angular admin
                └── /api/ ──── Spring Boot (Java 17)
                                   │
                               PostgreSQL
```

## Run locally (recommended)

Install Docker Desktop with Compose. Use your personal machine rather than a company-managed device.

1. Copy `.env.example` to `.env`. Set two different strong passwords, including an admin password of at least 12 characters. Never commit `.env`.
2. From the project root run:

```sh
docker compose up --build
```

3. Open http://localhost:8080 for the public portfolio and http://localhost:8080/admin/ for the Angular admin. Use your configured ADMIN_USER and ADMIN_PASSWORD.
4. PostgreSQL stores updates in its named volume. The first start seeds the profile from `backend/src/main/resources/portfolio-seed.json`. Subsequent starts preserve edits.
5. Stop containers using `docker compose down`. Do not use `-v` unless you intend to erase the database.

The default Compose port is bound to localhost so that the development authentication is not exposed to your network.

## Frontend only

```sh
npm ci
npm run dev
```

The public website uses `public/portfolio.json` as a fallback when the API is unavailable. The live contact form is disabled in static preview mode. The development Vite proxy forwards /api to port 8080; run the API directly (rather than Compose) if using it separately. The React UI includes responsive navigation, dark mode, project filters and project detail dialogs.

## Run without containers (optional)

Install Java 17, Maven, Node.js 22, and PostgreSQL. Create a database named portfolio and a portfolio database user using your own credentials. Export DB_URL, DB_USER, DB_PASSWORD, ADMIN_USER and ADMIN_PASSWORD in your shell. From `backend` run `mvn spring-boot:run`; from the root run `npm ci && npm run dev`. For the Angular admin, run `cd admin && npm ci --legacy-peer-deps && npm start`, then open its development server at http://localhost:4200/admin/.

## API overview

| Method | Path | Access |
| --- | --- | --- |
| GET | /api/portfolio | Public |
| POST | /api/contact | Public, validated JSON |
| GET | /api/admin/portfolio | Admin |
| PUT | /api/admin/portfolio | Admin |
| GET | /api/admin/messages | Admin |
| DELETE | /api/admin/messages/{id} | Admin |
| GET | /actuator/health | Health probe |

The admin uses stateless HTTP Basic access for a local learning environment and does not store credentials in browser storage. Content is validated and saved as JSONB. Contact submissions are database records; no emails are sent. In the admin UI edit a single content section in JSON, save, and reload the public portfolio.

## Kubernetes learning deployment

For a local cluster (Docker Desktop Kubernetes or Minikube), build images in the cluster-visible Docker environment:

```sh
docker build -t portfolio-web:local .
docker build -t portfolio-admin:local ./admin
docker build -t portfolio-api:local ./backend
```

Create a Kubernetes secret from a private env file containing DB_PASSWORD and ADMIN_PASSWORD (never commit it):

```sh
kubectl create secret generic portfolio-secrets --from-env-file=.env
kubectl apply -f k8s/portfolio.yaml
kubectl rollout status deployment/postgres
kubectl rollout status deployment/backend
kubectl rollout status deployment/admin
kubectl rollout status deployment/portfolio
kubectl port-forward service/portfolio 8080:80
```

Use a cluster with a default StorageClass for the PostgreSQL PVC. Minikube/Kind may require loading the locally built images. Once running, inspect pods, services, deployments, and logs. These manifests are for local learning, not production HA. To expose publicly, first configure TLS, replace Basic Auth with a production-ready identity flow, add contact rate limiting and abuse protection, configure backups, secure secrets and restrict network access.

## Content review before publication

- Fill in verified professional email, GitHub, LinkedIn, and résumé URL under Profile. Empty links are deliberately not shown.
- Verify dates, skills proficiency labels and project descriptions. Add authentic screenshots, repositories, demos and case studies when available. The project visuals in the starter are illustrations, not screenshots.
- Add actual certificates and technical articles; the starter's journal entries are labeled planned.
- Do not publish proprietary TCS source code or client details.

## Suggested development order

1. React: props, state, filtering, responsiveness, API integration.
2. Spring Boot: controllers, validation, dependency injection, JDBC, security.
3. PostgreSQL: migration, JSONB and contacts schema, persistence and query practice.
4. Angular: standalone components, form bindings, protected API requests.
5. Docker: multi-stage builds and Compose networking.
6. Kubernetes: deployments, services, probes, secrets and persistent volume claims.

## Verification limits

A successful React production build verifies the public frontend bundle. Run the complete Compose integration and Kubernetes rollout on your own Docker-enabled machine before exposing them. The static hosted preview does not run Java or PostgreSQL.

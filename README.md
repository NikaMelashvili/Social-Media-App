# Social media microservices

| Service           | Stack                     | Port | Purpose                    |
| ----------------- | ------------------------- | ---- | -------------------------- |
| `social-front`    | React + Vite, nginx       | 5173 | Web client                 |
| `auth-service`    | Node/Express + MongoDB    | 3000 | Register / login (JWT)     |
| `media-service`   | Flask + PostgreSQL        | 5001 | Posts (+ joins comments)   |
| `comment-service` | Spring Boot + MySQL       | 8080 | Comments                   |

## Running

Create an `env/` folder next to `docker-compose.yml` with these files
(example values; `JWT_SECRET` and `JWT_SECRET_KEY` **must match**):

```ini
# env/mongo.env
DATABASE_URI=mongodb://mongo:27017/auth
JWT_SECRET=change-me

# env/social-postgress.env
POSTGRES_USER=social
POSTGRES_PASSWORD=social
POSTGRES_DB=social
DATABASE_URI=postgresql://social:social@postgres:5432/social
JWT_SECRET_KEY=change-me

# env/mysql.env
MYSQL_ROOT_PASSWORD=123
MYSQL_DATABASE=social_media

# env/comment-service.env
SPRING_DATASOURCE_PASSWORD=123
```

Then:

```sh
docker compose up -d --build
```

Open http://localhost:5173.

## Frontend configuration

The client reads service URLs at build time and defaults to the ports above.
Override them with `VITE_AUTH_URL`, `VITE_MEDIA_URL` and `VITE_COMMENT_URL`.

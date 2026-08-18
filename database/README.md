# Database

`app.sqlite` is created automatically the first time the backend starts.

TypeORM builds the schema from the entity definitions in
`backend/src/entities`, then `SeedService` populates any table that is still
empty. Seeding is idempotent, so restarting the API never overwrites content
edited through the admin area.

To start over, stop the API, delete `app.sqlite`, and start it again.

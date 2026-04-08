# Run local Supabase for TripJack testing

This gives you a local Supabase stack with:

- Postgres
- Supabase Studio UI
- Edge Functions
- a browser playground for TripJack requests

It still requires Docker.

## Start it

1. Create the Edge Function env file:

```bash
cp supabase/functions/.env.example supabase/functions/.env
```

2. Add your TripJack API key to `supabase/functions/.env`

3. Start the local stack and serve the function:

```bash
npm run supabase:local
```

## Local URLs

- Studio UI: `http://127.0.0.1:54323`
- API base: `http://127.0.0.1:54321`
- Edge Function: `http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy`
- Playground UI: `http://127.0.0.1:54321/functions/v1/tripjack-playground`

## How to test from the UI

Open:

```bash
http://127.0.0.1:54321/functions/v1/tripjack-playground
```

That UI sends requests to:

```bash
http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy
```

From the form you can:

- enter any TripJack endpoint
- choose `POST` or `GET`
- paste any JSON payload
- inspect the response body and HTTP status

Supabase Studio is still available, but the dedicated request UI is the playground edge function above.

Example request:

```bash
curl --request POST 'http://127.0.0.1:54321/functions/v1/tripjack-hotel-proxy' \
  --header 'Content-Type: application/json' \
  --data '{
    "endpoint": "/hotel-searchquery-list",
    "payload": {
      "searchQuery": {
        "checkinDate": "2025-05-10",
        "checkoutDate": "2025-05-12",
        "roomInfo": [
          {
            "numberOfAdults": 2,
            "numberOfChild": 0
          }
        ],
        "searchCriteria": {
          "city": "110203",
          "nationality": "106",
          "currency": "INR"
        }
      },
      "sync": false
    }
  }'
```

## Change endpoint each time

Do not edit the function file. Just change:

```json
{
  "endpoint": "/hotel-details",
  "payload": {
    "id": "hsid9178304060-M184"
  }
}
```

Examples:

- `/hotel-searchquery-list`
- `/hotel-details`
- any other TripJack hotel endpoint under `https://apitest.tripjack.com/hms/v1`

## Important

Running Supabase locally does not give you a special whitelistable IP for TripJack.

TripJack will still see your public outbound IP, not:

- `127.0.0.1`
- `localhost`
- your local Docker container IP

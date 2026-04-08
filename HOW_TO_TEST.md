# How to test without Docker

## Start the local proxy

```bash
cp .env.example .env
```

Edit `.env` and set:

```bash
TRIPJACK_API_KEY=your_real_key_here
```

Then run:

```bash
npm run local
```

## Call any TripJack hotel endpoint

Use the same local URL every time:

```bash
http://127.0.0.1:8787/tripjack-hotel-proxy
```

Change only the `endpoint` field in the JSON body.

Example 1:

```bash
curl --request POST 'http://127.0.0.1:8787/tripjack-hotel-proxy' \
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

Example 2:

```bash
curl --request POST 'http://127.0.0.1:8787/tripjack-hotel-proxy' \
  --header 'Content-Type: application/json' \
  --data '{
    "endpoint": "/hotel-details",
    "payload": {
      "id": "hsid9178304060-M184"
    }
  }'
```

## If you still want Supabase later

The edge function file is here:

`supabase/functions/tripjack-hotel-proxy/index.ts`

That version uses the same request shape:

```json
{
  "endpoint": "/hotel-searchquery-list",
  "method": "POST",
  "payload": {}
}
```

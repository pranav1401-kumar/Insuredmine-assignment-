# Insurance Policy Service

## Setup
Requires Node.js 18+ and MongoDB.

    npm install
    cp .env.example .env
    npm start

## APIs

    curl -F "file=@data.csv" http://localhost:3000/api/upload
    curl "http://localhost:3000/api/policies/search?username=Lura%20Lucca"
    curl "http://localhost:3000/api/policies/aggregate?page=1&limit=10"
    curl -X POST http://localhost:3000/api/messages -H "Content-Type: application/json" -d '{"message":"Hello","day":"2027-01-15","time":"10:30"}'

## Notes and assumptions
- `username` is the `firstname` column, matched in full and case-insensitively.
- A user is identified by first name and email. Re-uploading a file updates records instead of duplicating them.
- Premium amount is stored in addition to the listed policy fields, for totals.
- `day` is YYYY-MM-DD and `time` is 24-hour HH:mm, in the `TZ_OFFSET` zone (IST by default).
- Pending messages are stored in MongoDB, so they survive restarts.
- The server restarts after CPU stays at or above 70% for 3 checks in a row, to ignore short spikes. Set `CPU_BREACH_COUNT=1` to restart on the first reading.
- CPU is measured for the server process, where 100% equals one core. This includes worker threads, so a very large import can trigger a restart.

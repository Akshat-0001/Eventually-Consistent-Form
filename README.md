Eventually Consistent Form

This is a simple React app that simulates how a system behaves when API responses are not always reliable.

State flow:
- idle → pending → success
- idle → pending → retrying → success
- idle → pending → retrying → failed

When the user submits the form, it immediately goes into a "pending" state and calls a mock API.

If the API fails with a temporary error (503), it retries automatically up to 3 times. While retrying, the UI shows something like "Retrying (1/3)".

If it still fails after 3 attempts, it shows a failed state. If any attempt succeeds, it moves to success.

Retry logic:
- Only retries on temporary (503) errors
- Max 3 retries
- Retry count is shown in the UI
- Resets after success or final failure

Preventing duplicates:
- Submit button is disabled while request is in progress
- Inputs are also disabled
- Multiple submissions are blocked while pending/retrying

Mock API:
- Randomly returns success, failure, or delayed success (5–10s)
- Used to simulate real-world unreliable APIs
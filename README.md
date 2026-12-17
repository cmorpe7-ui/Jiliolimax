# RoyalPlus PH demo

The lobby and 19 games use virtual credits. There are no payments, cash redemptions, live dealers or provider connections. Outcomes are calculated in the browser. Do not use this application to manage money.

## Local accounts

From the repository root run **python server.py** with Python 3.9 or later, then open [the local lobby](http://127.0.0.1:8787/). The server listens only on loopback and uses the Python standard library. To use a different port, pass --port followed by the port number. Use the same hostname and port when returning.

Choose **Log in** or **Sign up** above the lobby categories. Registration sends a one-use, five-minute code to an on-page demo inbox. It does not verify identity, phone ownership or age. Store your private recovery code after registration. Resetting your password replaces that code and ends previous sessions.

On first start, the server creates the **admin** account and writes its random initial password and recovery code to **~/.royalplus-demo/admin.txt**. Use the account avatar to sign in with those credentials, then select Administrator. The operator can review accounts, recent ledger entries and tickets and respond to players. Keep the file private. After saving the recovery code in a password manager, use Recover to set a new password and save the new recovery code. The file contains only the original credentials.

The database lives in **~/.royalplus-demo/players.sqlite3**. Keep this folder outside the repository. To reset a test environment, stop the server and move the entire folder to a private backup before restarting. Resetting creates a new admin and empty database.

## Guest mode and hosting

Vercel runs api/account.py with a separate Neon Postgres database in production. Configure DATABASE_URL for production only. To seed the reserved admin account, set DEMO_ADMIN_HASHES to the comma-separated outputs of lib.accounts.password(password) and lib.accounts.digest(recovery). Store the originals outside this repository. The seed only applies when creating the account. Local SQLite players remain separate. Guest progress stays in the browser. The web manifest supports installation on compatible browsers. The service worker caches public artwork and effects only. Styles, fonts and icons require network access.

- Play updates the current demo wallet. Practice uses a separate 10,000-credit balance. Reloading a practice game restarts it.
- The wallet history lists up to 100 changes. A returned wager and a win are both positive changes. A game closed mid-round can leave a debit without a later return.
- Favorites and recent launches belong to the current guest or account. The inbox shows replies on refresh. Daily credit addition limits reset at midnight UTC. Breaks apply to the current profile in the lobby.
- Account sessions expire after 12 hours. Only use throwaway test details. A local user with access to the computer can modify the database. Guest storage and browser outcomes are editable. The server checks balances, transaction IDs and versions but does not independently settle rounds. Multiple active tabs can lead to a balance conflict and a forced game close.
- The published art is separate from account data. Wild Bounty uses the supplied layout reference with the existing symbols and built-in sound effects. Super Ace retains its existing artwork. The other games use local WebP covers and the shared slots use a symbol atlas.

## Verification

Run these commands in the repository root.

    python -m unittest discover -s tests
    node tests/payouts.cjs
    python -m tests.run_browser

The last command uses a disposable database and a temporary headless Chrome profile on Windows. It needs Chrome installed under Program Files and Node.js. It tests both screen widths, all launch routes, the Wild Bounty bonus, registration, credits, an actual spin, profile persistence and a play break.

The payout tests check fixed board examples including wilds, interrupted streaks and 3,600 ways. They do not certify RTP, fairness or regulatory compliance. No production security, legal or independent mathematical audit has been performed.

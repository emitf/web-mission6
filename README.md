# Clear Count

M6 · Final Boss: Next.js · Web Development I

Live at https://web-mission6.vercel.app/

Clear Count is a money app where I don't have to write down every expense. Once in a while I
copy what each account has (bank, savings or cash, in € or $) and note who owes me money. The
app gives me my real total, how it changed each month, and who owes who.

It joins my M4 app and my M5 landing page into one Next.js 16 app with its own API, using the
App Router, TypeScript and Tailwind v4.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Limitations to know

- There is no database. The data is in the server's memory, so it goes back to the example data
  on restart. Vercel can run several copies of the server, each with its own memory, so a change
  doesn't always show on every visit. I saw this happen on the live site.
- There is no login, so anyone with the link can edit.
- If the exchange rate service is down, the app hides totals that mix € and $ and says so,
  instead of guessing.

## Testing

There are 61 tests, made with Vitest and React Testing Library.

```bash
npm run test:run
```

## AI declaration

Claude Code built this under my supervision. I chose the idea, asked to work in small stages and
approved each plan before any code was written. After every stage I tested it and committed it
myself.

Along the way I asked it to stay close to M4 and the Unit 6 slides, use only € and $, let only
bank accounts go negative, put the history on its own page by month, and check the deployed site.

Where the agent got it wrong, and who caught it:

1. It reused my old missions as they were, in JavaScript and with Cache Components on, when M6
   and the slides use TypeScript, a src folder and no Cache Components. I noticed it by comparing
   the project with the slides, and the next commit converts it.
2. On mobile the menu bar was at the top instead of the bottom, because a blur on the sidebar
   broke its fixed position. The agent caught it later, testing at phone size.
3. It changed my M4 history design without telling me and invented an IOU that wasn't in my data.
   I noticed it and made sure to be more specific with demands.
4. On Vercel a saved change didn't always show, because each copy of the server has its own
   memory. The agent noticed it.

## Autopsy

- I kept the data in memory instead of using a database, and the pages read it from my own API.
- The currency and month filters are links instead of M4's useState. They don't need any client
  code, the page arrives ready from the server, and I can share the link.
- Savings can't be negative either. M4 only blocked cash, but after seeing a savings account below
  zero I decided that only banks can be overdrawn. 

# Kitaab Express

Read pages, move a train from New Delhi to Kanyakumari, and remember what you read.

**[Play it here](https://shineyrbl-byte.github.io/kitaab-express/)**

![Screenshot of Kitaab Express](screenshot.png)

## How it works

- Every page is 2 km of track. The whole trip is 1,455 pages.
- Write one line you want to remember. It comes back as a "ticket check" after 1, 3, 7, 21 and 60 days, or the next day if you forgot it.
- Distances between stations are rounded.

## Run it

`npm run dev` opens it at http://localhost:4190 (needs Python 3). `npm test` checks the rules (Node 20 or newer). Plain HTML, CSS and JavaScript: no server, no accounts, no keys. What you enter is saved only in your browser.

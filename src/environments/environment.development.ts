export const environment = {
  production: false,
  stockFeed: {
    /** Mock stream in the browser; set `useMock: false` here and run `npm run stock-server` for live Yahoo data. */
    useMock: true,
    wsUrl: 'ws://localhost:8080',
  },
};

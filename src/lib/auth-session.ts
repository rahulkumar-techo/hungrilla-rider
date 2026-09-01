let accessToken: string | null = null;

export const authSession = {
  getToken: () => accessToken,
  getAccessToken: () => accessToken,

  setToken(token: string | null) {
    accessToken = token;
  },
  setAccessToken(token: string | null) {
    accessToken = token;
  },

  clear() {
    accessToken = null;
  },
  clearTokens() {
    accessToken = null;
  },
};

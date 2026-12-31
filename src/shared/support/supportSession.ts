let session: { token: string; generation: number } | null = null;
let generation = 0;

export function setSupportToken(value: string | null) {
  session = value ? { token: value, generation: ++generation } : null;
}

export function getSupportSession() {
  return session;
}

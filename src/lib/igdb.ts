let cachedToken: string | null = null;
let tokenExpirationTime: number = 0;

/**
 * Récupère un jeton d'accès auprès de Twitch et le met en cache.
 */
async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpirationTime) {
    return cachedToken;
  }

  const res = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${process.env.IGDB_CLIENT_ID}&client_secret=${process.env.IGDB_CLIENT_SECRET}&grant_type=client_credentials`,
    { method: "POST" }
  );

  if (!res.ok) {
    throw new Error("Impossible d'obtenir le token IGDB");
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpirationTime = Date.now() + data.expires_in * 1000 - 60000; 

  return cachedToken;
}

/**
 * Effectue une requête générique vers l'API IGDB.
 */
export async function fetchIGDB(endpoint: string, query: string) {
  const token = await getAccessToken();

  if (!process.env.IGDB_CLIENT_ID) {
    throw new Error("IGDB_CLIENT_ID est manquant dans les variables d'environnement.");
  }

  const res = await fetch(`https://api.igdb.com/v4/${endpoint}`, {
    method: "POST",
    headers: {
      "Client-ID": process.env.IGDB_CLIENT_ID,
      "Authorization": `Bearer ${token}`,
      "Accept": "application/json",
      "Content-Type": "text/plain",
    },
    body: query,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`IGDB API Error (${res.status}): ${errorBody}`);
  }

  return res.json();
}
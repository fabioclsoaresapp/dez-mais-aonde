// Camada isolada de provedor de ranking (JustWatch hoje; arquitetada para trocar para FlixPatrol no futuro sem reescrever o app)

const JUSTWATCH_DIRECT_URL = 'https://apis.justwatch.com/graphql';
const SERVERLESS_PROXY_URL = '/api/ranking';

const GET_PACKAGES_QUERY = `
  query GetPackages($country: Country!, $platform: Platform! = WEB) {
    packages(country: $country, platform: $platform) {
      id
      packageId
      clearName
      technicalName
      shortName
    }
  }
`;

const GET_POPULAR_TITLES_QUERY = `
  query GetPopularTitles($popularTitlesFilter: TitleFilter, $country: Country!, $language: Language!, $first: Int!) {
    popularTitles(country: $country, filter: $popularTitlesFilter, first: $first, sortBy: POPULAR) {
      edges {
        node {
          id
          objectType
          content(country: $country, language: $language) {
            title
            originalReleaseYear
          }
          offers(country: $country, platform: WEB) {
            monetizationType
            package {
              shortName
              clearName
              technicalName
            }
          }
        }
      }
    }
  }
`;

const DEFAULT_PACKAGE_CODES = {
  netflix: 'nfx',
  prime: 'amp',
  apple: 'atp',
  paramount: 'pmp',
};

// Confirma os códigos oficiais dos pacotes no país BR via GetPackages (com fallback seguro)
export async function resolveBrazilPackageCodes() {
  try {
    let packages = [];
    try {
      const directRes = await fetch(JUSTWATCH_DIRECT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operationName: 'GetPackages',
          variables: { country: 'BR' },
          query: GET_PACKAGES_QUERY,
        }),
      });
      if (directRes.ok) {
        const json = await directRes.json();
        packages = json?.data?.packages || [];
      }
    } catch {
      const proxyRes = await fetch(SERVERLESS_PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'packages', country: 'BR' }),
      });
      if (proxyRes.ok) {
        const json = await proxyRes.json();
        packages = json?.packages || [];
      }
    }

    if (!Array.isArray(packages) || packages.length === 0) {
      return { ...DEFAULT_PACKAGE_CODES };
    }

    const resolved = { ...DEFAULT_PACKAGE_CODES };
    for (const pkg of packages) {
      const clear = String(pkg.clearName || '').toLowerCase();
      const tech = String(pkg.technicalName || '').toLowerCase();
      const short = String(pkg.shortName || '').trim();
      if (!short) continue;

      if (clear.includes('netflix') || tech === 'netflix') resolved.netflix = short;
      else if (clear.includes('prime video') || clear.includes('amazon prime') || tech.includes('amazonprime')) resolved.prime = short;
      else if (clear.includes('apple tv') || tech.includes('appletv')) resolved.apple = short;
      else if (clear.includes('paramount') || tech.includes('paramount')) resolved.paramount = short;
    }
    return resolved;
  } catch {
    return { ...DEFAULT_PACKAGE_CODES };
  }
}

// Busca ranking popular no JustWatch (tenta direto no navegador e faz fallback automático para /api/ranking em caso de CORS)
export async function fetchJustWatchPopular({
  country = 'BR',
  language = 'pt',
  packages = ['nfx'],
  objectTypes = ['MOVIE'],
  first = 10,
}) {
  const variables = {
    country,
    language,
    first,
    popularTitlesFilter: { objectTypes, packages },
  };

  // 1. Tentativa direta no endpoint GraphQL do JustWatch
  try {
    const res = await fetch(JUSTWATCH_DIRECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operationName: 'GetPopularTitles',
        variables,
        query: GET_POPULAR_TITLES_QUERY,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      const edges = json?.data?.popularTitles?.edges || [];
      const items = edges
        .map((edge, idx) => {
          const node = edge?.node;
          const title = node?.content?.title;
          if (!node?.id || !title) return null;

          const flatrateOffer =
            (node.offers || []).find(
              (o) =>
                o?.monetizationType === 'FLATRATE' &&
                packages.includes(o?.package?.shortName)
            ) || (node.offers || []).find((o) => packages.includes(o?.package?.shortName));

          return {
            jwId: node.id,
            objectType: node.objectType,
            title,
            originalReleaseYear: node.content?.originalReleaseYear || null,
            rank: idx + 1,
            matchedPackage: flatrateOffer?.package?.shortName || packages[0],
            matchedPackageName: flatrateOffer?.package?.clearName || null,
          };
        })
        .filter(Boolean);

      if (items.length > 0) {
        return { ok: true, source: 'JustWatch', items };
      }
    }
  } catch {
    // Bloqueio CORS ou erro de rede -> aciona função serverless /api/ranking
  }

  // 2. Fallback via função serverless /api/ranking na Vercel
  try {
    const proxyRes = await fetch(SERVERLESS_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'popular',
        country,
        language,
        packages,
        objectTypes,
        first,
      }),
    });
    if (proxyRes.ok) {
      const json = await proxyRes.json();
      if (json.ok && Array.isArray(json.items) && json.items.length > 0) {
        return { ok: true, source: 'JustWatch', items: json.items };
      }
    }
  } catch {}

  return { ok: false, source: 'JustWatch', items: [] };
}

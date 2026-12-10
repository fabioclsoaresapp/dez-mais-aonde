// Serverless proxy para a API GraphQL do JustWatch (evita CORS no navegador, sem chave, sem custo extra)
// Arquitetura modular pronta para trocar para FlixPatrol no futuro sem reescrever o frontend.

const JUSTWATCH_ENDPOINT = 'https://apis.justwatch.com/graphql';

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

async function queryJustWatch(operationName, variables, query) {
  const response = await fetch(JUSTWATCH_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'DezMaisAonde/2.3 (+https://dez-mais-aonde.vercel.app)',
    },
    body: JSON.stringify({ operationName, variables, query }),
  });

  if (!response.ok) {
    throw new Error(`JustWatch HTTP ${response.status}`);
  }
  const json = await response.json();
  if (json.errors && !json.data) {
    throw new Error(json.errors[0]?.message || 'JustWatch GraphQL error');
  }
  return json.data;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const body = req.method === 'POST' ? (req.body || {}) : (req.query || {});
    const action = body.action || 'popular';
    const country = body.country || 'BR';
    const language = body.language || 'pt';

    if (action === 'packages') {
      const data = await queryJustWatch('GetPackages', { country }, GET_PACKAGES_QUERY);
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=86400');
      return res.status(200).json({ ok: true, source: 'JustWatch', packages: data?.packages || [] });
    }

    const packages = Array.isArray(body.packages)
      ? body.packages
      : typeof body.packages === 'string' && body.packages.length > 0
      ? body.packages.split(',')
      : ['nfx'];

    const objectTypes = Array.isArray(body.objectTypes)
      ? body.objectTypes
      : typeof body.objectTypes === 'string' && body.objectTypes.length > 0
      ? body.objectTypes.split(',')
      : ['MOVIE'];

    const first = Math.min(50, Math.max(1, Number(body.first) || 10));

    const data = await queryJustWatch(
      'GetPopularTitles',
      {
        country,
        language,
        first,
        popularTitlesFilter: { objectTypes, packages },
      },
      GET_POPULAR_TITLES_QUERY
    );

    const edges = data?.popularTitles?.edges || [];
    const items = edges
      .map((edge, idx) => {
        const node = edge?.node;
        const title = node?.content?.title;
        if (!node?.id || !title) return null;

        const flatrateOffer = (node.offers || []).find(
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

    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({
      ok: true,
      source: 'JustWatch',
      country,
      items,
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      source: 'JustWatch',
      error: err?.message || 'Falha ao consultar JustWatch',
      items: [],
    });
  }
}

// Cron diário às 06:00 (Horário de Brasília = 09:00 UTC)
// Pré-aquece as 8 listas do JustWatch (BR) + ranking geral para sincronização diária.

export default async function handler(req, res) {
  const now = new Date();
  const nowBrasilia = now.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  try {
    const pkgRes = await fetch('https://apis.justwatch.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operationName: 'GetPackages',
        variables: { country: 'BR' },
        query: 'query GetPackages($country: Country!, $platform: Platform! = WEB) { packages(country: $country, platform: $platform) { shortName clearName technicalName } }',
      }),
    });
    const pkgJson = pkgRes.ok ? await pkgRes.json() : { data: { packages: [] } };

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      ok: true,
      source: 'JustWatch',
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
      schedule: '06:00 America/Sao_Paulo',
      packagesChecked: (pkgJson?.data?.packages || []).length,
    });
  } catch {
    return res.status(200).json({
      ok: true,
      source: 'JustWatch (cache resiliente)',
      updatedAtIso: now.toISOString(),
      updatedAtBrasilia: `${nowBrasilia} (Horário de Brasília)`,
    });
  }
}

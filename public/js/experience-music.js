function musicSource(input) {
  let link;
  try {
    link = new URL(input.match(/https?:\/\/[^\s<>「」]+/u)?.[0] ?? '');
  } catch {
    throw new Error('invalid-link');
  }

  if (link.protocol === 'https:' && !link.username && !link.password && !link.port) {
    if (link.hostname === 'open.spotify.com') {
      const match = link.pathname.match(/^\/(?:intl-[a-z-]+\/)?(album|track)\/([a-z0-9]{22})\/?$/i);
      if (match) {
        const url = `https://open.spotify.com/${match[1]}/${match[2]}`;
        const query = new URLSearchParams({ url });
        return { service: 'Spotify', url, request: `https://open.spotify.com/oembed?${query}` };
      }
    }
    if (link.hostname === 'music.apple.com') {
      const match = link.pathname.match(/^\/([a-z]{2})\/(album|song)\/(?:[^/]+\/)?(\d+)\/?$/i);
      const track = link.searchParams.get('i');
      if (match && (!track || /^\d+$/.test(track))) {
        const query = new URLSearchParams({ id: track || match[3], country: match[1] });
        link.search = track ? `?i=${track}` : '';
        link.hash = '';
        return { service: 'Apple Music', url: link.href, request: `https://itunes.apple.com/lookup?${query}` };
      }
    }
  }
  throw new Error('invalid-link');
}

function artworkURL(service, value) {
  if (typeof value !== 'string') return null;
  let image;
  try {
    image = new URL(value);
  } catch {
    return null;
  }
  if (image.protocol !== 'https:' || image.username || image.password || image.port) return null;
  if (service === 'Spotify') {
    const host = image.hostname === 'i.scdn.co' || image.hostname.endsWith('.spotifycdn.com');
    return host && /^\/image\/[a-f0-9]+$/i.test(image.pathname) ? image.href : null;
  }
  return /^is\d+(?:-ssl)?\.mzstatic\.com$/.test(image.hostname) ? image.href : null;
}

export async function fetchMusic(input) {
  const { service, url, request } = musicSource(input);
  const signal = AbortSignal.timeout(12000);
  const response = await fetch(request, { credentials: 'omit', signal });
  if (response.status === 404) throw new Error('no-artwork');
  if (!response.ok) throw new Error('metadata response');
  const data = await response.json();
  const result = data.results?.[0];
  const item = service === 'Spotify'
    ? { title: data.title, artwork: data.thumbnail_url }
    : { title: result?.trackName || result?.collectionName, artist: result?.artistName, artwork: result?.artworkUrl100 };
  const artwork = artworkURL(service, item.artwork);
  if (!artwork) throw new Error('no-artwork');

  const large = service === 'Apple Music' ? artwork.replace('/100x100bb.', '/300x300bb.') : artwork;
  let cover = await fetch(large, { credentials: 'omit', signal });
  if (!cover.ok && large !== artwork) cover = await fetch(artwork, { credentials: 'omit', signal });
  if (!cover.ok) throw new Error('no-artwork');
  return {
    service, url,
    title: typeof item.title === 'string' ? item.title : service,
    artist: typeof item.artist === 'string' ? item.artist : '',
    artwork: await cover.blob()
  };
}

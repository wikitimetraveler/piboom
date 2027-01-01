import { jest, describe, test, expect, beforeEach } from '@jest/globals';

const poolQuery = jest.fn();
const mbGet = jest.fn();
const wikimediaApiGet = jest.fn();
const geocodeAddressFree = jest.fn();

await jest.unstable_mockModule('../../services/database.service.js', () => ({
  getPool: () => ({ query: poolQuery })
}));

await jest.unstable_mockModule('../../services/musicbrainz.service.js', () => ({
  mbGet
}));

await jest.unstable_mockModule('../../services/music-research-wikimedia.service.js', () => ({
  wikimediaApiGet
}));

await jest.unstable_mockModule('../../services/free-geocoding.service.js', () => ({
  geocodeAddressFree
}));

const {
  enrichRecordById,
  getAlbumDiscoveryPayload,
  extractRecordingPlaceFromRelease,
  parseRecordingLocationFromText,
  parseStudioFromWikitext,
  clearEnrichmentCachesForTests
} = await import('../../services/album-enrichment.service.js');

describe('album-enrichment.service', () => {
  beforeEach(() => {
    poolQuery.mockReset();
    mbGet.mockReset();
    wikimediaApiGet.mockReset();
    geocodeAddressFree.mockReset();
    clearEnrichmentCachesForTests();
  });

  test('extractRecordingPlaceFromRelease extracts studio, city, and coords', () => {
    const place = extractRecordingPlaceFromRelease({
      relations: [
        {
          type: 'recorded at',
          place: {
            name: 'Abbey Road Studios',
            area: { name: 'London', 'iso-3166-1-codes': ['GB'] },
            coordinates: { latitude: 51.532, longitude: -0.177 }
          }
        }
      ]
    });

    expect(place).toEqual({
      studio: 'Abbey Road Studios',
      city: 'London',
      country: 'GB',
      lat: 51.532,
      lng: -0.177
    });
  });

  test('parseRecordingLocationFromText falls back to Wikipedia prose and ignores dates', () => {
    const parsed = parseRecordingLocationFromText(
      'Workingman\'s Dead was recorded at Pacific High Recording Studio, San Francisco in February 1970.'
    );
    expect(parsed).toEqual({
      studio: 'Pacific High Recording Studio',
      city: 'San Francisco'
    });
    expect(parseRecordingLocationFromText('Recorded in February 1970 and released in June.')).toBeNull();
  });

  test('parseStudioFromWikitext extracts studio and city from infobox', () => {
    const studio = parseStudioFromWikitext('| studio = [[Abbey Road Studios]], [[London]]<ref>cite</ref>');
    expect(studio).toEqual({ studio: 'Abbey Road Studios', city: 'London' });
  });

  test('enrichRecordById enriches artist, members, and recording location in dryRun', async () => {
    poolQuery.mockResolvedValueOnce({
      rows: [{ id: 42, artist: 'The Beatles', album: 'Abbey Road', enrichment_status: null }]
    });

    mbGet.mockImplementation((url) => {
      if (url === '/artist') {
        return Promise.resolve({
          data: { artists: [{ id: 'mb-beatles', name: 'The Beatles', type: 'Group' }] }
        });
      }
      if (url === '/artist/mb-beatles') {
        return Promise.resolve({
          data: {
            id: 'mb-beatles',
            name: 'The Beatles',
            type: 'Group',
            'begin-area': { name: 'Liverpool' },
            'life-span': { begin: '1960' },
            relations: [
              {
                type: 'member of band',
                direction: 'backward',
                attributes: ['guitar', 'vocals'],
                begin: '1960',
                end: '1970',
                artist: { id: 'mb-john', name: 'John Lennon', type: 'Person' }
              }
            ]
          }
        });
      }
      if (url === '/artist/mb-john') {
        return Promise.resolve({
          data: {
            id: 'mb-john',
            name: 'John Lennon',
            'life-span': { begin: '1940-10-09' },
            'begin-area': { name: 'Liverpool' }
          }
        });
      }
      if (url === '/release') {
        return Promise.resolve({
          data: {
            releases: [{ id: 'rel-1', date: '1969-09-26', 'label-info': [{ label: { name: 'Apple Records' } }] }]
          }
        });
      }
      if (url === '/release/rel-1') {
        return Promise.resolve({
          data: {
            id: 'rel-1',
            date: '1969-09-26',
            'label-info': [{ label: { name: 'Apple Records' } }],
            relations: [
              {
                type: 'recorded at',
                place: {
                  name: 'Abbey Road Studios',
                  area: { name: 'London', 'iso-3166-1-codes': ['GB'] },
                  coordinates: { latitude: 51.532, longitude: -0.177 }
                }
              }
            ],
            media: [{ tracks: [{ number: '1', title: 'Come Together', length: 259000 }] }]
          }
        });
      }
      return Promise.resolve({ data: {} });
    });

    wikimediaApiGet.mockResolvedValue({
      data: {
        title: 'Abbey Road',
        extract: 'Abbey Road is the eleventh studio album by the English rock band the Beatles.',
        content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Abbey_Road' } }
      }
    });

    geocodeAddressFree.mockResolvedValue({ latitude: 53.4084, longitude: -2.9916 });

    const res = await enrichRecordById(42, { dryRun: true });
    expect(res.status).toBe('enriched');
    expect(res.memberCount).toBe(1);
    expect(res.membersWithCoords).toBe(1);
    expect(res.recordingStudio).toBe('Abbey Road Studios');
    expect(res.trackCount).toBe(1);
    expect(poolQuery).toHaveBeenCalledTimes(1); // dryRun did not write
  });

  test('getAlbumDiscoveryPayload returns record, artist, and members', async () => {
    poolQuery
      .mockResolvedValueOnce({
        rows: [{
          id: 7,
          artist: 'The Beatles',
          album: 'Abbey Road',
          recording_studio: 'Abbey Road Studios',
          producers_json: ['George Martin'],
          tracklist_json: [{ position: 1, title: 'Come Together' }]
        }]
      })
      .mockResolvedValueOnce({
        rows: [{ id: 99, name: 'The Beatles', birth_place: 'Liverpool' }]
      })
      .mockResolvedValueOnce({
        rows: [{ id: 1, name: 'John Lennon', instrument: 'guitar, vocals', birth_place: 'Liverpool' }]
      });

    const payload = await getAlbumDiscoveryPayload(7);
    expect(payload.record.recording_studio).toBe('Abbey Road Studios');
    expect(payload.artist.name).toBe('The Beatles');
    expect(payload.members).toHaveLength(1);
    expect(payload.members[0].instrument).toBe('guitar, vocals');
  });
});

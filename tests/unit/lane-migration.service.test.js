/**
 * Development work by David Lane
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from '@jest/globals';
import {
  buildLaneMigrationDataset,
  haversineMiles,
  resolveLanePlace,
} from '../../services/lane-migration.service.js';

describe('lane-migration.service', () => {
  describe('resolveLanePlace', () => {
    it('collapses town variants to canonical records', () => {
      expect(resolveLanePlace('Chester')?.id).toBe('chester-nh');
      expect(resolveLanePlace('Chester, NH')?.id).toBe('chester-nh');
      expect(resolveLanePlace('Chester, New Hampshire')?.id).toBe('chester-nh');
      expect(resolveLanePlace('Hampton, Mass')?.id).toBe('hampton-nh');
      expect(resolveLanePlace('Boston, Suffolk, Massachusetts, United States')?.id).toBe('boston-ma');
      expect(resolveLanePlace('Boston, Mass, USA')?.id).toBe('boston-ma');
    });

    it('cleans OCR artifacts, historic names, and England origin strings', () => {
      expect(resolveLanePlace('Raymond. Ch')?.id).toBe('raymond-nh');
      expect(resolveLanePlace('Deer- field')?.id).toBe('deerfield-nh');
      expect(resolveLanePlace('Suffeld')?.id).toBe('suffield-ct');
      expect(resolveLanePlace('Poplin')?.id).toBe('fremont-nh');
      expect(resolveLanePlace('South Newmarket')?.id).toBe('newfields-nh');
      expect(resolveLanePlace('North Chelsea')?.id).toBe('revere-ma');
      expect(resolveLanePlace('England (birth uncertain); Boston, Mass. from 1650s')?.id).toBe('england');
    });

    it('rejects noise words and OCR person-name leaks', () => {
      expect(resolveLanePlace('consumption')).toBeNull();
      expect(resolveLanePlace('the peace')).toBeNull();
      expect(resolveLanePlace('the Congregational church')).toBeNull();
      expect(resolveLanePlace('infancy')).toBeNull();
      expect(resolveLanePlace('Thos')).toBeNull();
      expect(resolveLanePlace('Joseph')).toBeNull();
      expect(resolveLanePlace('Capt. Aaron')).toBeNull();
      expect(resolveLanePlace('')).toBeNull();
    });
  });

  describe('haversineMiles', () => {
    it('computes accurate great-circle distance', () => {
      const bostonToHampton = haversineMiles(42.3601, -71.0589, 42.9376, -70.8389);
      expect(bostonToHampton).toBeGreaterThan(35);
      expect(bostonToHampton).toBeLessThan(48);
    });
  });

  describe('buildLaneMigrationDataset', () => {
    it('deduplicates same-origin parent pairs, drops same-town moves, and excludes super-node #3189', () => {
      const sample = {
        nodes: [
          { id: 1, name: 'Father', birthYear: 1700, born: 'Hampton' },
          { id: 2, name: 'Mother', birthYear: 1702, born: 'Hampton, New Hampshire' },
          { id: 3, name: 'Moved Child', birthYear: 1730, born: 'Stratham' },
          { id: 4, name: 'Stayed Child', birthYear: 1732, born: 'Hampton, Mass' },
          { id: 3189, name: 'Others Connected With The Lane', birthYear: 1700, born: 'Boston' },
          { id: 5, name: 'Noise Link Child', birthYear: 1750, born: 'Chester' },
        ],
        links: [
          { source: 3, target: 1, relation: 'father' },
          { source: 3, target: 2, relation: 'mother' },
          { source: 4, target: 1, relation: 'father' },
          { source: 5, target: 3189, relation: 'father' },
        ],
      };

      const data = buildLaneMigrationDataset(sample);
      expect(data.meta.totalMoves).toBe(1);
      expect(data.flows[0].fromId).toBe('hampton-nh');
      expect(data.flows[0].toId).toBe('stratham-nh');
      expect(data.flows[0].year).toBe(1730);
      expect(data.flows[0].distanceMiles).toBeGreaterThan(0);
      expect(data.corridors).toHaveLength(1);
      expect(data.corridors[0].count).toBe(1);
    });

    it('builds rich dataset from real data/laneData.json', () => {
      const raw = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), 'data/laneData.json'), 'utf8'),
      );
      const data = buildLaneMigrationDataset(raw);

      expect(data.meta.totalPlaces).toBeGreaterThan(80);
      expect(data.meta.totalMoves).toBeGreaterThan(200);
      expect(data.meta.totalCorridors).toBeGreaterThan(50);
      expect(data.corridors[0].count).toBeGreaterThan(5);
    });
  });
});

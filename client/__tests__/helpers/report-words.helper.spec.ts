import { describeReport } from '@/helpers/report-words.helper';
import i18n from '@/i18n';
import type { KeptReport } from '@/models/kept-report.model';
import { CLOSURE, GEM, MISSING, WANTED, kept } from '../fixtures/reports.fixture';

describe('what somebody reported, in a few words', () => {
  it.each<[string, KeptReport, string]>([
    ['a gem of today', kept(GEM), 'Drinks · counts from tonight'],
    ['a gem of yesterday', kept(GEM, { day: '2027-01-12' }), 'Drinks · sent on January 12'],
    ['a gem without a connection', kept(GEM, { step: 'waiting' }), 'Drinks · waiting to leave'],
    ['a gem that was sent back', kept(GEM, { step: 'refused' }), 'Drinks · not accepted'],
    ['a place that is not on the map', kept(MISSING), 'Restaurant, Pizza · sent on January 13'],
    ['a place found closed', kept(CLOSURE), 'it was closed · sent on January 13'],
    ['a city', kept(WANTED), 'city asked for · sent on January 13'],
  ])('Given %s, When it is listed, Then it is: "%s"', (_, report, expected) => {
    expect(describeReport(report, '2027-01-13', i18n.t, 'en')).toBe(expected);
  });
});

import { describe, expect, it } from 'vitest';
import { reportsOf, tellReports } from '../../src/helpers/city-reports.helper.ts';
import { evidence, noted, TODAY } from '../fixtures/city.fixture.ts';
import { closure, gem, gems, missing } from '../fixtures/report.fixture.ts';

describe('reportsOf', () => {
  it('Given the reports of every city, When the ones of a city are sorted out, Then the others are not there', () => {
    const reports = [gem('n1'), missing(), missing('another-city'), closure('n1')];

    expect(reportsOf({ id: 'a-city' }, reports, TODAY)).toEqual({
      gems: { counted: [{ day: TODAY, place: 'n1', purposes: ['restaurant'] }], waiting: [] },
      closures: new Map([['n1', { people: 1, last: TODAY }]]),
      missing: 1,
    });
    expect(reportsOf({ id: 'another-city' }, reports, TODAY)).toMatchObject({ missing: 1, closures: new Map() });
  });

  it('Given a day that somebody has looked at, When its reports are sorted out, Then its gems count', () => {
    expect(reportsOf({ id: 'a-city', reportsChecked: [TODAY] }, gems(21, 'n1'), TODAY)).toMatchObject({
      gems: { waiting: [] },
    });
  });
});

describe('tellReports', () => {
  it('Given a place that is not in the city, When what people report is told, Then nothing is said of it', () => {
    const reported = reportsOf({ id: 'a-city' }, [gem('n404'), closure('n404')], TODAY);

    expect(tellReports(reported, evidence([noted(1, {})]))).toEqual({ summary: [], problems: [] });
  });
});

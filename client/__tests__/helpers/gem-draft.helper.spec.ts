import { EMPTY_GEM } from '@/constants/gems';
import { answerTo, toReport, whereIs, wordsFor } from '@/helpers/gem-draft.helper';
import i18n from '@/i18n';
import type { GemDraft } from '@/models/gem-draft.model';
import type { GemAnswer } from '@/models/gem-form.model';
import { GEM, kept } from '../fixtures/reports.fixture';

const { t } = i18n;

const PLACE = { id: 'n12', name: 'Osteria del Sole', about: 'near Via Rho' };

const draft = (changes: Partial<GemDraft>): GemDraft => ({ ...EMPTY_GEM, isLocal: true, ...changes });

describe('where a place is', () => {
  it.each([
    [{ address: 'Via Omega 3', near: null }, 'Via Omega 3'],
    [{ address: null, near: 'Via Rho' }, 'near Via Rho'],
    [{ address: null, near: null }, ''],
  ])('Given %j, When it is said, Then it is: "%s"', (where, expected) => {
    expect(whereIs({ id: 'n1', name: 'Somewhere', ...where }, t)).toBe(expected);
  });
});

describe('what comes of sending a report', () => {
  it.each<[string, Partial<GemDraft>, GemAnswer]>([
    ['nothing', {}, { kind: 'missingPlace' }],
    ['only what for', { purposes: ['bar'] }, { kind: 'missingPlace' }],
    ['only the place', { place: PLACE }, { kind: 'missingPurpose' }],
    ['both', { place: PLACE, purposes: ['bar'] }, { kind: 'thanks', name: 'Osteria del Sole' }],
    ['a name of spaces', { written: { name: '  ', street: 'Via Psi' }, purposes: ['bar'] }, { kind: 'missingPlace' }],
    ['no street', { written: { name: 'Da Psi', street: ' ' }, purposes: ['bar'] }, { kind: 'missingPlace' }],
    [
      'a name and its street',
      { written: { name: ' Da Psi ', street: 'Via Psi' }, purposes: ['bar'] },
      { kind: 'thanksByHand', name: 'Da Psi' },
    ],
  ])('Given %s, When it is sent, Then the answer is the right one', (_, changes, expected) => {
    expect(answerTo(draft(changes), undefined)).toEqual(expected);
  });

  it('Given a place that this phone has already reported, When it is sent again, Then it says when it was', () => {
    const answer = answerTo(draft({ place: PLACE }), kept(GEM));

    expect(answer).toEqual({ kind: 'already', date: '2027-01-13' });
    expect(wordsFor(answer, t, 'en')).toBe('You already reported it on January 13.');
  });

  it.each<[GemAnswer, string]>([
    [{ kind: 'missingPurpose' }, 'What you go there for is missing.'],
    [{ kind: 'thanks', name: 'Da Psi' }, 'Thank you! Da Psi counts from tonight.'],
    [{ kind: 'thanksByHand', name: 'Da Psi' }, 'Thank you! Da Psi gets into the app once a person has checked it.'],
  ])('Given %j, When it is said, Then it is: "%s"', (answer, expected) => {
    expect(wordsFor(answer, t, 'en')).toBe(expected);
  });
});

describe('the report that somebody fills in', () => {
  it('Given a place of the list, When it is reported, Then only its number leaves the phone', () => {
    expect(toReport(draft({ place: PLACE, purposes: ['bar'] }), 'sampletown')).toEqual(GEM);
  });

  it('Given a place that they write, When it is reported, Then its name and its street do, without spaces around', () => {
    expect(
      toReport(draft({ written: { name: ' Da Psi ', street: ' Via Psi' }, purposes: ['pizza'] }), 'sampletown'),
    ).toEqual({ kind: 'missing', city: 'sampletown', name: 'Da Psi', street: 'Via Psi', purposes: ['pizza'] });
  });

  it('Given nothing yet, When it is read, Then there is nothing in it', () => {
    expect(toReport(draft({}), 'sampletown')).toMatchObject({ kind: 'missing', name: '', street: '' });
  });
});

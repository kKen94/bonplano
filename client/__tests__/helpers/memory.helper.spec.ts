import { createMemory } from '@/helpers/memory.helper';
import { cityData, question } from '../fixtures/question.fixture';

describe('what the app remembers', () => {
  it('Given a city, When two pages ask for it, Then it is the same, and is loaded once', () => {
    const memory = createMemory();

    expect(memory.city('sampletown')).toBe(memory.city('sampletown'));
    expect(memory.city('sampletown')).not.toBe(memory.city('elsewhere'));
    expect(memory.cities()).toBe(memory.cities());
    expect(memory.map('sampletown')).toBe(memory.map('sampletown'));
    expect(memory.world(3)).toBe(memory.world(3));
  });

  it('Given a question, When it is asked again, Then what was found is still there', () => {
    const memory = createMemory();
    const data = cityData();

    expect(memory.search(question(), data)).toBe(memory.search(question(), data));
  });

  it('Given another question, or new files, When it is asked, Then the search is another', () => {
    const memory = createMemory();
    const data = cityData();
    const first = memory.search(question(), data);

    expect(memory.search(question({ budget: 210 }), data)).not.toBe(first);
    expect(memory.search(question(), cityData())).not.toBe(first);
  });

  it('Given two apps, When one has a city, Then the other does not', () => {
    expect(createMemory().city('sampletown')).not.toBe(createMemory().city('sampletown'));
  });
});

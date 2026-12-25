import { render, screen } from '@testing-library/react-native';
import { LanguageLinks } from '@/components/language-links';

describe('LanguageLinks on a phone', () => {
  it('Given a phone, When the page is drawn, Then there is no link: the language is in the settings', async () => {
    await render(<LanguageLinks />);

    expect(screen.toJSON()).toBeNull();
  });
});

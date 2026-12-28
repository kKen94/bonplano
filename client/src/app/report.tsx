import type { Metadata } from 'expo-router/server';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { AskingNote } from '@/components/asking-note';
import { GemFields } from '@/components/gem-fields';
import { InnerPage } from '@/components/inner-page';
import { LanguageLinks } from '@/components/language-links';
import { PickField } from '@/components/pick-field';
import { YourReports } from '@/components/your-reports';
import { NO_CITIES } from '@/constants/cities';
import { PRODUCT_NAME } from '@/constants/product';
import { cityOf } from '@/helpers/draft.helper';
import { pageLink } from '@/helpers/page-links.helper';
import { useCities } from '@/hooks/use-cities';
import { useDraft } from '@/hooks/use-draft';
import i18next from '@/i18n';

export { BrokenPage as ErrorBoundary } from '@/components/broken-page';

/** What the page says of itself to search engines, and to who receives its address. */
export function generateMetadata(): Metadata {
  return { title: `${i18next.t('gem.page')} · ${PRODUCT_NAME}`, description: i18next.t('gem.about') };
}

/** Where people who live in a city say which of its places are hidden gems. */
export default function ReportScreen(): ReactElement {
  const { t } = useTranslation();
  const [draft, change] = useDraft();
  const loading = useCities();
  const { cities } = loading.status === 'ready' ? loading.value : NO_CITIES;
  const city = cityOf(draft, cities);

  return (
    <InnerPage
      title={t('gem.page')}
      about={t('gem.about')}
      back={pageLink('/', draft)}
      backLabel={t('plans.back')}
      change={null}
    >
      {city === undefined ? (
        <AskingNote asking={loading.status === 'ready' ? { status: 'unknown' } : loading} />
      ) : (
        <>
          {cities.length > 1 ? (
            <PickField
              title={t('form.city')}
              options={cities.map(({ id, name }) => ({ value: id, label: name }))}
              chosen={city.id}
              onChoose={id => {
                change({ city: id });
              }}
            />
          ) : null}
          <GemFields key={city.id} city={city} />
        </>
      )}
      <YourReports />
      <LanguageLinks />
    </InnerPage>
  );
}

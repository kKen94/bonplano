import { describe, expect, it } from 'vitest';
import { readArticle } from '../../src/helpers/article.helper.ts';
import { HOME } from '../fixtures/guide.fixture.ts';

const URL_OF_PAGE = `${HOME}/le-osterie`;

describe('readArticle', () => {
  it('Given a page, When it is read, Then there is the article without what is around it', () => {
    const html = [
      '<html><head><title>Le osterie &#8211; La guida</title><style>p { color: red }</style>',
      '<meta property="article:published_time" content="2026-05-04T10:00:00+02:00">',
      '<meta name="author" content="Anna Rossi"></head><body>',
      '<header>La guida</header><nav><a href="/">Home</a></nav>',
      '<h1>Le osterie</h1><p>Da <b>Vito</b> si mangia&nbsp;bene.<br>Sul serio.</p><script>track()</script>',
      '<footer>Contatti</footer></body></html>',
    ].join('\n');

    expect(readArticle(URL_OF_PAGE, html)).toEqual({
      url: URL_OF_PAGE,
      title: 'Le osterie – La guida',
      date: '2026-05-04',
      author: 'Anna Rossi',
      text: 'Le osterie\nDa Vito si mangia bene.\nSul serio.',
    });
  });

  it('Given a page with several articles, When it is read, Then the longest one is the one, if it is long enough', () => {
    const long = 'Una lunga recensione. '.repeat(100);
    const page = `<p>Sopra</p><article>Leggi anche</article><article><p>${long}</p></article><article>E questo</article>`;

    expect(readArticle(URL_OF_PAGE, page).text).toBe(long.trim());
    expect(readArticle(URL_OF_PAGE, '<p>Sopra</p><article>Leggi anche</article>').text).toBe('Sopra\nLeggi anche');
  });

  it('Given a page with years of comments below, When it is read, Then what is too far down is left out', () => {
    expect(readArticle(URL_OF_PAGE, `<p>${'Una parola. '.repeat(10_000)}</p>`).text).toHaveLength(60_000);
  });

  it.each([
    [
      'in what it says to the search engines',
      '{"@type":"Article","datePublished":"2025-02-03T09:00","author":{"@type":"Person","name":"Anna Rossi"}}',
    ],
    [
      'where people see it',
      '<time class="a" datetime="2025-02-03">ieri</time><meta name="author" content="Anna Rossi">',
    ],
    [
      'among several authors',
      '<time datetime="2025-02-03"></time>"author": [{"name": "Anna Rossi"}, {"name": "Another"}]',
    ],
  ])('Given a page that writes the day and the author %s, When it is read, Then they are there', (_, html) => {
    expect(readArticle(URL_OF_PAGE, html)).toMatchObject({ date: '2025-02-03', author: 'Anna Rossi' });
  });

  it.each(['Redazione', 'La redazione di Bologna', 'admin', 'A Guide', 'aguide.example', ''])(
    'Given a page signed by "%s", When it is read, Then nobody signs it',
    name => {
      const html = `<meta name="author" content="${name}"><time datetime="2025-02-31"></time>`;

      expect(readArticle('https://www.aguide.example/a', html)).toMatchObject({ author: null, date: null });
    },
  );
});

// All biographical content for the site lives here.
// Text uses *asterisks* for italics. Photo files go in assets/photos/ — set `src` to the file name to show it.

export const site = {
  name: "Rabbi Shabsi Alpern",
  hebrew: "הרב שבתי אלפרן",
  line: "Born in Dokshitz, 1936 · In Brazil since 1961",
  lede: `Rabbi Shabsi Alpern was sent by the Lubavitcher Rebbe from Crown Heights to Brazil in the summer of 1961, with his wife Esther. From a small school in Rio de Janeiro he went on to found Beit Chabad do Brasil in São Paulo in 1973. On 1 Elul 5786 he turned ninety, after sixty-five years of *shlichus* in Brazil.`,
};

// Every photograph the albums and the study refer to.
// src: a file in assets/photos/ (leave empty until you have the image).
export const photos = {
  wedding: { src: "sheva-brachos-1960.jpg", en: "Shabsi and Esther Alpern at their Sheva Brachos, 1960 (video still at 2:58).", pt: "Shabsi e Esther Alpern em suas Sheva Brachot, 1960.", source: "YouTube · Moshe Sasonkin", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA&t=178s" },
  rebbe: { src: "tanya-from-the-rebbe-5750.jpg", crop: [0.027, 0, 0.032, 0], en: "Rabbi Alpern receives a Tanya from the Rebbe, Yud Shevat 5750.", pt: "O Rabino Alpern recebe um Tanya das mãos do Rebe, Yud Shevat 5750.", source: "Photo: Levi Freidin · JEM (Jewish Educational Media) 236496", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "tanya-rebbe": { src: "tanya-from-the-rebbe-5750.jpg", crop: [0.027, 0, 0.032, 0], en: "Rabbi Alpern receives a Tanya from the Rebbe, Yud Shevat 5750.", pt: "O Rabino Alpern recebe um Tanya das mãos do Rebe, Yud Shevat 5750.", source: "Photo: Levi Freidin · JEM (Jewish Educational Media) 236496", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "early-speech": { src: "speaking-in-brazil-1961.jpg", en: "Speaking at a function in Brazil shortly after his arrival on *shlichus*.", pt: "Discursando no Brasil logo após sua chegada, em 1961.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "missing-farewell": { src: "", en: "From *The Missing Farewell*, JEM's *My Encounter with the Rebbe*.", pt: "De *The Missing Farewell*, JEM.", source: "JEM · Living Torah", url: "https://www.chabad.org/therebbe/article_cdo/aid/528318/page/7" },
  esther: { src: "", en: "Rebbetzin Esther Alpern *a\"h* (née Kazen), co-pioneer in Brazil and founder of *Chabad News*.", pt: "Rebbetzin Esther Alpern *a\"h* (Kazen), co-pioneira no Brasil e fundadora da *Chabad News*.", source: "pt.chabad.org · A Majestosa Esther", url: "https://pt.chabad.org/library/article_cdo/aid/1905981/jewish/A-Majestosa-Esther.htm" },
  yael: { src: "yael-alpern.jpg", en: "Mrs. Yael Alpern, director of *Projeto Lev*.", pt: "Sra. Yael Alpern, diretora do Projeto Lev.", source: "Projeto Lev", url: "https://lev.org.br/galeria.php" },
  "lev-visits": { src: "", en: "*Projeto Lev* visiting community elders with song and companionship.", pt: "Projeto Lev animando encontros com idosos da comunidade.", source: "Projeto Lev", url: "https://lev.org.br/galeria.php" },
  kinus: { src: "", en: "With Brazil's *shluchim* and community leaders.", pt: "Ao lado dos *shluchim* e lideranças no Brasil.", source: "COLlive", url: "https://collive.com/90-shluchim-at-brazil-kinus/" },
  facade: { src: "beit-chabad-central.jpg", en: "The building of Beit Chabad Central, modelled after 770.", pt: "O prédio do Beit Chabad Central, inspirado no 770.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  portrait: { src: "rabbi-alpern-portrait.jpg", en: "Rabbi Shabsi Alpern, in a filmed interview.", pt: "Rabino Shabsi Alpern, em uma entrevista filmada.", source: "Interview still · Anash.org with A Chassidisher Derher, 2019" },
  sanctuary: { src: "sanctuary-beit-chabad-central.jpg", en: "Inside the sanctuary of Beit Chabad Central in Cerqueira César.", pt: "Interior da sinagoga do Beit Chabad Central, em Cerqueira César.", source: "Photo: Ary Diesendruck · beitchabad.org.br", url: "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/2979790/jewish/Our-Synagogue.htm" },
  inauguration: { src: "inauguration-5739.jpg", en: "With one of his supporters at the inauguration of Beit Chabad in São Paulo, 5739 (1979).", pt: "Com um de seus apoiadores na inauguração do Beit Chabad em São Paulo, 5739.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  suriname: { src: "bar-mitzvah-suriname.jpg", en: "Leading a Bar Mitzvah for 17 Jews in Suriname, c. 5744; the event was broadcast on national TV.", pt: "Conduzindo o Bar Mitsvá de 17 judeus no Suriname, transmitido pela TV nacional.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  curitiba: { src: "lchaim-curitiba.jpg", en: "Making a *l'chaim* with a group at the Chabad House of Curitiba.", pt: "Fazendo um *lechaim* com um grupo no Beit Chabad de Curitiba.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  tanyas: { src: "hundred-tanyas-5744.jpg", en: "With the 100 Tanyas printed throughout Brazil, to be presented to the Rebbe. Inset: the printing.", pt: "Com os 100 Tanyas impressos em todo o Brasil, que seriam entregues ao Rebe.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "city-hall": { src: "city-hall-5737.jpg", en: "Awarded an honour at City Hall in São Paulo, 2 Nissan 5737 (1977).", pt: "Homenageado na Câmara Municipal de São Paulo, 2 de Nissan de 5737.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  felicidade: { src: "", en: "*Projeto Felicidade*, founded in April 2001 for children with cancer.", pt: "Projeto Felicidade, fundado em abril de 2001.", source: "beitchabad.org.br", url: "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/3045121/jewish/Breve-Conceitos-Rabino-Alpern.htm" },
  lula: { src: "", en: "Representing Brazilian Jewry before President Lula and at the São Paulo State Assembly.", pt: "Representando a comunidade judaica diante do Presidente Lula e na ALESP.", source: "World Jewish Congress · ALESP", url: "https://www.worldjewishcongress.org/en/news/brazil-s-president-lula-receives-latin-american-jewish-congress-leaders" },
  office: { src: "working-in-his-office.jpg", en: "Rabbi Alpern working in his office.", pt: "O Rabino Alpern trabalhando em seu escritório.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  haggadah: { src: "haggadah-tzuf-amarim.jpg", en: "The Haggadah *Tzuf Amarim*, with a *haskama* by the Rebbe's father, which Rabbi Alpern gave to the Rebbe.", pt: "A Hagadá *Tsuf Amarim*, com uma haskamá do pai do Rebe.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  meeting: { src: "meeting-baalei-batim.jpg", en: "In a meeting with *baalei batim*.", pt: "Em reunião com membros da comunidade.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  speaking: { src: "speaking-5751.jpg", en: "Rabbi Alpern speaking, 5751 (1990).", pt: "O Rabino Alpern discursando, 5751 (1990).", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "rua-chabad": { src: "rua-chabad.jpg", en: "*Rua Chabad*, beneath the words *ao teu próximo como a ti mesmo*.", pt: "Rua Chabad: ama ao teu próximo como a ti mesmo.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  ceremony: { src: "public-ceremony.jpg", en: "Rabbi Alpern greeting a guest at a public ceremony.", pt: "O Rabino Alpern cumprimenta um convidado em uma cerimônia.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  farbrengen: { src: "", en: "A community *farbrengen* in São Paulo, 2012.", pt: "Um *farbrengen* comunitário em São Paulo, 2012.", source: "COLlive", url: "https://collive.com/community-gathers-with-guest/" },
  "kinus-5748": { src: "kinus-hashluchim-5748.jpg", en: "Rabbi Alpern speaking at the Kinus Hashluchim, beneath a banner welcoming the First International Conference of Shluchim, 1 Kislev 5748 (November 22, 1987).", pt: "O Rabino Alpern discursa no Kinus Hashluchim, sob a faixa do Primeiro Congresso Internacional de Shluchim, 1º de Kislev de 5748.", source: "Photo: Mordechai Baron · JEM (Jewish Educational Media) 147956" },
  "dollars-5749": { src: "rebbe/25083.jpg", en: "Rabbi Alpern receives a dollar from the Rebbe on the Rebbe's birthday, 11 Nissan 5749 (April 16, 1989).", pt: "O Rabino Alpern recebe um dólar do Rebe no aniversário do Rebe, 11 de Nissan de 5749.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 25083" },
  "esther-5750": { src: "rebbe/40547.jpg", en: "Rebbetzin Esther Alpern at the Rebbe's Sunday dollars, 23 Shevat 5750 (February 18, 1990).", pt: "A Rebbetzin Esther Alpern na distribuição de dólares do Rebe, 23 de Shevat de 5750.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 40547" },
  "siblings-5751": { src: "rebbe/68888.jpg", en: "Mrs. Sarah Steinmetz and Rabbi Michael Alpern, two of the four children, at the Rebbe's Sunday dollars, 24 Adar 5751 (March 10, 1991).", pt: "Sara Steinmetz e Michael Alpern, dois dos quatro filhos, na distribuição de dólares do Rebe, 24 de Adar de 5751.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 68888" },
  "chana-5750": { src: "rebbe/40024.jpg", en: "Mrs. Chana Slonim at the Rebbe's Sunday dollars, 16 Shevat 5750 (February 11, 1990).", pt: "Chana Slonim na distribuição de dólares do Rebe, 16 de Shevat de 5750.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 40024" },
};

// The guided biography: each chapter flies the camera to one object in the study.
export const chapters = [
  {
    object: "map", stops: ["dokshitz"], era: "1936", heb: "1 Elul 5696", greg: "August 19, 1936",
    title: "Born in Dokshitz",
    body: [
      `Shabsi Alpern was born on 1 Elul 5696, August 19, 1936, in Dokshitz, a Chassidic town near the pre-war border of Poland and Belarus.`,
      `He was an only child, born into a family whose ties to Chabad went back generations.`,
    ],
  },
  {
    object: "map", stops: ["dokshitz", "cincinnati", "worcester"], era: "1939–1949", heb: "c. 5700–5709", greg: "c. 1939–1949",
    title: "A miraculous escape",
    body: [
      `When the Second World War broke out, the family made it out of Europe to the United States, an escape he would later describe as miraculous.`,
      `In America they were first taken in by Reb Yochanan Gordon, a fellow Chassid from Dokshitz. His father was hired as *rov* and *shochet* by a synagogue in Cincinnati, Ohio, and seven years later took the same post at the Bnei Yaakov Nusach Ari synagogue in Worcester, Massachusetts.`,
    ],
  },
  {
    object: "rebbe", era: "1949–1960", heb: "5709–5720", greg: "1949–1960",
    title: "Two Rebbes",
    body: [
      `Months before the passing of the Frierdiker Rebbe, Rabbi Yosef Yitzchak Schneersohn, the boy went into *yechidus* with his father. The Rebbe's speech was hard to make out, so his secretary, Reb Elye Simpson, repeated the *bracha* aloud. For his Bar Mitzvah the Frierdiker Rebbe sent a *mazal tov* letter, its signature opening with a printed letter *Yud*.`,
      `With the Rebbe a close bond formed early. When his mother faced a serious operation, the Rebbe telephoned the house in Worcester, spoke with both parents and with Shabsi, and told him to say the Frierdiker Rebbe's *kapitel Tehillim* for her recovery. When Shabsi had his tonsils out at seventeen, the Rebbe asked his mother to call the moment the surgery was over.`,
      `Asked how to inspire a modern congregant at his father's shul, the Rebbe answered at once from *Hayom Yom*:`,
    ],
    quote: { he: "מען ווען אקערט און מען פארזייט – וואקסט", en: "When one plows and sows, it grows." },
  },
  {
    object: "about", era: "1949–1960", heb: "5709–5720", greg: "1949–1960",
    title: "Bedford and Dean, then 770",
    body: [
      `Shortly before his Bar Mitzvah his parents enrolled him at Yeshivas Tomchei Tmimim at Bedford and Dean in Brooklyn. A year later they moved to Crown Heights, his home until Brazil. In 5715 (1954–55) he went up to the central Lubavitch yeshiva at 770 Eastern Parkway.`,
      `Each year before his 1 Elul birthday he had a short *yechidus* of two or three minutes. In one, while he was learning *Maseches Gittin*, the Rebbe explained the tractate's inner meaning: the Jewish people as Hashem's bride.`,
      `One *Acharon Shel Pesach*, after two months of persistent headaches, he received an intense blessing from the Rebbe at *kos shel bracha*. The headaches stopped at once, and he felt that the glasses he had always worn outdoors were no longer needed.`,
    ],
  },
  {
    object: "wedding", era: "1960", heb: "17 Kislev 5721", greg: "December 6, 1960",
    title: "Esther",
    body: [
      `On 17 Kislev 5721, December 6, 1960, he married Esther Kazen, eldest daughter of Rabbi Shlomo Shneur Zalman and Mrs. Shula Shifra Kazen.`,
      `The photograph on the wall of his study comes from a home film of their Sheva Brachos. Within eight months the couple would be on a plane to South America, where Esther taught at their first school and later founded *Chabad News*.`,
    ],
  },
  {
    object: "albums", era: "Spring 1961", heb: "Shvi'i Shel Pesach 5721", greg: "April 7, 1961",
    title: "A visitor in pointy shoes",
    body: [
      `Four months after the wedding, on the *Shvi'i Shel Pesach* walk to Williamsburg, he fell into step with a Jewish businessman from Brazil wearing pointy shoes. They walked together, and he brought the visitor home for a Yom Tov meal.`,
      `The guest asked whether the young couple would move to Brazil. After Yom Tov, Rabbi Alpern wrote to the Rebbe, and the answer was yes.`,
      `The Rebbe also advised the visitor to adopt a daughter. Instead the couple unexpectedly had a son, who grew up to become a *shliach* himself and later brought his father to the *Kinus HaShluchim*.`,
    ],
  },
  {
    object: "videos", era: "July 1961", heb: "2–7 Av 5721", greg: "July 15–20, 1961",
    title: "The blinds at 770",
    body: [
      `On Shabbos, 2 Av 5721, the Rebbe spoke at a *farbrengen* about the purpose of travelling to a distant *shlichus*.`,
      `On Sunday the Alperns stopped outside 770 on their way to the airport. Departing from his custom, the Rebbe kept his office blinds closed. Their Belgian flight was then held for 48 hours with a burned-out engine.`,
      `On Tuesday, 5 Av, they stopped at 770 a second time. This time the Rebbe opened the blinds. They landed in Rio de Janeiro on Thursday, 7 Av: July 20, 1961.`,
    ],
    more: "Rabbi Alpern tells this story himself in JEM's *The Missing Farewell*.",
  },
  {
    object: "letters", era: "1961–1964", heb: "5721–5724", greg: "1961–1964",
    title: "Rio, without a telephone",
    body: [
      `In Rio de Janeiro he became principal of a small Jewish school and rabbi of its small shul, while Esther taught in the school. Brazil then had two *Anash* families. The Rebbe told him to work with them whenever both acted together, and to keep apart if either acted alone.`,
      `For their first five years in Brazil the couple had no telephone at home. Every Sunday morning a written report went by post to 770; letters came back every two or three weeks.`,
    ],
  },
  {
    object: "family", era: "c. 1963", heb: "c. 5724", greg: "c. 1963–64",
    title: "Four cities",
    body: [
      `Almost three years into the marriage there were still no children, and a prominent doctor in Rio told them they never would. He suggested adoption. Esther flew to New York for the Rebbe's *bracha*, carrying a letter from the doctor.`,
      `The Rebbe read the letter, folded it and put it away. Then he told her to collect plane tickets from the Merkos office and speak to groups of Jewish women in four cities. She spoke in four cities in New England and returned to Brazil. Their first child was born nine months later; in all they had four: Yossi, Michael, Sarah and Chana.`,
    ],
    quote: { en: "Our bracha, evidently, was vested in those four cities." },
    more: "Rabbi Alpern, in *A Chassidisher Derher*, Elul 5779.",
  },
  {
    object: "album-2", era: "1964–1973", heb: "5724–5733", greg: "c. 1964–1973",
    title: "São Paulo, in Portuguese",
    body: [
      `About two and a half years after they arrived, the Rebbe told them to move to São Paulo. There he taught, and in time became principal of the city's largest religious day school.`,
      `On the Rebbe's advice he moved *cheder* Gemara lessons from Yiddish to Portuguese, with immediate success. In Brazil he also became friends with Rabbi Chaim Binjamini, a fellow pioneer of yeshiva education.`,
    ],
  },
  {
    object: "blessings", era: "1973", heb: "2 Kislev 5734", greg: "November 27, 1973",
    title: "A house of their own",
    body: [
      `After ten years in São Paulo's schools, on November 27, 1973, the Alperns acquired the first house of Beit Chabad do Brasil. That year Esther launched *Chabad News*, which she edited until 2002. On Tuesday nights his classes drew hundreds of young people, later split into smaller groups so each could be mentored personally.`,
      `Soon afterwards, at a Shabbos *farbrengen* in 770, the Rebbe handed him a bottle of *mashke*:`,
    ],
    quote: { yi: "Far dem mosad, far di shtot, un far di medinah.", en: "For the institution, for the city, and for the country." },
  },
  {
    object: "building", era: "1974–1979", heb: "5734–5739", greg: "1974–1979",
    title: "A 770 in São Paulo",
    body: [
      `The São Paulo headquarters was formally opened in 1974. In 1976 a community member came forward to fund a new synagogue building, a story he tells in JEM's *Someone's Praying for Him*. That year the City Council named him a *Cidadão Paulistano*, an honorary citizen of São Paulo, presented at City Hall on 2 Nissan 5737 (March 21, 1977).`,
      `In 5739 (1979) Beit Chabad Central was inaugurated at Rua Dr. Melo Alves 580 in Cerqueira César, in a building modelled on 770 Eastern Parkway, with daily *Nusach Ari* prayers, a *beis midrash*, a library and a publications centre.`,
    ],
  },
  {
    object: "tanyas", era: "1984", heb: "3 Shevat – 13 Adar I 5744", greg: "January 7 – February 16, 1984",
    title: "One hundred Tanyas",
    body: [
      `At the *farbrengen* of 3 Shevat 5744, he pledged to print the Tanya across Brazil and raised the goal from 83 cities to 100. The Rebbe gave $2,040: twenty dollars for each city and forty more toward the presses.`,
      `Two crews took the printing from town to town, finishing in 33 days. On 13 Adar I, in *Gan Eden Hatachton*, he presented the Rebbe with 100 leather-bound Tanyas set into an acrylic case shaped like the map of Brazil, and received 100 crisp dollars in return.`,
    ],
  },
  {
    object: "antarctica", era: "1984", heb: "5744", greg: "1984",
    title: "To the bottom of the earth",
    body: [
      `That same year a press was shipped, through an Israeli-born architect living in Brazil, to the Brazilian base in Antarctica so the Tanya could be printed there too. An engineer at the base telephoned him at three in the morning to learn the fifth chapter, and the title pages were later corrected to name the Brazilian base.`,
      `Around the same time he travelled to Suriname to lead a communal Bar Mitzvah for seventeen Jews, broadcast on the country's national television.`,
    ],
  },
  {
    object: "felicidade", era: "2001", heb: "Nissan 5761", greg: "April 2001",
    title: "Projeto Felicidade",
    body: [
      `In April 2001 he founded *Projeto Felicidade*, which brings recreation and joy to children with cancer. More than 2,000 children have taken part. *Veja São Paulo* featured it, an art auction at Hebraica raised funds for it, and the São Paulo State Assembly honoured it.`,
      `Mrs. Yael Alpern directs *Projeto Lev*, which visits community elders with song and companionship. In July 2013 Lev published *Memórias do Coração*, a collection of their life stories, for Beit Chabad's 40th anniversary.`,
    ],
  },
  {
    object: "writings", era: "1973–2002", heb: "5 Menachem Av 5762", greg: "July 14, 2002",
    title: "Words in Portuguese",
    body: [
      `From 1973 to 2002 Rebbetzin Esther Alpern edited *Chabad News*. She passed away on 5 Menachem Av 5762 (July 14, 2002); friends and students remembered her as *"A Majestosa Esther"*.`,
      `The presses kept going: *BC News* bulletins, daily Tanya lessons, Portuguese adaptations of *Hayom Yom*, and Rabbi Alpern's own essays on Sinai, Chanukah and Lag BaOmer. One of them is called *Nunca É Tarde Demais*: it is never too late.`,
    ],
  },
  {
    object: "archive", era: "1976–2019", heb: "5736–5780", greg: "1976–2019",
    title: "In the public record",
    body: [
      `São Paulo named him an honorary citizen in 1976. The State of São Paulo awarded him the *Medalha dos Bandeirantes* in 2003, and the State Assembly gave Beit Chabad do Brasil its *Colar de Honra ao Mérito Legislativo* for *Projeto Felicidade*. He joined Latin American Jewish Congress leaders received by President Lula.`,
      `In 2019 the publicist Nizan Guanaes wrote about him in *Folha de S.Paulo*, calling him a great *empreendedor da fé*, an entrepreneur of faith:`,
    ],
    quote: { pt: "O rabino Alpern é baixinho, americano, fofo.", en: "Rabbi Alpern is short, American, endearing." },
  },
  {
    object: null, era: "2026", heb: "1 Elul 5786", greg: "August 14, 2026",
    title: "Ninety",
    body: [
      `On 1 Elul 5786 he turned ninety, sixty-five years after landing in Rio. Chabad centres now reach Curitiba, Belo Horizonte, Porto Alegre, Morumbi and Itaim, and Brazil's regional *Kinus HaShluchim* gathers 85 to 90 *shluchim*.`,
      `In 2009, marking 48 years of *shlichus*, he put it simply:`,
    ],
    quote: { en: "The cup is almost full. We just need to add a few drops." },
  },
];

export const albums = {
  albums: {
    title: "His Story",
    sub: "From Dokshitz to São Paulo",
    color: "burgundy",
    spreads: [
      { era: "1936–1939", title: "Dokshitz roots", photo: null, text: `Born 1 Elul 5696 (August 19, 1936) in Dokshitz, an only child in a Chabad home going back generations.` },
      { era: "WWII – c. 1947", title: "Escape to America", photo: null, text: `A miraculous wartime escape to the United States. Hosted by Reb Yochanan Gordon of Dokshitz; his father serves as *rov* and *shochet* in Cincinnati.` },
      { era: "c. 1947–1949", title: "Worcester and the Rebbe's call", photo: null, text: `His father takes the rabbinic post at Bnei Yaakov Nusach Ari in Worcester. Before his mother's surgery the Rebbe calls the house and asks Shabsi to say the Frierdiker Rebbe's *kapitel Tehillim*.` },
      { era: "c. 1949", title: "Bedford and Dean", photo: null, text: `He enters Tomchei Tmimim at Bedford and Dean before his Bar Mitzvah. In *yechidus* with the Frierdiker Rebbe, Reb Elye Simpson repeats the *bracha*; a Bar Mitzvah letter follows, signed with a printed *Yud*.` },
      { era: "1950–1960", title: "Crown Heights and 770", photo: null, text: `His parents move to Crown Heights. In 5715 he goes up to 770. Short birthday *yechidusen* each Elul, the *Hayom Yom* answer, and the Rebbe's concern at his tonsil surgery.` },
      { era: "1950s", title: "Kos shel bracha", photo: null, text: `After two months of headaches, a blessing at *kos shel bracha* on *Acharon Shel Pesach*. The headaches end, and so does his need for glasses outdoors.` },
      { era: "17 Kislev 5721", title: "Shabsi and Esther", photo: "wedding", text: `He marries Esther Kazen (December 6, 1960), eldest daughter of Rabbi Shlomo Shneur Zalman and Mrs. Shula Shifra Kazen.` },
      { era: "Spring–summer 1961", title: "Pointy shoes and closed blinds", photo: "missing-farewell", text: `A Brazilian visitor on the *Shvi'i Shel Pesach* walk; the Rebbe's yes; the 2 Av *farbrengen*; blinds closed on Sunday, opened on Tuesday.` },
      { era: "7 Av 5721", title: "Arrival in Rio", photo: "early-speech", text: `They land on July 20, 1961. He leads a small school and shul while Esther teaches. For five years, no telephone: a report to 770 every Sunday.` },
      { era: "c. 1964–1973", title: "São Paulo", photo: null, text: `The move to São Paulo. Principal of the city's largest religious day school; Gemara taught in Portuguese instead of Yiddish.` },
      { era: "1973–2019", title: "The mashke and the Kazen family", photo: null, text: `The Rebbe's *mashke*, "for the institution, the city and the country". In 2019 he attends a dedication honouring Rebbetzin Kazen with fellow son-in-law Rabbi Kotlarsky.` },
      { era: "1 Kislev 5748", title: "Before the shluchim of the world", photo: "kinus-5748", text: `At the Kinus Hashluchim in Kislev 5748 (November 1987), Rabbi Alpern addresses the gathering of the Rebbe's emissaries, beneath a banner welcoming the First International Conference of Shluchim.` },
      { era: "11 Nissan 5749", title: "Sundays at 770", photo: "dollars-5749", text: `On the Rebbe's eighty-seventh birthday, a Sunday, Rabbi Alpern stands before the Rebbe at the weekly distribution of dollars. JEM's archive holds photographs of him, Rebbetzin Esther and all four children with the Rebbe between 5749 and 5752; they are gathered beside the Rebbe's photograph on the study wall.` },
      { era: "Yud Shevat 5750", title: "A Tanya from the Rebbe", photo: "rebbe", text: `On 10 Shevat 5750 (February 5, 1990), forty years after the Rebbe's leadership began, Rabbi Alpern receives a Tanya from the Rebbe's hand. Six years earlier he had brought the Rebbe a hundred of them.` },
      { era: "5 Menachem Av 5762", title: "A Majestosa Esther", photo: "esther-5750", text: `Rebbetzin Esther Alpern, founder and editor of *Chabad News* (1973–2002), remembered by her students and friends.` },
      { era: "2010s–2020s", title: "Mrs. Yael Alpern and Projeto Lev", photo: "yael", text: `Mrs. Yael Alpern directs *Projeto Lev*, bringing song and visits to community elders, and the anthology *Memórias do Coração*.` },
      { era: "1936–2026", title: "Ninety years", photo: "office", text: `Ninety years of life and sixty-five in Brazil. In *Folha de S.Paulo*, Nizan Guanaes calls him an *empreendedor da fé*.` },
    ],
  },
  family: {
    title: "The Alpern Family",
    sub: "Parents, children and the generations after",
    color: "green",
    spreads: [
      { era: "Dokshitz · 1936", title: "An only child", photo: null, todo: "A photograph of his parents", text: `Shabsi was born to Rabbi Menachem Mendel Alperin and Mrs. Musia Alperin, their only child. His father, born in Krivitch in 5670 (1910), came from a family bound to Chabad for generations.` },
      { era: "Cincinnati · Worcester · Crown Heights", title: "His father's pulpits", photo: "haggadah", text: `After the escape to America his father served as *rov* and *shochet* in Cincinnati, then at Bnei Yaakov Nusach Ari in Worcester, and for more than twenty years as rabbi of Chevra Shas in Crown Heights. In the *sheimos* box of that shul the young Shabsi found a Haggadah, *Tzuf Amarim*, carrying a *haskama* by the Rebbe's father. Rabbi Menachem Mendel Alperin passed away in 5764 (2004) and is buried on Har HaZeisim.` },
      { era: "Cleveland", title: "The Kazen family", photo: null, todo: "Rabbi and Rebbetzin Kazen", text: `Minia Esther was the eldest daughter of Rabbi Shneur Zalman and Rebbetzin Shula Shifra Kazen, the Rebbe's *shluchim* in Cleveland. She had five sisters, Devorah, Henya, Bluma, Rivka and Rochel, and a brother, Rabbi Yosef Yitzchak Kazen, who would pioneer Chabad on the internet. Rabbi Moshe Kotlarsky and Rabbi Yossy Goldman became his brothers-in-law.` },
      { era: "Crown Heights · 1950s", title: "Letters from Rebbetzin Chana", photo: null, todo: "Esther in her youth", text: `As a young woman Esther helped look after the Rebbe's mother, Rebbetzin Chana, and through her Shabsi came to visit too. After the couple left for Brazil, two letters arrived from Rebbetzin Chana in her own handwriting.` },
      { era: "17 Kislev 5721", title: "The wedding", photo: "wedding", text: `Shabsi and Esther married on December 6, 1960. A home film of their Sheva Brachos survives; the photograph on the wall of his study is a frame from it.` },
      { era: "Rio de Janeiro · 1961", title: "A first home, far away", photo: null, todo: "Their first home in Rio", text: `Seven months after the wedding they landed in Rio. The salary was $250 a month, and some weeks there was not enough for the Shabbos meals. Esther taught in the school he led. For five years there was no telephone at home, only letters.` },
      { era: "c. 5724 · c. 1963", title: "Four cities", photo: null, todo: "Esther Alpern", text: `After almost three years without children, a doctor in Rio told them adoption was the only way. Esther flew to the Rebbe with the doctor's letter. The Rebbe read it, folded it, and sent her instead to speak to Jewish women in four cities in New England. Their first child was born nine months later. "Our *bracha*," Rabbi Alpern said, "was vested in those four cities."` },
      { era: "São Paulo", title: "Four children", photo: "siblings-5751", text: `Rabbi Yossi (Yosef Yitzchak) Alpern, *shliach* at Beit Chabad do Brasil, who would one day print the Tanya on a Communist press in Havana. Rabbi Michael Alpern, of Kfar Chabad. Mrs. Sarah Steinmetz and her husband, Rabbi Avraham Steinmetz, teachers at Beit Chabad Central. Mrs. Chana Slonim and her husband, Rabbi Zalman Slonim, who lead Beit Chabad Perdizes in São Paulo.` },
      { era: "16 Shevat 5750", title: "One Sunday in 770", photo: "chana-5750", text: `On Sunday, 16 Shevat 5750 (February 11, 1990), JEM's photographer caught three of the family in the Rebbe's line: Rebbetzin Esther, Sarah and Chana, seen here. Between 5749 and 5752 the archive recorded Rabbi Alpern, his wife and all four children with the Rebbe; the photographs are gathered beside the Rebbe's portrait on the study wall.` },
      { era: "The next generations", title: "Shlichus, carried on", photo: null, todo: "Grandchildren and great-grandchildren", text: `For years, the birth announcements in Beit Chabad's bulletin named Rabbi Shabsi and Yael Alpern among the proud grandparents, and by 2016 there were great-grandchildren. Much of the family lives and works in São Paulo, within walking distance of the shul he built.` },
      { era: "5 Menachem Av 5762", title: "A Majestosa Esther", photo: "esther-5750", text: `Rebbetzin Esther Alpern passed away at dawn on Sunday, July 14, 2002, active to the end, after more than four decades in Brazil. She taught at Escola Beit Chinuch, gave a weekly Shabbos class for women, led Neshei uBnos Chabad and edited *Chabad News* from its first issue. The Colel Esther Alpern and the Mina Esther Judaic Library at Chabad of Kansas City carry her name.` },
      { era: "Today", title: "Mrs. Yael Alpern", photo: "yael", text: `Mrs. Yael Tavlin Alpern founded *Projeto Lev* in 2006. Its volunteers make weekly visits to elderly and homebound members of the community, and its anthology *Memórias do Coração* preserves their stories.` },
      { era: "Cleveland · May 26, 2019", title: "Honouring Rebbetzin Kazen", photo: null, todo: "The Torah dedication in Cleveland", text: `Rebbetzin Shula Kazen passed away in March 2019, at 96. At her memorial and Torah dedication in Cleveland that May, Rabbi Alpern was the guest speaker; his brother-in-law Rabbi Moshe Kotlarsky was master of ceremonies.` },
      { era: "5771 · 5776", title: "Fifty years, and eighty", photo: null, todo: "The jubilee dinner", text: `In 5771 (2011) a gala dinner in Brazil marked fifty years of his *shlichus*. For his eightieth birthday the *shluchim* of São Paulo gathered for a *farbrengen* with Rabbi Moshe Kotlarsky.` },
      { era: "1 Elul 5786", title: "Ninety", photo: null, todo: "The ninetieth birthday", text: `His ninetieth birthday: sixty-five years in Brazil, with children, grandchildren and great-grandchildren carrying the work forward.` },
    ],
  },
  "album-2": {
    title: "Beit Chabad Central",
    sub: "Beit Chabad do Brasil · since 1973",
    color: "navy",
    spreads: [
      { era: "1961–1963", title: "A foothold in Rio", photo: "early-speech", text: `Following the Rebbe's guidance toward Rio's two *Anash* families while reviving the local school and shul.` },
      { era: "1964–1973", title: "Ten years in the classroom", photo: "meeting", text: `A decade as teacher and principal in São Paulo before opening an independent Chabad centre.` },
      { era: "27 November 1973", title: "The first house", photo: null, text: `Beit Chabad do Brasil acquires its first house. *Chabad News* begins. The Rebbe's *mashke* blessing follows. (Rabbi Alpern tells the story in *Histórias com o Rebe*, episode 4.)` },
      { era: "1974", title: "Tuesday nights", photo: "speaking", text: `Tuesday night classes draw hundreds of young people, divided into groups for personal mentoring. The headquarters is formally opened in 1974.` },
      { era: "1976–1977", title: "Cidadão Paulistano", photo: "city-hall", text: `The City Council's *Decreto Legislativo nº 22* of 1976 makes him an honorary citizen; the title is presented at City Hall on 2 Nissan 5737 (March 21, 1977).` },
      { era: "1976–1979", title: "Building the 770", photo: "facade", text: `A supporter funds a new synagogue in 1976. In 5739 (1979) the 770-styled Beit Chabad Central opens.` },
      { era: "Rua Dr. Melo Alves 580", title: "The sanctuary", photo: "sanctuary", text: `Daily *Nusach Ari* prayers, a *beis midrash*, a library and a publications centre in Cerqueira César.` },
      { era: "Shevat–Adar I 5744", title: "100 Tanyas in 33 days", photo: "tanyas", text: `The pledge grows from 83 cities to 100. The Rebbe gives $2,040. Two crews print across Brazil, and on 13 Adar I the Tanyas are presented in an acrylic map of Brazil.` },
      { era: "1984", title: "The Antarctica Tanya", photo: null, text: `A press reaches the Brazilian base in Antarctica. An engineer calls at 3 a.m. to learn chapter five; the title pages are corrected to name the base.` },
      { era: "c. 5744", title: "Suriname on television", photo: "suriname", text: `A communal Bar Mitzvah for 17 Jews in Suriname, broadcast on national television.` },
      { era: "Across Brazil", title: "Kinus HaShluchim", photo: "curitiba", text: `Chabad centres in Curitiba, Belo Horizonte, Porto Alegre, Morumbi and Itaim; 85 to 90 *shluchim* at the regional *Kinus*.` },
      { era: "April 2001", title: "Projeto Felicidade", photo: "felicidade", text: `Recreation and joy for more than 2,000 children with cancer, featured in *Veja São Paulo*, supported by a Hebraica auction and honoured by the State Assembly.` },
      { era: "2000s–today", title: "Honours", photo: "ceremony", text: `The *Medalha dos Bandeirantes*, the Assembly's *Colar de Honra*, and a delegation received by President Lula. In *Morashá* he speaks about vocational care for young people.` },
      { era: "2013–2026", title: "Forty years and counting", photo: "rua-chabad", text: `Beit Chabad's 40th anniversary on November 27, 2013, and studies of Brazilian Chabad at USP and PUC Minas.` },
    ],
  },
};

export const stops = [
  { id: "dokshitz", name: "Dokshitz", lon: 27.77, lat: 54.9, years: "1936 – c. 1939", text: "Born 1 Elul 5696 in a Chassidic town near the pre-war Poland–Belarus border." },
  { id: "cincinnati", name: "Cincinnati, Ohio", lon: -84.5, lat: 39.1, years: "1940s", text: "After the escape, his father serves as rov and shochet." },
  { id: "worcester", name: "Worcester, Massachusetts", lon: -71.8, lat: 42.26, years: "c. 1947–1950", text: "Bnei Yaakov Nusach Ari; the Rebbe's telephone call." },
  { id: "brooklyn", name: "Brooklyn · 770", lon: -73.94, lat: 40.67, years: "1949–1961", text: "Bedford and Dean, Crown Heights, then 770 Eastern Parkway." },
  { id: "rio", name: "Rio de Janeiro", lon: -43.2, lat: -22.9, years: "1961 – c. 1964", text: "Arrival on 7 Av 5721; a small school and shul." },
  { id: "saopaulo", name: "São Paulo", lon: -46.63, lat: -23.55, years: "c. 1964 – today", text: "Beit Chabad do Brasil, from 1973." },
  { id: "suriname", name: "Suriname", lon: -55.2, lat: 5.85, years: "c. 1984", text: "A televised Bar Mitzvah for seventeen Jews." },
  { id: "antarctica", name: "Antarctica", lon: -58.4, lat: -62.1, years: "1984", text: "The Tanya printed at the Brazilian base." },
];

export const encounters = [
  { when: "c. 1949", what: "*Yechidus* with the Frierdiker Rebbe. Reb Elye Simpson repeats the *bracha* aloud." },
  { when: "Elul 5709", what: "A Bar Mitzvah letter from the Frierdiker Rebbe, the signature opening with a printed *Yud*." },
  { when: "Worcester", what: "The Rebbe telephones before his mother's operation: say the Frierdiker Rebbe's *kapitel Tehillim*." },
  { when: "c. 1953", what: "Tonsil surgery at seventeen. The Rebbe asks his mother to call as soon as it is over." },
  { when: "Every Elul", what: "A birthday *yechidus* of two or three minutes; once, the inner meaning of *Maseches Gittin*." },
  { when: "Youth", what: "Asked how to reach a modern congregant: \"When one plows and sows, it grows.\" (*Hayom Yom*)" },
  { when: "Acharon Shel Pesach", what: "A blessing at *kos shel bracha*. The headaches go, and with them the glasses." },
  { when: "Pesach 5721", what: "A letter about moving to Brazil, and the Rebbe's approval." },
  { when: "3 & 5 Av 5721", what: "The office blinds at 770: closed on Sunday, opened on Tuesday." },
  { when: "1961–1966", what: "A report from Rio every Sunday; an answer every two or three weeks." },
  { when: "c. 1964", what: "Move to São Paulo. Teach Gemara in Portuguese." },
  { when: "13 Av 5726", what: "The Rebbe's response to his report (July 30, 1966), recalled in his 2010 *My Encounter* interview." },
  { when: "1973", what: "A bottle of *mashke*: \"For the institution, for the city, and for the country.\"" },
  { when: "5738–5739", what: "A *ma'aneh* about Petrópolis students teaching at São Paulo's new *Beis HaMidrash*." },
  { when: "3 Shevat 5744", what: "$2,040 toward a Tanya in 100 cities." },
  { when: "13 Adar I 5744", what: "The 100 Tanyas presented; 100 crisp dollars in return." },
];

export const stories = {
  barmitzvah: {
    title: "A letter for his Bar Mitzvah",
    meta: "In the top left drawer · Elul 5709 · 1949",
    body: [
      `Before his Bar Mitzvah, a few months before the Frierdiker Rebbe's passing, the boy from Worcester had a *yechidus* with the Frierdiker Rebbe. It was the only time he saw him. The Rebbe's speech was hard to follow, so his secretary, Reb Elye Simpson, repeated the *bracha* aloud.`,
      `A *mazal tov* letter followed. The Frierdiker Rebbe signed it, as he did throughout that last year, with a printed letter *Yud* at the start of his name.`,
    ],
    links: [{ label: "A Chassidisher Derher, Elul 5779", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" }],
  },
  chana: {
    title: "Letters from Rebbetzin Chana",
    meta: "In the middle left drawer",
    body: [
      `As a young woman in Crown Heights, Esther Kazen helped look after the Rebbe's mother, Rebbetzin Chana. Through her, Shabsi came to visit Rebbetzin Chana as well.`,
      `After the young couple left for Brazil in 1961, two letters arrived from Rebbetzin Chana, written in her own hand.`,
    ],
    links: [{ label: "A Chassidisher Derher, Elul 5779", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" }],
  },
  dollars: {
    title: "One hundred crisp dollars",
    meta: "In the top right drawer · 13 Adar I 5744 · February 16, 1984",
    body: [
      `Early on Thursday morning, 13 Adar I, he landed in New York with the hundred Tanyas printed across Brazil. As the Rebbe left the Torah reading, Rabbi Alpern and the others involved in the printing stood in the Rebbe's anteroom and presented them.`,
      `The Rebbe was very pleased. He gave one hundred crisp dollar bills toward the printing, asked whether they would stay for Shabbos, and said there would be a *farbrengen*.`,
    ],
    links: [{ label: "A Chassidisher Derher, Elul 5779", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" }],
    see: ["rebbe-photos", "Years later: the family at the Rebbe's Sunday dollars, in photographs"],
  },
  stamps: {
    title: "Urgent mail",
    meta: "In the middle right drawer",
    body: [
      `For his first five years in Brazil there was no telephone, and an airmail letter took days. So Rabbi Alpern kept a supply of United States stamps in his desk.`,
      `When a letter to the Rebbe could not wait, he drove to the airport, found a Jewish traveller bound for New York, and asked him to drop it in a mailbox on arrival. The Rebbe had it the next day.`,
    ],
    links: [{ label: "A Chassidisher Derher, Elul 5779", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" }],
  },
  yael: {
    title: "Mrs. Yael Alpern",
    meta: "The photograph on his desk",
    photo: "yael",
    body: [
      `Mrs. Yael Tavlin Alpern founded *Projeto Lev* in 2006. Its volunteers make weekly visits to elderly and homebound members of the community, bringing music, conversation and company.`,
      `In July 2013 *Projeto Lev* published *Memórias do Coração*, a book of the life stories of the people it visits, with a preface by Mrs. Alpern. It marked the 40th anniversary of Beit Chabad do Brasil.`,
      `Birth announcements in Beit Chabad's bulletin regularly name Rabbi Shabsi and Yael Alpern among the proud grandparents.`,
    ],
    links: [{ label: "Projeto Lev", url: "https://lev.org.br/lev_home.php" }],
  },
  wedding: {
    title: "Sheva Brachos, 1960",
    meta: "17 Kislev 5721 · December 6, 1960",
    photo: "wedding",
    body: [
      `Shabsi Alpern married Esther Kazen on 17 Kislev 5721. She was the eldest daughter of Rabbi Shlomo Shneur Zalman and Mrs. Shula Shifra Kazen.`,
      `The frame on the wall holds a still from a home film of their Sheva Brachos, at two minutes and fifty-eight seconds. Seven months later they were in Rio.`,
    ],
    links: [{ label: "Watch the film from 2:58", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA&t=178s" }],
  },
  letters: {
    title: "Five years without a phone",
    meta: "Rio de Janeiro · 1961–1966",
    body: [
      `For the first five years in Brazil there was no telephone at home. Every Sunday morning Rabbi Alpern sat down and wrote a report to 770, and every two or three weeks an answer came back by airmail.`,
      `The Rebbe's instructions from those years shaped everything after: work with Brazil's two *Anash* families when they act together, keep apart when either acts alone; move to São Paulo; teach Gemara in Portuguese.`,
      `One answer, dated 13 Av 5726 (July 30, 1966), Rabbi Alpern described decades later in his *My Encounter with the Rebbe* interview.`,
    ],
  },
  blessings: {
    title: "A bottle and a cup",
    meta: "Two blessings, forty years apart",
    body: [
      `The cup recalls *Acharon Shel Pesach* in his yeshiva years. After two months of headaches he received an intense blessing at *kos shel bracha*. The headaches stopped at once, and he no longer felt he needed the glasses he had worn outdoors.`,
      `The bottle recalls 1973, soon after Beit Chabad do Brasil acquired its first house. At a Shabbos *farbrengen* the Rebbe handed him *mashke* with the words "Far dem mosad, far di shtot, un far di medinah": for the institution, for the city, and for the country.`,
    ],
  },
  building: {
    title: "From a first house to a 770",
    meta: "Rua Dr. Melo Alves 580 · Cerqueira César, São Paulo",
    photo: "facade",
    steps: [
      ["27 Nov 1973", "The first house of Beit Chabad do Brasil (2 Kislev 5734)."],
      ["1974", "The São Paulo headquarters is formally inaugurated."],
      ["1976", "A community member funds a new synagogue building."],
      ["1976–77", "*Cidadão Paulistano*: honorary citizenship, presented at City Hall."],
      ["5739 · 1979", "Beit Chabad Central opens, modelled on 770 Eastern Parkway."],
    ],
    body: [`Each date marks a stage of one project. The founding is counted from the first house in 1973; the 770-styled building came six years later.`],
    links: [{ label: "Histórias com o Rebe, ep. 4: A compra da casa", url: "https://www.youtube.com/watch?v=Qq7k7X1rKq4" }],
  },
  tanyas: {
    title: "One hundred Tanyas in 33 days",
    meta: "Shevat – Adar I 5744 · 1984",
    photo: "tanyas",
    steps: [
      ["Chanukah 5744", "The idea: a Tanya printed in cities across Brazil."],
      ["3 Shevat", "At the farbrengen, the pledge rises from 83 cities to 100."],
      ["$2,040", "The Rebbe's contribution: $20 for each city and $40 toward the presses."],
      ["33 days", "Two crews print across 100 towns."],
      ["13 Adar I", "The 100 leather-bound Tanyas, in an acrylic case shaped like Brazil, presented in Gan Eden Hatachton. 100 crisp dollars in return."],
    ],
    body: [],
    links: [{ label: "Derher · Building a Country, part II", url: "https://anash.org/building-a-country-part-2/" }],
  },
  antarctica: {
    title: "The Tanya at the bottom of the earth",
    meta: "1984 · 5744",
    body: [
      `In 1984 a press was shipped, through an Israeli-born architect living in Brazil, to the Brazilian base in Antarctica. An engineer there telephoned Rabbi Alpern at three in the morning to learn the fifth chapter of the Tanya. The title pages were later reprinted to name the Brazilian base correctly.`,
      `A later polar printing, reported in February 2012 and made by photographer Meir Alfasi, is a separate event nearly three decades on.`,
      `In the same period he flew to Suriname to lead a communal Bar Mitzvah for seventeen Jews. National television broadcast it.`,
    ],
    links: [{ label: "Derher · Building a Country, part II", url: "https://anash.org/building-a-country-part-2/" }],
  },
  felicidade: {
    title: "Compassion in action",
    meta: "Projeto Felicidade · Projeto Lev",
    photo: "felicidade",
    body: [
      `*Projeto Felicidade* was founded by Rabbi Alpern in April 2001 to bring recreation and joy to children with cancer. More than 2,000 children have taken part. *Veja São Paulo* reported on it, a Hebraica art auction directed its proceeds to it, and the São Paulo State Assembly recognised it, awarding Beit Chabad do Brasil its *Colar de Honra ao Mérito Legislativo*.`,
      `*Projeto Lev*, directed by Mrs. Yael Alpern, visits community elders with song and companionship. Its anthology *Memórias do Coração* (July 2013) preserves their life stories and marked Beit Chabad's 40th anniversary.`,
    ],
    links: [
      { label: "Veja São Paulo · Projeto Felicidade", url: "https://vejasp.abril.com.br/cidades/projeto-felicidade-alegria-para-criancas-com-cancer/" },
      { label: "Projeto Lev gallery", url: "https://lev.org.br/galeria.php" },
    ],
  },
};

export const about = {
  facts: [
    ["Born", "1 Elul 5696 · August 19, 1936 · Dokshitz"],
    ["Arrived in Brazil", "7 Av 5721 · July 20, 1961 · Rio de Janeiro"],
    ["Founded", "Beit Chabad do Brasil · November 27, 1973"],
    ["Synagogue", "Beit Chabad Central, Rua Dr. Melo Alves 580 · opened 5739 (1979)"],
    ["Also founded", "Projeto Felicidade · April 2001"],
    ["Honours", "Cidadão Paulistano (1976) · Medalha dos Bandeirantes (2003)"],
    ["Parents", "Rabbi Menachem Mendel and Mrs. Musia Alperin"],
    ["Family", "Married Esther Kazen *a\"h* in 1960; four children: Rabbi Yossi Alpern, Rabbi Michael Alpern, Mrs. Sarah Steinmetz and Mrs. Chana Slonim · Mrs. Yael Alpern directs Projeto Lev"],
  ],
  body: [
    `He is the director of Beit Chabad do Brasil, whose central synagogue in São Paulo was built to echo 770 Eastern Parkway. His short essays, *Breves Conceitos*, set out the foundations of Jewish life, from Torah as a divine source to Shabbat as an island, and his Portuguese pieces for Shavuot, Chanukah and Lag BaOmer appear on pt.chabad.org.`,
  ],
};

export const publications = [
  { title: "A Base da Moralidade", kind: "Essay · Shavuot", pt: "Neste mês revivemos toda aquela cena no Sinai.", en: "The revelation at Sinai as the lasting anchor of moral responsibility.", url: "https://pt.chabad.org/library/article_cdo/aid/2595408/jewish/A-Base-da-Moralidade.htm" },
  { title: "Cadê o Sinai?", kind: "Essay · Shavuot", pt: "Há um famoso ditado…", en: "How a busy modern person can find, and relive, the personal call of Sinai.", url: "https://pt.chabad.org/library/article_cdo/aid/2603193/jewish/Cad-o-Sinai.htm" },
  { title: "Nunca É Tarde Demais", kind: "Essay · Lag BaOmer", pt: "Os 49 dias entre Pêssach e Shavuot estão intimamente ligados à contagem do Ômer.", en: "The Omer count and Lag BaOmer's lesson that spiritual renewal is never too late.", url: "https://pt.chabad.org/library/article_cdo/aid/3659359/jewish/Nunca-Tarde-Demais.htm" },
  { title: "A Iniciativa do Óleo", kind: "Essay · Chanukah", pt: "Rabino Yossef Karo, o gigante espiritual, faz uma pergunta interessante sobre Chanucá.", en: "Rabbi Yosef Karo's classic question on the oil, and the place of human initiative.", url: "https://pt.chabad.org/library/article_cdo/aid/1711296/jewish/A-Iniciativa-do-leo.htm" },
  { title: "Uma Ponte para o Nosso Tempo", kind: "Essay · Chanukah", pt: "De onde os poucos Macabeus conseguiram tanta força para lutar como leões?", en: "The inner courage of the outnumbered Maccabees as a model for today.", url: "https://pt.chabad.org/library/article_cdo/aid/660372/jewish/Uma-Ponte-para-o-Nosso-Tempo.htm" },
  { title: "Breves Conceitos", kind: "Series · beitchabad.org.br", pt: "Torá: fonte divina. Shabat: uma ilha…", en: "Short pieces on the foundations of Jewish life, such as Torah and Shabbat.", url: "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/3045121/jewish/Breve-Conceitos-Rabino-Alpern.htm" },
  { title: "BC News", kind: "Bulletin · 2011–2016", pt: "Boletim do Beit Chabad do Brasil.", en: "The community bulletin that succeeded *Chabad News*: Projeto Felicidade updates, Hayom Yom adaptations and tributes to Esther Alpern.", url: "https://www.chabad.org.br/BC_News/5773/BCNews_22set.pdf" },
  { title: "Memórias do Coração", kind: "Anthology · July 2013", pt: "Este livro é o primeiro de… 40º aniversário do Beit Chabad.", en: "Projeto Lev's collection of life stories of the elders it visits, prefaced by Yael Alpern.", url: "https://pt.scribd.com/document/746056097/memorias-coracao" },
];

export const periodicals = [
  ["Chabad News", "1973–2002", "Founded and edited by Rebbetzin Esther Alpern."],
  ["BC News", "5772–5776 · 2011–2016", "PDF bulletins of Beit Chabad Central."],
  ["Lições Sobre o Tanya", "Daily", "Portuguese Tanya lessons."],
  ["Hayom Yom", "Portuguese edition", "Adapted excerpts in BC News."],
  ["Princípio Judaico", "chabad.org.br", "Published with acknowledgement to Beit Chabad Central and Rabbi Alpern."],
];

export const honors = [
  { year: "1976", title: "Cidadão Paulistano", by: "Câmara Municipal de São Paulo", note: "Decreto Legislativo nº 22, de 27 de dezembro de 1976. Presented at City Hall on March 21, 1977.", url: "https://www.saopaulo.sp.leg.br/iah/fulltext/decretoslegislativos/DL2276.pdf" },
  { year: "2003", title: "Medalha dos Bandeirantes", by: "State of São Paulo", note: "Decreto nº 48.228, de 10/11/2003.", url: "https://al.sp.gov.br/norma/2562" },
  { year: "", title: "Colar de Honra ao Mérito Legislativo", by: "Assembleia Legislativa (ALESP)", note: "Awarded to Beit Chabad do Brasil for Projeto Felicidade.", url: "https://www.al.sp.gov.br/noticia/?id=392592" },
  { year: "", title: "Tribute to Projeto Felicidade", by: "ALESP", note: "Legislative recognition of the project and its founder.", url: "https://www.al.sp.gov.br/noticia/?id=392511" },
];

export const press = [
  { pub: "Folha de S.Paulo", date: "October 22, 2019", head: "Rabino Alpern: o empreendedor da fé", quote: "E lá vai ele pedindo dinheiro para as suas obras assistenciais.", note: "Nizan Guanaes compares him to Irmã Dulce and praises \"a sua sinagoga feliz\".", url: "https://gersonguelmann.com.br/blog/rabino-shabsi-alpern-o-empreendedor-da-fe/" },
  { pub: "St. Petersburg Times", date: "August 2, 2009", head: "Brazil shliach talks in Florida", quote: "The cup is almost full. We just need to add a few drops.", note: "On the 48th anniversary of his shlichus, by Mindy Rubenstein.", url: "https://collive.com/brazil-shliach-talks-in-miami/" },
  { pub: "A Chassidisher Derher", date: "September 2019", head: "Building a Country, parts I and II", quote: "", note: "The main oral-history profile: Dokshitz, Brooklyn, Rio, São Paulo, the 100 Tanyas, Antarctica and Suriname.", url: "https://anash.org/building-a-country/" },
  { pub: "Veja São Paulo", date: "", head: "Projeto Felicidade: alegria para crianças com câncer", quote: "", note: "More than 2,000 children have taken part since 2001.", url: "https://vejasp.abril.com.br/cidades/projeto-felicidade-alegria-para-criancas-com-cancer/" },
  { pub: "Veja São Paulo · Arte ao Redor", date: "Edition 2660", head: "Hebraica art auction", quote: "", note: "Proceeds directed to Projeto Felicidade.", url: "https://vejasp.abril.com.br/coluna/arte-ao-redor/hebraica-leilao-arte-40-milhoes/" },
  { pub: "Portal do Terceiro Setor", date: "October 1, 2003", head: "Programa diverte crianças com câncer", quote: "", note: "Dates the founding of Projeto Felicidade to April 2001.", url: "https://terceirosetor.org.br/noticias/1666/2003-10-01/programa-diverte-criancas-com-cancer" },
  { pub: "Revista Morashá", date: "", head: "Unibes: solidariedade humana desde 1915", quote: "", note: "Quotes Rabbi Alpern on vocational courses and youth programmes.", url: "https://www.morasha.com.br/hoje-no-brasil/unibes-solidariedade-humana-desde-1915.html" },
  { pub: "COL (Hebrew)", date: "", head: "A shiur that made a shliach", quote: "", note: "How a class by Rabbi Alpern inspired a young man to go on shlichus.", url: "https://col.org.il/news/51060" },
  { pub: "COLlive", date: "November 21, 2008", head: "'Recession is good for shlichus'", quote: "", note: "Workshop at the international Kinus HaShluchim.", url: "https://collive.com/recession-is-good-for-shlichus/" },
];

export const academic = [
  { who: "Ana Lúcia Galinkin", where: "USP thesis", note: "Records that in 1973 Rabbi Shabsi Alpern and his wife Esther were sent to establish Chabad in Brazil, inaugurating the headquarters in 1974.", url: "https://teses.usp.br/teses/disponiveis/8/8132/tde-20260727-093406/publico/Galinkin-AnaLucia.pdf" },
  { who: "Renée Avigdor", where: "USP, 2010", note: "Judeus, sinagogas e rabinos: Orthodox renewal and Beit Chabad's role in São Paulo.", url: "https://teses.usp.br/teses/disponiveis/8/8132/tde-02082010-195320/publico/2010Renee_Avigdor.pdf" },
  { who: "BDAE", where: "Thesis repository", note: "The 1973–1974 founding and Beit Chabad's schools for boys and girls.", url: "https://bdae.org.br/bitstream/123456789/1560/1/tese.pdf" },
  { who: "PUC Minas", where: "Ciências da Religião", note: "Study of Chabad in Brazil.", url: "https://bib.pucminas.br/teses/CienciasDaReligiao_JoseFlavioNogueiraGuimaraes_31812_TextoCompleto.pdf" },
];

export const videos = [
  { title: "Shabsi & Esther Alpern Sheva Brachos", summary: ["A home film from the week of their wedding in 1960, in Crown Heights. Family and friends gather around the young couple at one of the Sheva Brachos meals.", "The photograph that still hangs on the study wall is a frame from this film."], by: "YouTube · Moshe Sasonkin", len: "", text: "Home film of their Sheva Brachos, 1960. The photograph on the study wall is the frame at 2:58.", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA" },
  { title: "The Missing Farewell", summary: ["In 1961, before leaving for Brazil, the young couple waited to take leave of the Rebbe. The blinds of the Rebbe's room stayed closed, and their departure was held back by forty-eight hours.", "When the blinds finally opened, the farewell came, and with it the start of a shlichus that would last more than sixty years."], by: "JEM · My Encounter with the Rebbe", len: "3:34", text: "Leaving Crown Heights in 1961: the blinds closed, the 48-hour delay, the blinds opened.", url: "https://www.chabad.org/therebbe/article_cdo/aid/528318/page/7" },
  { title: "Someone's Praying for Him", summary: ["In 1976 Beit Chabad in São Paulo needed a larger synagogue. A member of the community came forward to fund it, and the story behind his decision is told here."], by: "JEM · Living Torah", len: "", text: "How a community member came forward in 1976 to fund a new synagogue in São Paulo.", url: "https://www.chabad.org/multimedia/video_cdo/aid/523698/page/8" },
  { title: "Histórias com o Rebe, ep. 4: A compra da casa", summary: ["Told in Portuguese: how the first house of Beit Chabad do Brasil was bought, and the remarkable turn of events on the day of the purchase."], by: "YouTube · Beit Chabad Central", len: "", text: "In Portuguese: how the first house of Beit Chabad do Brasil was bought, and the miracle that day.", url: "https://www.youtube.com/watch?v=Qq7k7X1rKq4" },
  { title: "Kinus 5778: Como encarar a vida e o mundo", summary: ["A talk in Portuguese at Brazil's Kinus HaShluchim on how to face life and the world, drawn from the teachings of the Rebbe."], by: "YouTube", len: "", text: "A Portuguese talk by Rabbi Alpern at Brazil's Kinus HaShluchim.", url: "https://www.youtube.com/watch?v=5LyIiG1Z90k" },
  { title: "I Begged the Rebbe to Come to My Wedding", by: "YouTube · Chabad.org", len: "", text: "A first-person story from Chabad.org's channel, listed in the research file.", url: "https://www.youtube.com/watch?v=N0ABQ3sDR1A" },
  { title: "'Recession is good for shlichus'", by: "COLlive", len: "", text: "A 2008 Kinus workshop on fundraising in hard times, with Rabbi Yoseph Y. Zaltzman and Shimon Pepper.", url: "https://collive.com/recession-is-good-for-shlichus/" },
  { title: "Um Minuto de Tanya", by: "Beit Chabad Central", len: "about 1 min each", text: "A short Portuguese video series on the Tanya.", url: "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/3045151/jewish/Um-Minuto-de-Tanya.htm" },
];

export const timeline = [
  ["1 Elul 5696", "Aug 19, 1936", "Born in Dokshitz, an only child in a Chabad family."],
  ["c. 5700", "c. 1939–40", "Escape to the United States; hosted by Reb Yochanan Gordon. His father becomes rov and shochet in Cincinnati."],
  ["c. 5707", "c. 1946–47", "His father takes the post at Bnei Yaakov Nusach Ari, Worcester. The Rebbe calls before his mother's surgery."],
  ["5709–5710", "c. 1949", "Tomchei Tmimim at Bedford and Dean; yechidus with the Frierdiker Rebbe; Bar Mitzvah letter."],
  ["c. 5710", "c. 1950", "The family moves to Crown Heights. Yearly birthday yechidusen begin."],
  ["c. 5713", "c. 1953", "Tonsil surgery at 17; the Rebbe asks to be told when it is over."],
  ["5715", "1954–55", "Goes up to 770. The kos shel bracha blessing ends two months of headaches."],
  ["17 Kislev 5721", "Dec 6, 1960", "Marries Esther Kazen."],
  ["21 Nissan 5721", "Apr 7, 1961", "Meets the Brazilian visitor on the Shvi'i Shel Pesach walk; the Rebbe approves the move."],
  ["2 Av 5721", "Jul 15, 1961", "The Rebbe speaks about distant shlichus at a farbrengen."],
  ["3 Av 5721", "Jul 16, 1961", "The blinds stay closed; the flight is delayed 48 hours."],
  ["5 Av 5721", "Jul 18, 1961", "The blinds open in farewell."],
  ["7 Av 5721", "Jul 20, 1961", "Arrives in Rio de Janeiro."],
  ["c. 5724", "c. 1963–64", "Moves to São Paulo; Gemara in Portuguese. Esther speaks in four New England cities at the Rebbe's request; their first child is born nine months later."],
  ["13 Av 5726", "Jul 30, 1966", "The Rebbe responds to his report."],
  ["2 Kislev 5734", "Nov 27, 1973", "First house of Beit Chabad do Brasil; Chabad News begins; the Rebbe's mashke."],
  ["5734–5735", "1974", "The São Paulo headquarters is inaugurated."],
  ["5736–5737", "1976–77", "A donor funds the new synagogue. Cidadão Paulistano, presented 2 Nissan 5737."],
  ["5739", "1979", "Beit Chabad Central opens at Rua Dr. Melo Alves 580."],
  ["3 Shevat 5744", "Jan 7, 1984", "Pledges a Tanya in 100 cities; the Rebbe gives $2,040."],
  ["13 Adar I 5744", "Feb 16, 1984", "Presents the 100 Tanyas in an acrylic map of Brazil."],
  ["5744", "1984", "Tanya printed at the Brazilian base in Antarctica; televised Bar Mitzvah in Suriname."],
  ["Nissan 5761", "Apr 2001", "Founds Projeto Felicidade."],
  ["5 Menachem Av 5762", "Jul 14, 2002", "Passing of Rebbetzin Esther Alpern."],
  ["5764", "Nov 10, 2003", "Medalha dos Bandeirantes."],
  ["5764", "2004", "Passing of his father, Rabbi Menachem Mendel Alperin, rabbi of Chevra Shas in Crown Heights."],
  ["23 Cheshvan 5769", "Nov 21, 2008", "Speaks at the international Kinus HaShluchim."],
  ["12 Av 5769", "Aug 2, 2009", "Speaks in West Pasco, Florida, on 48 years of shlichus."],
  ["Kislev 5771", "Nov 2010", "Records his My Encounter with the Rebbe interviews for JEM."],
  ["5773–5774", "2013", "Memórias do Coração (July); Beit Chabad's 40th anniversary (Nov 27)."],
  ["5771", "2011", "A gala dinner marks fifty years of shlichus."],
  ["29 Shevat 5775", "Feb 18, 2015", "Addresses 90 rabbis at Brazil's regional Kinus."],
  ["5776–5777", "2016–17", "São Paulo's shluchim farbreng for his eightieth birthday."],
  ["21 Iyar 5779", "May 26, 2019", "Guest speaker at Rebbetzin Shula Kazen's memorial and Torah dedication in Cleveland."],
  ["Elul 5779", "Sep–Oct 2019", "Profiled in Derher; praised by Nizan Guanaes in Folha de S.Paulo."],
  ["1 Elul 5786", "Aug 14, 2026", "Turns ninety: 65 years in Brazil."],
];

export const sources = [
  ["Rabbi Shabsi Halperin and his shlichus to Brazil · A Chassidisher Derher, Elul 5779 (PDF)", "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf"],
  ["שבתי אלפרין · Chabadpedia", "https://chabadpedia.co.il/index.php/%D7%A9%D7%91%D7%AA%D7%99_%D7%90%D7%9C%D7%A4%D7%A8%D7%99%D7%9F"],
  ["מנחם מענדל אלפרין · Chabadpedia", "https://chabadpedia.co.il/wiki/%D7%9E%D7%A0%D7%97%D7%9D_%D7%9E%D7%A2%D7%A0%D7%93%D7%9C_%D7%90%D7%9C%D7%A4%D7%A8%D7%99%D7%9F"],
  ["Uma homenagem a D. Esther Alpern · pt.chabad.org", "https://pt.chabad.org/library/article_cdo/aid/4080016/jewish/Uma-homenagem-a-D-Esther-Alpern.htm"],
  ["Rabbi Zalman Kazen, 92, OBM · COLlive", "https://collive.com/rabbi-zalman-kazen-92-obm/"],
  ["Rebbetzin Shula Kazen, 96, the Queen of Cleveland · Chabad.org", "https://www.chabad.org/news/article_cdo/aid/4336106/jewish/Rebbetzin-Shula-Kazen-96-the-Queen-of-Cleveland.htm"],
  ["Kansas City Chabad turns 40 · CrownHeights.info", "https://crownheights.info/shlichus/29229/kansas-city-chabad-turns-40/"],
  ["Farbrengen for Rabbi Alpern's 80th birthday · COL", "https://col.org.il/news/107836"],
  ["Projeto Lev Visitas", "https://lev.org.br/lev_home.php"],
  ["BC News, July 2012 · Beit Chabad Central", "https://chabad.org.br/BC_News/5772/BCNews_9_julho.pdf"],
  ["Beit Chabad do Brasil staff · Lubavitch.com", "https://www.lubavitch.com/centers/117772"],
  ["Beit Chabad Perdizes · Lubavitch.com", "https://www.lubavitch.com/centers/117786"],
  ["Building a Country, part I · A Chassidisher Derher (Anash.org)", "https://anash.org/building-a-country/"],
  ["Building a Country, part II · A Chassidisher Derher (Anash.org)", "https://anash.org/building-a-country-part-2/"],
  ["Shabsi & Esther Alpern Sheva Brachos · YouTube", "https://www.youtube.com/watch?v=_BUOzm5_-UA"],
  ["My Encounter with the Rebbe · Chabad.org", "https://www.chabad.org/therebbe/article_cdo/aid/528318/page/7"],
  ["Personal Encounters with the Rebbe · Chabad.org", "https://www.chabad.org/multimedia/video_cdo/aid/523698/page/8"],
  ["The Rebbe's Long-Range Blessings · COLlive", "https://collive.com/the-rebbes-long-range-blessings/"],
  ["A Tanya in Every Community · Derher", "https://derher.org/wp-content/uploads/5784-05-7.pdf"],
  ["A Majestosa Esther · pt.chabad.org", "https://pt.chabad.org/library/article_cdo/aid/1905981/jewish/A-Majestosa-Esther.htm"],
  ["Uma homenagem a D. Esther Alpern · pt.chabad.org", "https://pt.chabad.org/library/article_cdo/aid/4080016/jewish/Uma-homenagem-a-D-Esther-Alpern.htm"],
  ["Rebetsin Esther Alpern z\"l, 14 de julho de 2002 · pt.chabad.org", "https://pt.chabad.org/library/article_cdo/aid/1905091/jewish/Rebetsin-Esther-Alpern-zl.htm"],
  ["Rabbi Chaim Binjamini, 98 · Chabad.org", "https://www.chabad.org/news/article_cdo/aid/5303286/jewish/Rabbi-Chaim-Binjamini-98-Pioneered-Yeshivah-Education-in-Brazil.htm"],
  ["Decreto Legislativo nº 22, 1976 · Câmara Municipal de São Paulo", "https://www.saopaulo.sp.leg.br/iah/fulltext/decretoslegislativos/DL2276.pdf"],
  ["Decreto nº 48.228, 2003 · ALESP", "https://al.sp.gov.br/norma/2562"],
  ["Colar de Honra · ALESP", "https://www.al.sp.gov.br/noticia/?id=392592"],
  ["Projeto Felicidade homenageado · ALESP", "https://www.al.sp.gov.br/noticia/?id=392511"],
  ["Rabino Shabsi Alpern, o Empreendedor da Fé · Blog do Guelmann", "https://gersonguelmann.com.br/blog/rabino-shabsi-alpern-o-empreendedor-da-fe/"],
  ["Brazil Shliach Talks in Miami · COLlive", "https://collive.com/brazil-shliach-talks-in-miami/"],
  ["90 Shluchim at Brazil Kinus · COLlive", "https://collive.com/90-shluchim-at-brazil-kinus/"],
  ["Recession is Good for Shlichus · COLlive", "https://collive.com/recession-is-good-for-shlichus/"],
  ["Projeto Felicidade · Veja São Paulo", "https://vejasp.abril.com.br/cidades/projeto-felicidade-alegria-para-criancas-com-cancer/"],
  ["Programa diverte crianças com câncer · Portal do Terceiro Setor", "https://terceirosetor.org.br/noticias/1666/2003-10-01/programa-diverte-criancas-com-cancer"],
  ["Unibes · Revista Morashá", "https://www.morasha.com.br/hoje-no-brasil/unibes-solidariedade-humana-desde-1915.html"],
  ["Memórias do Coração · Scribd", "https://pt.scribd.com/document/746056097/memorias-coracao"],
  ["Projeto Lev · Galeria", "https://lev.org.br/galeria.php"],
  ["Breves Conceitos · Beit Chabad Central", "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/3045121/jewish/Breve-Conceitos-Rabino-Alpern.htm"],
  ["BC News · Beit Chabad Central", "https://www.chabad.org.br/BC_News/5773/BCNews_22set.pdf"],
  ["Histórias com o Rebe, ep. 4 · YouTube", "https://www.youtube.com/watch?v=Qq7k7X1rKq4"],
  ["Kinus 5778 · YouTube", "https://www.youtube.com/watch?v=5LyIiG1Z90k"],
  ["Extreme Judaism: Jewish life in the polar regions · Chabad.org", "https://www.chabad.org/library/article_cdo/aid/7447087/jewish/Extreme-Judaism-12-Facts-About-Jewish-Life-in-the-Polar-Regions.htm"],
  ["Galinkin, A. L. · Teses USP", "https://teses.usp.br/teses/disponiveis/8/8132/tde-20260727-093406/publico/Galinkin-AnaLucia.pdf"],
  ["Avigdor, R. · Judeus, sinagogas e rabinos · Teses USP", "https://teses.usp.br/teses/disponiveis/8/8132/tde-02082010-195320/publico/2010Renee_Avigdor.pdf"],
  ["Beit Chabad Central", "https://www.beitchabad.org.br/"],
];

// Slides the iMac screen cycles through when nothing is selected.
export const screenLoop = [
  ["1936", "Dokshitz"],
  ["1961", "Rio de Janeiro"],
  ["1973", "Beit Chabad do Brasil"],
  ["1979", "Rua Dr. Melo Alves 580"],
  ["1984", "100 Tanyas in 33 days"],
  ["2001", "Projeto Felicidade"],
  ["2026", "Ninety years · 65 in Brazil"],
];

// Hover labels for the objects in the study; the keys are also the page's #links.
export const objects = {
  about: "His study · about Rabbi Alpern",
  albums: "Album · his story",
  family: "Album · the Alpern family",
  "album-2": "Album · Beit Chabad Central",
  videos: "iMac · videos",
  wedding: "On the wall · Sheva Brachos, 1960",
  yael: "Photograph · Mrs. Yael Alpern",
  rebbe: "On the wall · a Tanya from the Rebbe, 5750",
  timeline: "Luach · timeline",
  map: "Map · Dokshitz to São Paulo",
  writings: "Bookcase · writings",
  archive: "Archive tray · press and honours",
  letters: "Airmail · Rio, 1961",
  blessings: "Mashke bottle and kiddush cup",
  building: "Model · Beit Chabad Central",
  tanyas: "100 Tanyas · 1984",
  antarctica: "Telephone and plate · Antarctica",
  felicidade: "Keepsake box · Felicidade and Lev",
  lamp: "Desk lamp · switch on or off",
  pushka: "Tzedakah box · drop in a coin",
  "drawer-l1": "Drawer · open",
  "drawer-l2": "Drawer · open",
  "drawer-l3": "Drawer · files",
  "drawer-r1": "Drawer · open",
  "drawer-r2": "Drawer · open",
  "drawer-r3": "Drawer · files",
  barmitzvah: "Letter · his Bar Mitzvah, 1949",
  cabinet: "File cabinet · press and honours",
  switch: "Light switch · evening",
  pendant: "Ceiling light · evening",
  "files-l": "Hanging files · A to L",
  "files-r": "Hanging files · M to Z",
  chana: "Letters · from Rebbetzin Chana",
  dollars: "Envelope · 100 dollars from the Rebbe",
  stamps: "U.S. stamps · urgent mail",
};

export const files = {
  "files-l": [["Agudas Chabad", "Correspondence with the Rebbe's secretariat", "rebbe"], ["Beit Chabad", "The building and its history", "building"], ["Chabad News", "The periodical, 1973 onward", "writings"], ["Correspondência", "Letters from Rio", "letters"], ["Felicidade", "Projeto Felicidade", "felicidade"], ["Imprensa", "Press and honours", "archive"], ["Kinus", "Talks and films", "videos"], ["Lev", "Projeto Lev", "yael"]],
  "files-r": [["Memórias", "Memórias do Coração", "felicidade"], ["Merkos", "The four cities", "family"], ["Mivtzoim", "The 100 Tanyas", "tanyas"], ["Rio de Janeiro", "The first years", "letters"], ["Shluchim", "The route map", "map"], ["Tanya 5744", "A hundred cities", "tanyas"], ["Yeshiva", "About Rabbi Alpern", "about"], ["Zichronos", "The timeline", "timeline"]],
};

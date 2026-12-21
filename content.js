
// All biographical content for the site lives here.
// Text uses *asterisks* for italics. Photo files go in assets/photos/ — set `src` to the file name to show it.

export const site = {
  name: "Rabbi Shabsi Alpern",
  line: "Born in Dokshitz, 1936 · In Brazil since 1961",
  lede: `In 1961 Shabsi and Esther Alpern arrived in Rio de Janeiro at the request of the Lubavitcher Rebbe. He was twenty-four. Over the next six decades he would teach schoolchildren, train young leaders and bring Jewish books to towns all across Brazil.`,
};

// Every photograph the albums and the study refer to.
// src: a file in assets/photos/ (leave empty until you have the image).
export const photos = {
  wedding: { src: "sheva-brachos-1960.jpg", en: "Shabsi and Esther Alpern at their Sheva Brachos, 1960 (video still at 2:58).", pt: "Shabsi e Esther Alpern em suas Sheva Brachot, 1960.", source: "YouTube · Moshe Sasonkin", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA&t=178s" },
  rebbe: { src: "tanya-from-the-rebbe-5750.jpg", crop: [0.027, 0, 0.032, 0], en: "Rabbi Alpern receives a Tanya from the Rebbe, Yud Shevat 5750.", pt: "O Rabino Alpern recebe um Tanya das mãos do Rebe, Yud Shevat 5750.", source: "Photo: Levi Freidin · JEM (Jewish Educational Media) 236496", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "tanya-rebbe": { src: "tanya-from-the-rebbe-5750.jpg", crop: [0.027, 0, 0.032, 0], en: "Rabbi Alpern receives a Tanya from the Rebbe, Yud Shevat 5750.", pt: "O Rabino Alpern recebe um Tanya das mãos do Rebe, Yud Shevat 5750.", source: "Photo: Levi Freidin · JEM (Jewish Educational Media) 236496", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "early-speech": { src: "speaking-in-brazil-1961.jpg", en: "Speaking at a function in Brazil shortly after his arrival on *shlichus*.", pt: "Discursando no Brasil logo após sua chegada, em 1961.", source: "Library of Agudas Chasidei Chabad · A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  "missing-farewell": { src: "", en: "From *The Missing Farewell*, JEM's *My Encounter with the Rebbe*.", pt: "De *The Missing Farewell*, JEM.", source: "JEM · Living Torah", url: "https://www.chabad.org/therebbe/article_cdo/aid/528318/page/7" },
  esther: { src: "esther-alpern.jpg", tall: true, en: "Rebbetzin Esther Alpern *a\"h* (née Kazen), co-pioneer in Brazil and founder of *Chabad News*.", pt: "Rebbetzin Esther Alpern *a\"h* (Kazen), copioneira no Brasil e fundadora da *Chabad News*.", source: "pt.chabad.org · A Majestosa Esther", url: "https://pt.chabad.org/library/article_cdo/aid/1905981/jewish/A-Majestosa-Esther.htm" },
  together: { src: "walking-together.jpg", tall: true, en: "Rabbi Alpern and a companion, seen from behind, walking arm in arm.", pt: "O Rabino Alpern e um companheiro, vistos de costas, de braços dados.", source: "The framed photograph on the console in his office" },
  yael: { src: "yael-alpern.jpg", en: "His wife, Mrs. Yael Alpern, founder of *Projeto Lev*.", pt: "Sua esposa, a Sra. Yael Alpern, fundadora do Projeto Lev.", source: "Projeto Lev", url: "https://lev.org.br/galeria.php" },
  "lev-visits": { src: "", en: "*Projeto Lev* visiting community elders with song and companionship.", pt: "Projeto Lev animando encontros com idosos da comunidade.", source: "Projeto Lev", url: "https://lev.org.br/galeria.php" },
  kinus: { src: "", en: "With Brazil's *shluchim* and community leaders.", pt: "Ao lado dos *shluchim* e lideranças no Brasil.", source: "COLlive", url: "https://collive.com/90-shluchim-at-brazil-kinus/" },
  facade: { src: "beit-chabad-central.jpg", en: "The building of Beit Chabad Central, modelled after 770.", pt: "O prédio do Beit Chabad Central, inspirado no 770.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  portrait: { src: "rabbi-alpern-portrait.jpg", en: "Rabbi Shabsi Alpern, in a filmed interview.", pt: "Rabino Shabsi Alpern, em uma entrevista filmada.", source: "Interview still · Anash.org with A Chassidisher Derher, 2019" },
  congresso: { src: "congresso-shluchim-2025.jpg", title: "The shluchim of Brazil, March 2025", en: "The shluchim of Brazil at the 17th *Congresso de Shluchim do Rebe*, São Paulo, March 2025. Rabbi Alpern is seated in the front row, fourth from the left.", pt: "Os shluchim do Brasil no 17º Congresso de Shluchim do Rebe, São Paulo, março de 2025. O Rabino Alpern está sentado na primeira fila, o quarto a partir da esquerda.", source: "Photo: Rabbi Pessach Kauffman · Instagram", url: "https://www.instagram.com/p/DGwNcpiRcAd/" },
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
  "rua-chabad": { src: "rua-chabad.jpg", en: "*Rua Chabad*, beneath a sign with the verse *“…e amarás ao teu próximo como a ti mesmo”*: “…and you shall love your neighbour as yourself” (Leviticus 19:18).", pt: "Rua Chabad, sob a placa “…e amarás ao teu próximo como a ti mesmo.” (Levítico 19:18)", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  ceremony: { src: "public-ceremony.jpg", en: "Rabbi Alpern greeting a guest at a public ceremony.", pt: "O Rabino Alpern cumprimenta um convidado em uma cerimônia.", source: "A Chassidisher Derher", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" },
  farbrengen: { src: "", en: "A community *farbrengen* in São Paulo, 2012.", pt: "Um *farbrengen* comunitário em São Paulo, 2012.", source: "COLlive", url: "https://collive.com/community-gathers-with-guest/" },
  "kinus-5748": { src: "kinus-hashluchim-5748.jpg", en: "Rabbi Alpern speaking at the Kinus Hashluchim, beneath a banner welcoming the First International Conference of Shluchim, 1 Kislev 5748 (November 22, 1987).", pt: "O Rabino Alpern discursa no Kinus Hashluchim, sob a faixa do Primeiro Congresso Internacional de Shluchim, 1º de Kislev de 5748.", source: "Photo: Mordechai Baron · JEM (Jewish Educational Media) 147956" },
  "dollars-5749": { src: "rebbe/25083.jpg", en: "Rabbi Alpern receives a dollar from the Rebbe on the Rebbe's birthday, 11 Nissan 5749 (April 16, 1989).", pt: "O Rabino Alpern recebe um dólar do Rebe no aniversário do Rebe, 11 de Nissan de 5749.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 25083" },
  "esther-5750": { src: "rebbe/40547.jpg", en: "Rebbetzin Esther Alpern at the Rebbe's Sunday dollars, 23 Shevat 5750 (February 18, 1990).", pt: "A Rebbetzin Esther Alpern na distribuição de dólares do Rebe, 23 de Shevat de 5750.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 40547" },
  "siblings-5751": { src: "rebbe/68888.jpg", en: "Mrs. Sarah Steinmetz and Rabbi Michael Alpern, two of the four children, at the Rebbe's Sunday dollars, 24 Adar 5751 (March 10, 1991).", pt: "Sarah Steinmetz e Michael Alpern, dois dos quatro filhos, na distribuição de dólares do Rebe, 24 de Adar de 5751.", source: "Photo: Chaim B. Halberstam · JEM (Jewish Educational Media) 68888" },
  "bush-signed": { src: "office/bush-signed.jpg", en: "President George W. Bush with Rabbi Shabsi Alpern in the Oval Office, 25 March 2002, signed by the President.", pt: "O Presidente George W. Bush com o Rabino Shabsi Alpern no Salão Oval, 25 de março de 2002, autografada pelo Presidente.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "oval-office": { src: "office/oval-office.jpg", en: "The delegation of Chabad *shluchim* with President George W. Bush in the Oval Office, 25 March 2002, on the proclamation of Education and Sharing Day for the Rebbe's hundredth birthday.", pt: "A delegação de *shluchim* de Chabad com o Presidente George W. Bush no Salão Oval, 25 de março de 2002.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "card-40": { src: "office/card-40-anos.jpg", en: "\"Aos nossos queridos diretores\": a card from the staff of Beit Chabad Central for its fortieth year.", pt: "\"Aos nossos queridos diretores\": cartão da equipe do Beit Chabad Central pelos seus 40 anos.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-1": { src: "office/letter-1.jpg", en: "Letter of the Rebbe to all participants in the dedication of the new Chabad House in São Paulo.", pt: "Carta do Rebe a todos os participantes da inauguração da nova Casa de Chabad em São Paulo.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-2": { src: "office/letter-2.jpg", en: "A letter of the Rebbe, in Hebrew.", pt: "Uma carta do Rebe, em hebraico.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-3": { src: "office/letter-3.jpg", en: "Letter of the Rebbe to the \"Bar-Mitzvah\" banquet of Beit Chabad of Brazil, dated 15 Av.", pt: "Carta do Rebe ao banquete de \"Bar-Mitsvá\" do Beit Chabad do Brasil, datada de 15 de Av.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-4": { src: "office/letter-4.jpg", en: "A letter of the Rebbe, in Hebrew.", pt: "Uma carta do Rebe, em hebraico.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-5": { src: "office/letter-5.jpg", en: "A letter of the Rebbe, in Hebrew.", pt: "Uma carta do Rebe, em hebraico.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "letter-6": { src: "office/letter-6.jpg", en: "Letter of the Rebbe to the multiple inauguration of the synagogue, mikvah, library and Rua Chabad.", pt: "Carta do Rebe à inauguração múltipla da sinagoga, do micvê, da biblioteca e da Rua Chabad.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "decree-1": { src: "office/decree-1.jpg", en: "A decree of the city of São Paulo naming a public place.", pt: "Decreto da Prefeitura de São Paulo que dispõe sobre denominação de logradouro público.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "decree-2": { src: "office/decree-2.jpg", en: "Decree nº 13.091 of 16 June 1976, naming Rua Chabad in São Paulo.", pt: "Decreto nº 13.091, de 16 de junho de 1976, que denomina a Rua Chabád.", source: "Family collection · Framed in Rabbi Alpern’s study" },
  "decree-3": { src: "office/decree-3.jpg", en: "A decree of the city of São Paulo naming a public place.", pt: "Decreto da Prefeitura de São Paulo que dispõe sobre denominação de logradouro público.", source: "Family collection · Framed in Rabbi Alpern’s study" },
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
    object: "bk-derher", era: "1949–1960", heb: "5709–5720", greg: "1949–1960",
    title: "Bedford and Dean, then 770",
    body: [
      `Shortly before his Bar Mitzvah his parents enrolled him at Yeshivas Tomchei Tmimim at Bedford and Dean in Brooklyn. A year later they moved to Crown Heights, his home until Brazil. In 5715 (1954–55) he went up to the central Lubavitch yeshiva at 770 Eastern Parkway.`,
      `Each year before his 1 Elul birthday he had a short *yechidus* of two or three minutes. In one, while he was learning *Maseches Gittin*, the Rebbe explained the tractate's inner meaning: the Jewish people are considered the wife of the Aibershter (G-d).`,
      `One *Acharon Shel Pesach*, after two months of persistent headaches, he received an intense blessing from the Rebbe at *kos shel bracha*. The headaches stopped at once, and he felt that the glasses he had always worn outdoors were no longer needed.`,
    ],
  },
  {
    object: "esther", era: "1960", heb: "17 Kislev 5721", greg: "December 6, 1960",
    title: "Esther",
    body: [
      `On 17 Kislev 5721, December 6, 1960, he married Esther Kazen, eldest daughter of Rabbi Shlomo Shneur Zalman and Mrs. Shula Shifra Kazen.`,
      `Her portrait hangs in his study, above the sofa. Within eight months of the wedding the couple were on a plane to South America, where Esther taught at their first school and later founded *Chabad News*.`,
    ],
  },
  {
    object: "albums", era: "Spring 1961", heb: "Shvi'i Shel Pesach 5721", greg: "April 7, 1961",
    title: "A visitor in pointy shoes",
    body: [
      `Four months after the wedding, on the *Shvi'i Shel Pesach* walk to Williamsburg, he fell into step with a Jewish businessman from Brazil wearing pointy shoes. They walked together, and he brought the visitor home for a Yom Tov meal.`,
      `The guest asked whether the young couple would move to Brazil. After Yom Tov, Rabbi Alpern wrote to the Rebbe, and the answer was yes.`,
      `The visitor had a question of his own. With the Rebbe’s approval, he and his wife adopted a little Jewish girl. Soon afterward they were expecting a son. Thirty years later Rabbi Alpern met the father at the Kinus in 770. His son, now a shliach, had brought him there.`,
    ],
  },
  {
    object: "videos", era: "July 1961", heb: "2–7 Av 5721", greg: "July 15–20, 1961",
    title: "The blinds at 770",
    body: [
      `On Shabbos, 2 Av 5721, the Rebbe spoke at a *farbrengen* about the purpose of travelling to a distant *shlichus*.`,
      `On their first attempt to leave, the Alperns stopped outside 770 on their way to the airport. Departing from his custom, the Rebbe kept his office blinds closed. Their Belgian flight was then held for 48 hours with a burned-out engine.`,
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
      `A specialist told the Alperns that they could not have children. On a salary of $250 a month, the couple saved enough for Esther to fly to New York with the doctor’s letter.`,
      `The Rebbe read it in silence. He asked her to speak to Jewish women in Worcester, Boston, Springfield and Providence. She did, and after returning to Brazil she became pregnant. Years later Rabbi Alpern spoke about their four children, Yossi, Michael, Sarah and Chana.`,
    ],
    quote: { en: "…which I cannot help but associate with the four cities." },
    more: "Rabbi Alpern, in *A Chassidisher Derher*, Elul 5779.",
  },
  {
    object: "album-2", era: "1964–1973", heb: "5724–5733", greg: "c. 1964–1973",
    title: "São Paulo, in Portuguese",
    body: [
      `About two and a half years after they arrived, the Rebbe told them to move to São Paulo. There he taught, and in time became principal of the city's largest religious day school.`,
      `At the school gate each morning he greeted all four hundred children with a smile. In class, eight-year-olds who spoke only Portuguese were trying to learn Gemara in Yiddish. Following the Rebbe’s advice, he began teaching them in Portuguese. He remembers the most difficult boy in the class becoming its best student.`,
    ],
  },
  {
    object: "blessings", era: "1973", heb: "Chanukah 5734", greg: "December 19, 1973",
    title: "The first Beit Chabad house",
    body: [
      `After ten years in São Paulo's schools, the Alperns opened Beit Chabad do Brasil on the first night of Chanukah, December 19, 1973, in a rented house on Rua Giácomo Garrini. That year Esther launched *Chabad News*, which she edited until 2002. On Tuesday nights his classes drew hundreds of young people, later split into smaller groups so each could be mentored personally.`,
      `Soon afterwards, at a Shabbos *farbrengen* in 770, the Rebbe handed him a bottle of *mashke*:`,
    ],
    quote: { yi: "Far dem mosad, far di shtot, un far di medinah.", en: "For the institution, for the city, and for the country." },
  },
  {
    object: "building", era: "1976–2002", heb: "5736–5762", greg: "1976–2002",
    title: "A 770 in São Paulo",
    body: [
      `In 1976 the benefactor Elie Horn bought the house across the street from the rented one; it is still Beit Chabad's entrance on Rua Chabad. A community member came forward to fund a new synagogue, a story Rabbi Alpern tells in JEM's *Someone's Praying for Him*. That June the city renamed the street Rua Chabad, and in December the City Council named him a *Cidadão Paulistano*, an honorary citizen of São Paulo, presented on 2 Nissan 5737 (March 21, 1977).`,
      `On 1 Nissan 5737 (March 20, 1977) Beit Chabad inaugurated its first headquarters of its own, with a new synagogue, a *mikveh* and a library, and celebrated the street's new name. In 1979 Governor Paulo Maluf inaugurated its house of study. Later Beit Chabad bought number 54, a former embassy, and joined the two houses.`,
      `The building modelled on 770 Eastern Parkway came last. In 1995 Beit Chabad decided it needed more space. The only lot available, on Rua Dr. Melo Alves, backed onto its houses; it was bought with borrowed money, and for a time the work stopped for lack of funds. The building at Rua Dr. Melo Alves 580 was inaugurated on 11 Nissan 5762 (March 24, 2002), the Rebbe's hundredth birthday. It has daily *Nusach Ari* prayers, a *beis midrash*, a library and a publications centre.`,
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
      `That same year a press was shipped, through an Israeli-born architect living in Brazil, to the Brazilian base in Antarctica so the Tanya could be printed there too. A caller at the base telephoned him at three in the morning to learn the fifth chapter, and the title pages were later corrected to name the Brazilian base.`,
      `Around the same time he travelled to Suriname to lead a communal Bar Mitzvah for seventeen Jews, broadcast on the country's national television.`,
    ],
  },
  {
    object: "felicidade", era: "2001", heb: "Nissan 5761", greg: "April 2001",
    title: "Projeto Felicidade",
    body: [
      `In April 2001 he founded *Projeto Felicidade*, which brings recreation and joy to children with cancer. More than 2,000 children have taken part. *Veja São Paulo* featured it, an art auction at Hebraica raised funds for it, and the São Paulo State Assembly honoured it.`,
      `His wife, Mrs. Yael Alpern, founded *Projeto Lev*, which visits community elders with song and companionship. In July 2013 Lev published *Memórias do Coração*, a collection of their life stories, for Beit Chabad's 40th anniversary.`,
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
    quote: { pt: "a sua sinagoga feliz", en: "his happy synagogue" },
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
      { era: "Spring–summer 1961", title: "Pointy shoes and closed blinds", photo: "missing-farewell", text: `A Brazilian visitor on the *Shvi'i Shel Pesach* walk; the Rebbe's yes; the 2 Av *farbrengen*; blinds closed on the first visit, opened on Tuesday.` },
      { era: "7 Av 5721", title: "Arrival in Rio", photo: "early-speech", text: `They land on July 20, 1961. He leads a small school and shul while Esther teaches. For five years, no telephone: a report to 770 every Sunday.` },
      { era: "c. 1964–1973", title: "São Paulo", photo: null, text: `The move to São Paulo. Principal of the city's largest religious day school; Gemara taught in Portuguese instead of Yiddish.` },
      { era: "1973–2019", title: "The mashke and the Kazen family", photo: null, text: `The Rebbe's *mashke*, "for the institution, the city and the country". In 2019 he attends a dedication honouring Rebbetzin Kazen with fellow son-in-law Rabbi Kotlarsky.` },
      { era: "1 Kislev 5748", title: "Before the shluchim of the world", photo: "kinus-5748", text: `At the Kinus Hashluchim in Kislev 5748 (November 1987), Rabbi Alpern addresses the gathering of the Rebbe's emissaries, beneath a banner welcoming the First International Conference of Shluchim.` },
      { era: "11 Nissan 5749", title: "Sundays at 770", photo: "dollars-5749", text: `On the Rebbe's eighty-seventh birthday, a Sunday, Rabbi Alpern stands before the Rebbe at the weekly distribution of dollars. JEM's archive holds photographs of him, Rebbetzin Esther and all four children with the Rebbe between 5749 and 5752; they are gathered beside the Rebbe's photograph on the study wall.` },
      { era: "Yud Shevat 5750", title: "A Tanya from the Rebbe", photo: "rebbe", text: `On 10 Shevat 5750 (February 5, 1990), forty years after the Rebbe's leadership began, Rabbi Alpern receives a Tanya from the Rebbe's hand. Six years earlier he had brought the Rebbe a hundred of them.` },
      { era: "5 Menachem Av 5762", title: "A Majestosa Esther", photo: "esther-5750", text: `Rebbetzin Esther Alpern, founder and editor of *Chabad News* (1973–2002), remembered by her students and friends.` },
      { era: "2010s–2020s", title: "Mrs. Yael Alpern and Projeto Lev", photo: "yael", text: `His wife, Mrs. Yael Alpern, founded *Projeto Lev*, bringing song and visits to community elders, and the anthology *Memórias do Coração*.` },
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
      { era: "Cleveland", title: "The Kazen family", photo: null, todo: "Rabbi and Rebbetzin Kazen", text: `Minia Esther was the eldest daughter of Rabbi Shlomo Shneur Zalman and Rebbetzin Shula Shifra Kazen, the Rebbe's *shluchim* in Cleveland. She had five sisters, Devorah, Henya, Bluma, Rivka and Rochel, and a brother, Rabbi Yosef Yitzchak Kazen, who would pioneer Chabad on the internet. Rabbi Moshe Kotlarsky and Rabbi Yossy Goldman became his brothers-in-law.` },
      { era: "Crown Heights · 1950s", title: "Letters from Rebbetzin Chana", photo: null, todo: "Esther in her youth", text: `As a young woman Esther helped look after the Rebbe's mother, Rebbetzin Chana, and through her Shabsi came to visit too. After the couple left for Brazil, two letters arrived from Rebbetzin Chana in her own handwriting.` },
      { era: "17 Kislev 5721", title: "The wedding", photo: "wedding", text: `Shabsi and Esther married on December 6, 1960. A home film of their Sheva Brachos survives; this photograph is a frame from it.` },
      { era: "Rio de Janeiro · 1961", title: "A first home, far away", photo: null, todo: "Their first home in Rio", text: `Seven months after the wedding they landed in Rio. The salary was $250 a month. Esther taught in the school he led. For five years there was no telephone at home, only letters.` },
      { era: "c. 5724 · c. 1963", title: "Four cities", photo: null, todo: "Esther Alpern", text: `At the Rebbe’s request Esther spoke to Jewish women in Worcester, Boston, Springfield and Providence. After she came home to Brazil, she became pregnant. Rabbi Alpern associates their four children with those four visits.` },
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
      { era: "19 December 1973", title: "The first house", photo: null, text: `On the first night of Chanukah, Beit Chabad do Brasil opens in a rented house on Rua Giácomo Garrini. *Chabad News* begins. The Rebbe's *mashke* blessing follows.` },
      { era: "The 1970s", title: "Tuesday nights", photo: "speaking", text: `Tuesday night classes draw hundreds of young people, divided into groups for personal mentoring.` },
      { era: "1976–1977", title: "Cidadão Paulistano", photo: "city-hall", text: `The City Council's *Decreto Legislativo nº 22* of 1976 makes him an honorary citizen; the title is presented at City Hall on 2 Nissan 5737 (March 21, 1977).` },
      { era: "1976–1979", title: "A house of its own", photo: null, text: `In 1976 a benefactor buys the house across the street, and a supporter funds a new synagogue. Synagogue, *mikveh* and library open on 1 Nissan 5737 (March 20, 1977); in 1979 the governor opens a house of study.` },
      { era: "Shevat–Adar I 5744", title: "100 Tanyas in 33 days", photo: "tanyas", text: `The pledge grows from 83 cities to 100. The Rebbe gives $2,040. Two crews print across Brazil, and on 13 Adar I the Tanyas are presented in an acrylic map of Brazil.` },
      { era: "1984", title: "The Antarctica Tanya", photo: null, text: `A press reaches the Brazilian base in Antarctica. Someone at the base calls at 3 a.m. to learn chapter five; the title pages are corrected to name the base.` },
      { era: "c. 5744", title: "Suriname on television", photo: "suriname", text: `A communal Bar Mitzvah for 17 Jews in Suriname, broadcast on national television.` },
      { era: "Across Brazil", title: "Kinus HaShluchim", photo: "curitiba", text: `Chabad centres in Curitiba, Belo Horizonte, Porto Alegre, Morumbi and Itaim; 85 to 90 *shluchim* at the regional *Kinus*.` },
      { era: "April 2001", title: "Projeto Felicidade", photo: "felicidade", text: `Recreation and joy for more than 2,000 children with cancer, featured in *Veja São Paulo*, supported by a Hebraica auction and honoured by the State Assembly.` },
      { era: "11 Nissan 5762", title: "Building the 770", photo: "facade", text: `On a lot behind the first houses, bought with borrowed money, the 770-styled building opens on March 24, 2002, the Rebbe's hundredth birthday.` },
      { era: "Rua Dr. Melo Alves 580", title: "The sanctuary", photo: "sanctuary", text: `Daily *Nusach Ari* prayers, a *beis midrash*, a library and a publications centre in Cerqueira César.` },
      { era: "2000s–today", title: "Honours", photo: "ceremony", text: `The *Medalha dos Bandeirantes*, the Assembly's *Colar de Honra*, and a delegation received by President Lula. In *Morashá* he speaks about vocational care for young people.` },
      { era: "2013–2026", title: "Forty years and counting", photo: "rua-chabad", text: `Beit Chabad's 40th anniversary on the first night of Chanukah, November 27, 2013, and studies of Brazilian Chabad at USP and PUC Minas.` },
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
  { when: "c. 3 & 5 Av 5721", what: "The office blinds at 770: closed on the first visit, opened on Tuesday." },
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
    meta: "With the airmail envelopes",
    body: [
      `For his first five years in Brazil there was no telephone, and an airmail letter took days. So Rabbi Alpern kept a supply of United States stamps in his desk.`,
      `When a letter to the Rebbe could not wait, he went to the airport, found a Jewish traveller bound for New York, and asked him to drop it in a mailbox on arrival. The Rebbe had it the next day.`,
      `One such letter concerned Angela, an eleven-year-old girl. Her story, and the Rebbe’s question months later, appear in the reading version.`,
    ],
    links: [{ label: "A Chassidisher Derher, Elul 5779", url: "https://derher.org/wp-content/uploads/85-Elul-5779-Rabbi-Shabsi-Halperin-and-his-shlichus-to-Brazil-1.pdf" }],
  },
  yael: {
    title: "Mrs. Yael Alpern",
    meta: "The photograph on his desk",
    photo: "yael",
    body: [
      `His wife, Mrs. Yael Alpern, is the founder of *Projeto Lev*. Its volunteers make weekly visits to elderly and homebound members of the community, bringing music, conversation and company.`,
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
      `A home film of their Sheva Brachos survives; this still is from two minutes and fifty-eight seconds in. Seven months later they were in Rio. The film plays on the iMac on his desk.`,
    ],
    links: [{ label: "Home film, YouTube · Moshe Sasonkin", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA&t=178s" }],
    see: ["videos", "Play the film on the iMac"],
  },
  together: {
    title: "Arm in arm",
    meta: "A small photograph on the console by the door",
    photo: "together",
    body: [
      `Most of the portraits in the study show faces. In this one, taken from behind, Rabbi Alpern has his arm around the man beside him. The other man reaches around his back in return.`,
    ],
  },
  esther: {
    title: "Rebbetzin Esther Alpern",
    meta: "Minia Esther Alpern, née Kazen · passed away 5 Menachem Av 5762",
    photo: "esther",
    body: [
      `Minia Esther was the eldest daughter of Rabbi Shlomo Shneur Zalman and Rebbetzin Shula Shifra Kazen, the Rebbe's *shluchim* in Cleveland. As a young woman in Crown Heights she helped look after the Rebbe's mother, Rebbetzin Chana.`,
      `She married Shabsi Alpern on 17 Kislev 5721 (December 6, 1960), and seven months later they landed in Rio de Janeiro, where she taught in the school he led.`,
      `In São Paulo she taught at Escola Beit Chinuch, gave a weekly Shabbos class for women and led Neshei uBnos Chabad. In 1973 she launched *Chabad News*, and edited it from its first issue until 2002.`,
      `She passed away at dawn on Sunday, 5 Menachem Av 5762 (July 14, 2002), active to the end. Her students and friends remembered her as *"A Majestosa Esther"*.`,
    ],
    links: [{ label: "A Majestosa Esther · pt.chabad.org", url: "https://pt.chabad.org/library/article_cdo/aid/1905981/jewish/A-Majestosa-Esther.htm" }, { label: "Rebetsin Esther Alpern z\"l · pt.chabad.org", url: "https://pt.chabad.org/library/article_cdo/aid/1905091/jewish/Rebetsin-Esther-Alpern-zl.htm" }],
    see: ["wedding", "Their Sheva Brachos, 1960"],
  },
  president: {
    title: "In the Oval Office",
    meta: "Monday, 25 March 2002 · 12 Nissan 5762",
    body: [
      `On Monday, 25 March 2002, ten Chabad *shluchim* met President George W. Bush in the Oval Office, and Rabbi Alpern was among them. The President signed a ceremonial copy of Proclamation 7534, *Education and Sharing Day, U.S.A., 2002*, in honour of the Rebbe's hundredth birthday.`,
      `It was the day after the Rebbe's birthday, 11 Nissan, on which Beit Chabad do Brasil had inaugurated its new headquarters in São Paulo.`,
      `He reached the White House gate at 10:15 for a 10:30 appointment. The Danish prime minister’s arrival delayed the meeting. The visitors presented a book-shaped tzedakah box. The President later signed the photographs. On one he wrote, “To Shabsi Alpern, with best wishes.”`,
      `Rabbi Alpern told the story of the visit in his column *Memórias: Uma visita histórica*, in BC News nº 16 (March 2013).`,
    ],
    links: [{ label: "BC News nº 16, March 2013, pp. 18–19" }, { label: "Weekly Compilation of Presidential Documents, March 2002" }],
  },
  card40: {
    title: "Aos nossos queridos diretores",
    meta: "Beit Chabad Central · forty years",
    photo: "card-40",
    body: [
      `Beneath the two Oval Office photographs hangs a card from the staff of Beit Chabad Central, Rua Dr. Melo Alves 580, addressed to *"our dear directors"*. It marks forty years of Beit Chabad do Brasil, founded in 1973, which puts it around 2013.`,
    ],
    see: ["building", "The model of Beit Chabad Central"],
  },
  award: {
    title: "The Americas",
    meta: "The console",
    body: ["The inscription is illegible in the family photograph. Which honour this award marked remains unknown."],
    see: ["honours", "See the documented honours"],
  },
  pocket: {
    title: "A birthday in Elul",
    meta: "The pocket luach · 5786",
    body: [
      `Rabbi Alpern’s birthday falls on the first day of Elul, the month before Rosh Hashanah. As a young man in Brooklyn he would have a private audience with the Rebbe just before his birthday.`,
      `Once the Rebbe asked what he was learning. It was Gittin, the tractate about divorce. The Rebbe spoke to him about the bond at the heart of those laws, the bond between the Jewish people and G-d.`,
      `The orange *luach* pairs the dates of the Jewish calendar with the civil year. In 5786, Rabbi Alpern celebrated his ninetieth birthday.`,
    ],
  },
  letters: {
    title: "Five years without a phone",
    meta: "Rio and São Paulo · 1961–1966",
    body: [
      `For the first five years in Brazil there was no telephone at home. Every Sunday morning Rabbi Alpern sat down and wrote a report to 770, and every two or three weeks an answer came back by airmail.`,
      `The Rebbe's instructions from those years shaped everything after: work with Brazil's two *Anash* families when they act together, keep apart when either acts alone; move to São Paulo; teach Gemara in Portuguese.`,
      `One answer, dated 13 Av 5726 (July 30, 1966), Rabbi Alpern described decades later in his *My Encounter with the Rebbe* interview.`,
    ],
  },
  blessings: {
    title: "For the whole country",
    meta: "The mashke and kiddush cup",
    body: [
      `When the first Beit Chabad house opened in São Paulo, Rabbi Alpern called Rabbi Hodakov in New York to share the news. He had hoped for a longer reply. He decided to go to Brooklyn for Shabbos.`,
      `At the farbrengen, the Rebbe called him over and handed him a bottle of *mashke*. Rabbi Alpern remembered the words that came with it.`,
      `“Far dem mosad, far di shtot, un far di medinah.” For the institution, for the city, and for the country.`,
    ],
  },
  building: {
    title: "From a first house to a 770",
    meta: "Rua Dr. Melo Alves 580 · Cerqueira César, São Paulo",
    photo: "facade",
    steps: [
      ["19 Dec 1973", "Beit Chabad opens on the first night of Chanukah, in a rented house at Rua Giácomo Garrini 9."],
      ["1976", "Elie Horn buys the house across the street, number 60. The street is renamed Rua Chabad (Decree 13.091, 16 June 1976)."],
      ["20 Mar 1977", "The first headquarters of its own is inaugurated on 1 Nissan 5737: synagogue, *mikveh*, library and the new street name."],
      ["1979", "Governor Paulo Maluf inaugurates the house of study. Later number 54, once an embassy, is bought and the two houses are joined."],
      ["From 1995", "Short of space, Beit Chabad buys the only lot available on Rua Dr. Melo Alves, behind its houses, with borrowed money."],
      ["24 Mar 2002", "The 770-styled building at Rua Dr. Melo Alves 580 is inaugurated on 11 Nissan 5762, the Rebbe's hundredth birthday."],
    ],
    body: [`The properties came one at a time, each a stage of one project. Rabbi Alpern dates the inauguration of the 770-styled building to 11 Nissan 5762; one later caption in *BC News* gives the year as 2000.`],
    links: [{ label: "Histórias com o Rebe, ep. 4: A compra da casa", url: "https://www.youtube.com/watch?v=Qq7k7X1rKq4" }, { label: "Rabbi Alpern, Memórias, BC News nº 8, 10, 12, 15, 16 and 21 (2012–2013)" }],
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
      `In 1984 a press was shipped, through an Israeli-born architect living in Brazil, to the Brazilian base in Antarctica. A caller at the base telephoned Rabbi Alpern at three in the morning to learn the fifth chapter of the Tanya. The title pages were later reprinted to name the Brazilian base correctly.`,
      `Around the same time, Rabbi Alpern flew to Suriname to lead a communal Bar Mitzvah for seventeen Jews. National television broadcast it.`,
    ],
    links: [{ label: "Derher · Building a Country, part II", url: "https://anash.org/building-a-country-part-2/" }],
  },
  felicidade: {
    title: "A week for the family",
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
    ["Founded", "Beit Chabad do Brasil · Chanukah 5734 (December 19, 1973)"],
    ["Synagogue", "Beit Chabad Central, Rua Dr. Melo Alves 580 · building inaugurated 11 Nissan 5762 (March 24, 2002)"],
    ["Also founded", "Projeto Felicidade · April 2001"],
    ["Honours", "Cidadão Paulistano (1976) · Medalha dos Bandeirantes (2003)"],
    ["Parents", "Rabbi Menachem Mendel and Mrs. Musia Alperin"],
    ["Family", "He and his first wife, Rebbetzin Esther Alpern a”h, have four children. Esther passed away in 2002. His wife, Mrs. Yael Alpern, founded Projeto Lev."],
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

// what the bookcase holds, shelf by shelf (a reconstruction: these are the publications, not an inventory of his shelves)
export const shelf = {
  books: [
    ["Beit Chabad do Brasil: Uma Trajetória", "Rabino Shabsi Alpern · Beit Chabad, 2017", "His history of Chabad in Brazil, 256 pages, hardcover. Shown face out on the fourth shelf."],
    ["Manual de Bênçãos", "Beit Chabad do Brasil", "The booklet of blessings (*brachot*) in Portuguese, lying in a stack on the middle shelf."],
    ["Minha Prece", "Editora Chabad", "On the prayers, first a series in *Chabad News*, then a book."],
    ["Princípios Judaicos", "Beit Chabad", "A short guide to the foundations of Jewish life."],
    ["Lições Sobre o Tanya", "Portuguese", "The Tanya, explained lesson by lesson."],
    ["Memórias do Coração", "Projeto Lev, 2013", "Life stories of the elders Projeto Lev visits."],
    ["Breves Conceitos", "Beit Chabad", "Short pieces on Torah, Shabbat and the festivals."],
    ["Tanya", "Hebrew and Portuguese", "Both editions, side by side on the top shelf."],
    ["The seforim", "", "Shas, Likkutei Sichos, Igros Kodesh, the Rambam, Torat Menachem, Chumash, siddur Tehillat Hashem and Hayom Yom."],
  ],
  magazines: [
    ["Chabad News", "1973–2002", "Archive boxes by year on the fourth shelf, a file of the last issues, and a stack on the bottom shelf."],
    ["BC News", "2011–2016", "Beit Chabad Central's bulletin, in a file and a stack."],
    ["Kfar Chabad", "Hebrew weekly", "The Chabad weekly from Israel."],
    ["Beis Moshiach", "English weekly", "From Crown Heights."],
    ["A Chassidisher Derher", "English monthly", "The Elul 5779 issue on top of the stack: it carries the article on his *shlichus* to Brazil."],
  ],
};

// each title on the bookcase, when it is taken down on its own. pub: the publication it can be read as (index in publications)
export const shelfItems = {
  "bk-trajetoria": { meta: "Fourth shelf · face out", title: "Beit Chabad do Brasil: Uma Trajetória", sub: "Rabino Shabsi Alpern · Beit Chabad, 2017",
    body: ["His own account of Chabad's work in Brazil and of Beit Chabad do Brasil, published in 2017. A hardcover of 256 pages.", "It stands face out on a brass stand, with copies beside it and more on the middle shelf."],
    see: ["timeline", "The years the book covers"] },
  "bk-bencaos": { meta: "Middle shelf · lying flat", title: "Manual de Bênçãos", sub: "Beit Chabad do Brasil",
    body: ["The booklet of blessings, the *brachot*, in Portuguese, published by Beit Chabad do Brasil.", "On page 3, the first edition credits Rebbetzin Esther Alpern with the transliteration. Readers could follow the sounds of the Hebrew prayers in Portuguese spelling."],
    see: ["blessings", "The mashke and the cup"] },
  "bk-minhaprece": { meta: "Middle shelf", title: "Minha Prece", sub: "Editora Chabad",
    body: ["On the prayers. It began as a series in *Chabad News* before it became a book."] },
  "bk-principio": { meta: "Middle shelf", title: "Princípios Judaicos", sub: "Beit Chabad",
    body: ["Rabbi Avraham Steinmetz wrote *Princípios Judaicos – Valores & Práticas*. The 2021 edition credits Rabbi Shabsi Alpern with coordinating the book. Its digital edition opens on the title page."] },
  "bk-licoes": { meta: "Middle shelf", title: "Lições Sobre o Tanya", sub: "In Portuguese",
    body: ["Beit Chabad publishes daily lessons on the Tanya in Portuguese."],
    see: ["tanyas", "The 100 Tanyas"] },
  "bk-memorias": { meta: "Middle shelf", title: "Memórias do Coração", sub: "Projeto Lev · July 2013", pub: 7,
    body: ["Projeto Lev's collection of the life stories of the elders its volunteers visit, published for Beit Chabad's 40th anniversary in São Paulo."],
    see: ["felicidade", "Projeto Felicidade and Lev"] },
  "bk-tanya": { meta: "Top shelf", title: "Tanya", sub: "Hebrew and Portuguese",
    body: ["The Tanya, the founding work of Chabad, in the standard Hebrew edition and in Portuguese, side by side. In 5744 (1984) he had it printed in a hundred cities of Brazil in 33 days."],
    see: ["tanyas", "The 100 Tanyas"] },
  "bk-siddur": { meta: "Top shelf", title: "Siddur, Chumash, Hayom Yom", sub: "",
    body: ["The siddur *Tehillat Hashem*, a Chumash, and *Hayom Yom*, the Rebbe's book of a short teaching for every day of the year."] },
  "bk-shas": { meta: "Bottom shelf", title: "Shas", sub: "The Talmud",
    body: ["A set of the Babylonian Talmud, the tallest books in the case, on the bottom shelf where their weight belongs."] },
  "bk-sichos": { meta: "Second shelf", title: "Likkutei Sichos and Igros Kodesh", sub: "",
    body: ["The Rebbe's edited talks, *Likkutei Sichos*, and his collected letters, *Igros Kodesh*. Letters from the Rebbe to Rabbi Alpern are on the wall opposite."],
    see: ["letters", "Letters from Rio"] },
  "bk-rambam": { meta: "Second shelf", title: "The Rambam and Torat Menachem", sub: "",
    body: ["Maimonides' *Mishneh Torah*, studied daily since the Rebbe began the cycle in 1984, and *Torat Menachem*, the Rebbe's talks year by year."] },
  "bk-chabadnews": { meta: "Archive boxes, a file and a stack", title: "Chabad News", sub: "1973–2002",
    body: ["The magazine Beit Chabad published in São Paulo for almost thirty years, founded and edited by Rebbetzin Esther Alpern. The issues are kept by year in the archive boxes, the last ones in a file on the middle shelf."],
    see: ["esther", "The portrait of Rebbetzin Esther"] },
  "bk-bcnews": { meta: "A file and a stack", title: "BC News", sub: "2011–2016", pub: 6,
    body: ["Beit Chabad Central's bulletin, which followed *Chabad News*: Projeto Felicidade updates, adaptations of *Hayom Yom*, and news of the community."] },
  "bk-magazines": { meta: "Magazine files", title: "Beis Moshiach and Kfar Chabad", sub: "Weeklies",
    body: ["*Beis Moshiach*, the English weekly from Crown Heights, and *Kfar Chabad*, the Hebrew weekly from Israel: the magazines a shliach's office receives every week."] },
  "bk-derher": { meta: "Middle shelf · on top of the stack", title: "A Chassidisher Derher", sub: "Elul 5779 · September 2019",
    body: ["The issue on top carries *Building a Country*, the oral-history profile of his shlichus: Dokshitz, Brooklyn, Rio, São Paulo, the 100 Tanyas, Antarctica and Suriname."],
    see: ["map", "The route on the map"] },
  "bk-corr": { meta: "Fourth shelf · binder", title: "Correspondência, 1961–1973", sub: "",
    body: ["The binder for the first years of letters, from Rio and then São Paulo. The letters themselves fill the files under the Rebbe's photograph."],
    see: ["letters", "Letters from Rio"] },
  "bk-tanya5744": { meta: "Fourth shelf · binder", title: "Tanya 5744", sub: "100 cities",
    body: ["The binder for the printing of the Tanya in a hundred cities of Brazil in 5744, in 33 days."],
    see: ["tanyas", "The 100 Tanyas"] },
  "bk-felicidade": { meta: "Fourth shelf · binder", title: "Projeto Felicidade", sub: "Since 2001",
    body: ["The binder for Projeto Felicidade, founded in April 2001 for children with cancer and their families."],
    see: ["felicidade", "Projeto Felicidade and Lev"] },
};

export const periodicals = [
  ["Chabad News", "1973–2002", "Founded and edited by Rebbetzin Esther Alpern."],
  ["BC News", "5772–5776 · 2011–2016", "PDF bulletins of Beit Chabad Central."],
  ["Lições Sobre o Tanya", "Daily", "Portuguese Tanya lessons."],
  ["Hayom Yom", "Portuguese edition", "Adapted excerpts in BC News."],
  ["Princípios Judaicos", "chabad.org.br", "Published with acknowledgement to Beit Chabad Central and Rabbi Alpern."],
];

export const honors = [
  { year: "1976", title: "Cidadão Paulistano", by: "Câmara Municipal de São Paulo", note: "Decreto Legislativo nº 22, de 27 de dezembro de 1976. Presented at City Hall on March 21, 1977.", url: "https://www.saopaulo.sp.leg.br/iah/fulltext/decretoslegislativos/DL2276.pdf" },
  { year: "2003", title: "Medalha dos Bandeirantes", by: "State of São Paulo", note: "Governor Geraldo Alckmin awarded Rabbi Alpern the state medal on 10 November 2003 under Decree 48.228.", url: "https://www.al.sp.gov.br/repositorio/legislacao/decreto/2003/decreto-48228-10.11.2003.html" },
  { year: "2018", title: "Colar de Honra ao Mérito Legislativo", by: "Assembleia Legislativa (ALESP)", note: "Awarded to Beit Chabad do Brasil for Projeto Felicidade.", url: "https://www.al.sp.gov.br/noticia/?id=392592" },
  { year: "2018", title: "Tribute to Projeto Felicidade", by: "ALESP", note: "Legislative recognition of the project and its founder.", url: "https://www.al.sp.gov.br/noticia/?id=392511" },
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
  { title: "Shabsi & Esther Alpern Sheva Brachos", yt: "_BUOzm5_-UA", summary: ["A home film from the week of their wedding in 1960, in Crown Heights. Family and friends gather around the young couple at one of the Sheva Brachos meals."], by: "YouTube · Moshe Sasonkin", len: "", text: "Home film of their Sheva Brachos, 1960.", url: "https://www.youtube.com/watch?v=_BUOzm5_-UA" },
  { title: "The Missing Farewell", summary: ["In 1961, before leaving for Brazil, the young couple waited to take leave of the Rebbe. The blinds of the Rebbe's room stayed closed, and their departure was held back by forty-eight hours.", "When the blinds finally opened, the farewell came, and with it the start of a shlichus that would last more than sixty years."], by: "JEM · My Encounter with the Rebbe", len: "3:34", text: "Leaving Crown Heights in 1961: the blinds closed, the 48-hour delay, the blinds opened.", url: "https://www.chabad.org/therebbe/article_cdo/aid/528318/page/7" },
  { title: "Someone's Praying for Him", summary: ["In 1976 Beit Chabad in São Paulo needed a larger synagogue. A member of the community came forward to fund it, and the story behind his decision is told here."], by: "JEM · Living Torah", len: "4:23", yt: "gscL2po2NZo", ytNote: "Plays in JEM's Spanish edition, *Un milagro en Brasil*.", text: "How a community member came forward in 1976 to fund a new synagogue in São Paulo.", url: "https://www.chabad.org/multimedia/video_cdo/aid/523698/page/8" },
  { title: "Histórias com o Rebe, ep. 4: A compra da casa", summary: ["Told in Portuguese: how the first house of Beit Chabad do Brasil was bought, and the remarkable turn of events on the day of the purchase."], by: "YouTube · Beit Chabad Central", len: "", yt: "Qq7k7X1rKq4", text: "In Portuguese: how the first house of Beit Chabad do Brasil was bought, and the miracle that day.", url: "https://www.youtube.com/watch?v=Qq7k7X1rKq4" },
  { title: "Kinus 5778: Como encarar a vida e o mundo", summary: ["A talk in Portuguese at Brazil's Kinus HaShluchim on how to face life and the world, drawn from the teachings of the Rebbe."], by: "YouTube", len: "1:21:52", yt: "5LyIiG1Z90k", embed: false, text: "A Portuguese talk by Rabbi Alpern at Brazil's Kinus HaShluchim.", url: "https://www.youtube.com/watch?v=5LyIiG1Z90k" },

  { title: "Rabino Alpern aborda conceitos do Rebe", by: "YouTube", len: "4:38", yt: "OmMJm5E0JMY", text: "In Portuguese: Rabbi Alpern on ideas from the Rebbe's teachings.", url: "https://www.youtube.com/watch?v=OmMJm5E0JMY" },
  { title: "'Recession is good for shlichus'", by: "COLlive", len: "", text: "A 2008 Kinus workshop on fundraising in hard times, with Rabbi Yoseph Y. Zaltzman and Shimon Pepper.", url: "https://collive.com/recession-is-good-for-shlichus/" },
  { title: "Um Minuto de Tanya", by: "Beit Chabad Central", len: "about 1 min each", yt: ["ftcOOkWDZJs", "rXZppHGX5TI", "8sNQ_cE0oaA", "9Q9JrBw4_YA", "iB5ymXlqqBE"], ytNote: "Episodes 1–4 and 13. The presenter has not been confirmed.", text: "A short Portuguese video series on the Tanya.", url: "https://www.beitchabad.org.br/templates/articlecco_cdo/aid/3045151/jewish/Um-Minuto-de-Tanya.htm" },
];

export const timeline = [["1 Elul 5696", "19 Aug 1936", "Born in Dokshitz, an only child in a Chabad family"], ["c. 5700", "c. 1939–40", "Escape to the USA; hosted by Reb Yochanan Gordon; father rov and shochet in Cincinnati"], ["c. 5707", "c. 1946–47", "His father takes a post at Bnei Yaakov Nusach Ari in Worcester."], ["5709–5710", "c. 1949", "Tomchei Tmimim, Bedford and Dean; yechidus with the Frierdiker Rebbe; Bar Mitzvah letter"], ["c. 5710", "c. 1950", "Family moves to Crown Heights; yearly birthday yechidusen begin. During the transition in leadership the Rebbe calls Worcester before his mother’s surgery."], ["c. 5713", "c. 1953", "Tonsil surgery at 17; the Rebbe asks to be told when it's over"], ["5715", "1954–55", "Goes up to 770; kos shel bracha blessing ends two months of headaches"], ["17 Kislev 5721", "6 Dec 1960", "Marries Esther Kazen"], ["21 Nissan 5721", "7 Apr 1961", "The Brazilian visitor; the Rebbe approves the move"], ["2 Av 5721", "15 Jul 1961", "The Rebbe speaks about distant shlichus"], ["c. 3 Av 5721", "c. 16 Jul 1961", "The blinds stay closed and the flight is delayed. The first departure date is inferred from the 48-hour delay."], ["5 Av 5721", "18 Jul 1961", "Blinds open in farewell"], ["7 Av 5721", "20 Jul 1961", "Arrives in Rio de Janeiro"], ["c. 5724", "c. 1963–64", "The move to São Paulo, Gemara in Portuguese and Esther’s visits to four cities in New England."], ["13 Av 5726", "30 Jul 1966", "The Rebbe responds to his report"], ["Chanukah 5734", "19 Dec 1973", "Beit Chabad do Brasil opens in a rented house; Chabad News begins; the mashke"], ["5736–5737", "1976–77", "Elie Horn buys the house at Rua Chabad 60; donor funds new synagogue; Rua Chabad named (16 Jun 1976); Cidadão Paulistano (DL 22, 27 Dec 1976; presented 21 Mar 1977); first own headquarters inaugurated (1 Nissan 5737, 20 Mar 1977)"], ["5739", "1979", "Governor Paulo Maluf inaugurates Beit Chabad's house of study"], ["3 Shevat 5744", "7 Jan 1984", "He raises his pledge to 100 cities. A written answer and $2,040 follow on Sunday."], ["13 Adar I 5744", "16 Feb 1984", "Presents the 100 Tanyas"], ["5744", "1984", "Tanya printed in Antarctica; televised Bar Mitzvah in Suriname"], ["1 Kislev 5748", "22 Nov 1987", "Speaks at the Kinus Hashluchim"], ["5749–5752", "1989–92", "The family photographed with the Rebbe (JEM)"], ["10 Shevat 5750", "5 Feb 1990", "Receives a Tanya from the Rebbe"], ["Nissan 5761", "Apr 2001", "Founds Projeto Felicidade"], ["11–12 Nissan 5762", "24–25 Mar 2002", "The 770-styled building at Rua Dr. Melo Alves 580 inaugurated; Oval Office with President Bush"], ["5 Menachem Av 5762", "14 Jul 2002", "Passing of Rebbetzin Esther Alpern"], ["5764", "10 Nov 2003", "Medalha dos Bandeirantes"], ["5764", "2004", "Passing of his father"], ["5766", "2006", "Mrs. Yael Alpern founds Projeto Lev"], ["23 Cheshvan 5769", "21 Nov 2008", "Workshop at the international Kinus HaShluchim"], ["12 Av 5769", "2 Aug 2009", "Speaks in Florida on 48 years of shlichus"], ["Kislev 5771", "Nov 2010", "Records My Encounter interviews for JEM"], ["5771", "2011", "Gala dinner: fifty years of shlichus"], ["5773–5774", "2013", "Memórias do Coração (July); Beit Chabad's 40th (27 Nov)"], ["29 Shevat 5775", "18 Feb 2015", "Addresses 90 rabbis at Brazil's regional Kinus"], ["5776–5777", "2016", "Farbrengen for his 80th birthday"], ["21 Iyar 5779", "26 May 2019", "Guest speaker at Rebbetzin Shula Kazen's memorial in Cleveland"], ["Elul 5779 – Cheshvan 5780", "Sep–Oct 2019", "Derher profile; Folha column by Nizan Guanaes"], ["2 Adar 5785", "3 Mar 2025", "17th Congresso de Shluchim do Rebe, São Paulo (group photo)"], ["1 Elul 5786", "14 Aug 2026", "Turns ninety: 65 years in Brazil"]];






































export const sources = [
 [
  "A Chassidisher Derher, Elul 5779 (September 2019). Rabbi Shabsi Halperin and His Shlichus to Brazil. Also published as Building a Country, parts I and II, Anash.org.",
  ""
 ],
 [
  "A Chassidisher Derher. A Tanya in Every Community. See also the Adar I 5784 issue.",
  ""
 ],
 [
  "Jewish Educational Media. My Encounter with the Rebbe, The Missing Farewell. Personal Encounters with the Rebbe, Someone’s Praying for Him. Photo archive, photos.jemedia.org. Original image numbers and credits accompany the photographs.",
  ""
 ],
 [
  "COLlive. The Rebbe’s Long-Range Blessings, 19 July 2018, based on Rabbi Alpern’s November 2010 JEM interview.",
  ""
 ],
 [
  "Beit Chabad Central. Original Portuguese publications at chabad.org.br. Manual de Bênçãos, Editora Chabad, credits on p. 3. Princípios Judaicos – Valores & Práticas, Rabino Avraham Steinmetz, 2021, credits on p. 2.",
  ""
 ],
 [
  "Rabino Shabsi Alpern. Memórias – Uma visita histórica, BC News, nº 16, March 2013, pp. 18–19. Other issues consulted include November 2011, February, July and September 2012, and May 2016.",
  ""
 ],
 [
  "Chabad.org.br. Breves Conceitos, Um Minuto de Tanya and Our Synagogue. Projeto Lev, Memórias do Coração, July 2013.",
  ""
 ],
 [
  "Rabino Shabsi Alpern. Beit Chabad do Brasil – Uma Trajetória, 2017. Bibliographic listing, Estante Virtual.",
  ""
 ],
 [
  "Chabad.org in Portuguese. A Majestosa Esther, Rebetsin Esther Alpern z”l and Uma homenagem a D. Esther Alpern.",
  ""
 ],
 [
  "Chabad.org in Portuguese. A Base da Moralidade, Cadê o Sinai?, Nunca É Tarde Demais, A Iniciativa do Óleo and Uma Ponte para o Nosso Tempo.",
  ""
 ],
 [
  "Chabadpedia, entries for Rabbi Shabsi Alpern and Rabbi Menachem Mendel Alperin. Family accounts and identifications supplied for this study.",
  ""
 ],
 [
  "Câmara Municipal de São Paulo, Decreto Legislativo nº 22/1976. Prefeitura de São Paulo, Decretos nº 9.215/1970, 13.091/1976, 41.664/2002 and 58.396/2018. Dicionário de Ruas, Rua Chabad.",
  ""
 ],
 [
  "BC News, Beit Chabad Central: Rabbi Shabsi Alpern, Memórias, nº 8, 10, 11, 12, 15, 16 and 21 (2012–2013); nº 1, 23 and 27. Chabad News, special issue, Nissan 5737 (March 1977).",
  ""
 ],
 [
  "Estado de São Paulo, Decreto nº 48.228/2003. Assembleia Legislativa do Estado de São Paulo, Colar de Honra and tribute to Projeto Felicidade.",
  ""
 ],
 [
  "Weekly Compilation of Presidential Documents, 25 March 2002. Presidential Proclamation 7534, Education and Sharing Day.",
  ""
 ],
 [
  "Nizan Guanaes, Folha de S.Paulo, 2019. Projeto Felicidade, Portal do Terceiro Setor and Revista Morashá.",
  ""
 ],
 [
  "Ana Lúcia Galinkin and Renée Avigdor, Universidade de São Paulo. Studies on Chabad in Brazil and Orthodox Jewish life in São Paulo.",
  ""
 ],
 [
  "Office wall and window corner. Two original photographs provided by the family. The enlarged details of the frames come from the office archive.",
  ""
 ]
];





















































export const screenLoop = [
  ["1936", "Dokshitz"],
  ["1961", "Rio de Janeiro"],
  ["1973", "Beit Chabad do Brasil"],
  ["1976", "Rua Chabad"],
  ["1984", "100 Tanyas in 33 days"],
  ["2001", "Projeto Felicidade"],
  ["2002", "Rua Dr. Melo Alves 580"],
  ["2026", "Ninety years · 65 in Brazil"],
];

// Hover labels for the objects in the study; the keys are also the page's #links.
export const objects = {
  together: "Photograph · arm in arm",
  "bk-trajetoria": "Book · Uma Trajetória (2017)", "bk-bencaos": "Booklet · Manual de Bênçãos", "bk-minhaprece": "Book · Minha Prece", "bk-principio": "Book · Princípios Judaicos",
  "bk-licoes": "Books · Lições Sobre o Tanya", "bk-memorias": "Book · Memórias do Coração", "bk-tanya": "Books · the Tanya",
  "bk-siddur": "Books · siddur, Chumash, Hayom Yom", "bk-shas": "Books · Shas", "bk-sichos": "Books · Likkutei Sichos, Igros Kodesh", "bk-rambam": "Books · Rambam, Torat Menachem",
  "bk-chabadnews": "Magazine · Chabad News", "bk-bcnews": "Bulletin · BC News", "bk-magazines": "Magazines · Beis Moshiach, Kfar Chabad", "bk-derher": "Magazine · A Chassidisher Derher",
  "bk-corr": "Binder · Correspondência", "bk-tanya5744": "Binder · Tanya 5744", "bk-felicidade": "Binder · Projeto Felicidade",
  about: "His study · about Rabbi Alpern",
  albums: "Album · his story",
  family: "Album · the Alpern family",
  "album-2": "Album · Beit Chabad Central",
  videos: "iMac · videos",
  esther: "Portrait · Rebbetzin Esther Alpern",
  award: "The Americas · bronze and gold",
  "bush-signed": "Photograph · with President Bush, signed",
  "oval-office": "Photograph · the Oval Office, 2002",
  "card-40": "Card · forty years of Beit Chabad",
  "wall-letter-1": "Letter of the Rebbe · the new Chabad House",
  "wall-letter-2": "Letter of the Rebbe · in Hebrew",
  "wall-letter-3": "Letter of the Rebbe · the \"Bar-Mitzvah\" banquet",
  "wall-letter-4": "Letter of the Rebbe · in Hebrew",
  "wall-letter-5": "Letter of the Rebbe · in Hebrew",
  "wall-letter-6": "Letter of the Rebbe · the multiple inauguration",
  "decree-1": "Decree · naming a public place",
  "decree-2": "Decree 13.091 · Rua Chabad, 1976",
  "decree-3": "Decree · naming a public place",
  yael: "Photograph · Mrs. Yael Alpern",
  rebbe: "On the wall · a Tanya from the Rebbe, 5750",
  luach: "Pocket luach · 5786",
  map: "Map · Dokshitz to São Paulo",
  writings: "Bookcase · writings",
  archive: "Console cupboard · press and honours",
  letters: "Airmail · Rio, 1961",
  blessings: "Mashke bottle and kiddush cup",
  building: "Model · Beit Chabad Central",
  tanyas: "100 Tanyas · 1984",
  antarctica: "Telephone · Antarctica",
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
  "files-l": "Hanging files · A to L",
  "files-r": "Hanging files · M to Z",
  chana: "Letters · from Rebbetzin Chana",
  dollars: "Envelope · 100 dollars from the Rebbe",
  stamps: "U.S. stamps · urgent mail",
};

// The framed documents on the wall by the door, as far as they can be read in photographs of the office.
export const docs = {
  "wall-letter-1": { photo: "letter-1", title: "To the dedication of the new Chabad House", meta: "Letter of the Rebbe · English · c. 5739 (1979)", body: [`Addressed *"To All Participants in the Dedication of the New Chabad House, S.P. Brazil"*. The Rebbe wrote a separate letter for the inauguration of the synagogue, *mikveh* and library in 5737 (1977). In 1979 Governor Paulo Maluf inaugurated Beit Chabad's house of study, so this letter most likely belongs to that occasion.`] },
  "wall-letter-2": { photo: "letter-2", title: "A letter of the Rebbe", meta: "Hebrew · on the Rebbe's letterhead", body: [`A letter of the Rebbe in Hebrew. Its date and subject cannot be read with confidence in the photographs we worked from, so we leave it undescribed rather than guess.`] },
  "wall-letter-3": { photo: "letter-3", title: "To the \"Bar-Mitzvah\" banquet", meta: "Letter of the Rebbe · English · 15 Menachem Av", body: [`Addressed to the *"Bar-Mitzvah"* banquet of Beit Chabad of Brazil and dated 15 Av. The quotation marks suggest the organisation's own thirteenth year rather than a boy's: Beit Chabad was founded in 1973. The year of the letter is not legible in our photograph.`] },
  "wall-letter-4": { photo: "letter-4", title: "A letter of the Rebbe", meta: "Hebrew · on the Rebbe's letterhead", body: [`A letter of the Rebbe in Hebrew. Its date and subject cannot be read with confidence in the photographs we worked from, so we leave it undescribed rather than guess.`] },
  "wall-letter-5": { photo: "letter-5", title: "A letter of the Rebbe", meta: "Hebrew · on the Rebbe's letterhead", body: [`A letter of the Rebbe in Hebrew. Its date and subject cannot be read with confidence in the photographs we worked from, so we leave it undescribed rather than guess.`] },
  "wall-letter-6": { photo: "letter-6", title: "To the multiple inauguration", meta: "Letter of the Rebbe · English · c. 5736 (1976)", body: [`Written for the *"Multiple Inauguration"* of the synagogue, the mikvah, the library and Rua Chabad. The street was named by decree in June 1976, which dates the celebration to about that time.`] },
  "decree-1": { photo: "decree-1", title: "A decree naming a public place", meta: "Prefeitura do Município de São Paulo", body: [`One of two further decrees on the wall *"dispondo sobre denominação de logradouro público"*, naming a public place. They appear to carry the signature of Mayor Reynaldo de Barros (1979–1982); their numbers and dates are not legible in our photograph.`] },
  "decree-2": { photo: "decree-2", title: "Rua Chabad", meta: "Decreto nº 13.091 · 16 June 1976", body: [`Signed by Mayor Olavo Egydio Setúbal, the decree gives the name *"Chabád"* to the street formerly called Rua Giácomo Garrini, running from Rua Melo Alves to Avenida Rebouças, beside Beit Chabad.`, `The Rebbe's letter to the inauguration of the synagogue, mikvah, library and Rua Chabad hangs in the row above.`], see: ["photo-rua-chabad", "Rua Chabad today"] },
  "decree-3": { photo: "decree-3", title: "A decree naming a public place", meta: "Prefeitura do Município de São Paulo", body: [`One of two further decrees on the wall *"dispondo sobre denominação de logradouro público"*, naming a public place. They appear to carry the signature of Mayor Reynaldo de Barros (1979–1982); their numbers and dates are not legible in our photograph.`] },
};

export const files = {
  "files-l": [["Agudas Chabad", "Correspondence with the Rebbe's secretariat", "rebbe"], ["Beit Chabad", "The building and its history", "building"], ["Chabad News", "The periodical, 1973 onward", "writings"], ["Correspondência", "Letters from Rio", "letters"], ["Felicidade", "Projeto Felicidade", "felicidade"], ["Imprensa", "Press and honours", "archive"], ["Kinus", "Talks and films", "videos"], ["Lev", "Projeto Lev", "yael"]],
  "files-r": [["Memórias", "Memórias do Coração", "felicidade"], ["Merkos", "The four cities", "family"], ["Mivtzoim", "The 100 Tanyas", "tanyas"], ["Rio de Janeiro", "The first years", "letters"], ["Shluchim", "The route map", "map"], ["Tanya 5744", "A hundred cities", "tanyas"], ["Yeshiva", "About Rabbi Alpern", "about"], ["Zichronos", "The timeline", "timeline"]],
}; 
photos.officeWall={src:'../../wall.jpg',en:'Six letters and three decrees above the wooden console.',pt:'Seis cartas e três decretos acima do aparador.',source:'Family collection · São Paulo'};
photos.officeCorner={src:'../../corner.webp',en:'Two photographs from the White House and a card from the staff.',pt:'Duas fotos da Casa Branca e um cartão da equipe do Beit Chabad.',source:'Family collection · São Paulo'};
export const longStory=[
 [
  "An only child in Dokshitz",
  [
   "Rabbi Shabsi Alpern is the Lubavitcher Rebbe’s emissary in Brazil and the founder of Beit Chabad do Brasil. He was born on 1 Elul 5696 (19 August 1936) in Dokshitz, a Chassidic town near the prewar border between Poland and Belarus. He grew up an only child in a family with generations of ties to Chabad.",
   "His father, Rabbi Menachem Mendel Alperin, was born in Krivitch in 5670 (1910).",
   "When the Second World War broke out (about 1939–40), the family escaped Europe to the United States, an escape he later called miraculous. In America they were first taken in by Reb Yochanan Gordon, a fellow Chassid from Dokshitz.",
   "His father was hired as rov and shochet by a synagogue in Cincinnati, Ohio. Seven years later he took the same post at Bnei Yaakov Nusach Ari in Worcester, Massachusetts (about 1946–47).",

  ]
 ],
 [
  "Bedford and Dean",
  [
   "Shortly before his Bar Mitzvah (Elul 5709, 1949) his parents enrolled him at Yeshivas Tomchei Tmimim at Bedford and Dean, Brooklyn. A year later his parents joined him in Crown Heights (he jokes that \"the phone companies had been thriving on our phone bills\"). It was his home until Brazil.",
   "Before his Bar Mitzvah, months before the Frierdiker Rebbe (Rabbi Yosef Yitzchak Schneersohn) passed away on 10 Shevat 5710, the boy went into yechidus with his father. It was the only time he saw him. Boys were not allowed into the farbrengens. The Rebbe's speech was hard to make out, so his secretary, Reb Elye Simpson, repeated the bracha aloud.",
   "The Frierdiker Rebbe sent a mazal tov letter before the Bar Mitzvah, its signature opening with a printed letter Yud, as he signed throughout his last year.",
   "He remembers the small crowds in 770, the Rebbe's farbrengens every Shabbos Mevorchim, and the bochurim insisting that people stop saying \"Ramash\" and say only \"the Rebbe\".",
   "During that year, home in Worcester, he found that his mother needed a serious operation. Before it, the Rebbe telephoned the house himself. He spoke with both parents and with Shabsi, and told the boy to say the Frierdiker Rebbe's kapitel Tehillim for her recovery."
  ]
 ],
 [
  "A birthday audience",
  [
   "Each year before his 1 Elul birthday he had a yechidus of two or three minutes with the Rebbe. When his father came with him, a little longer. In one, while he was learning Maseches Gittin, the Rebbe explained the tractate's inner meaning: the Jewish people are considered the wife of the Aibershter (G-d).",
   "His father was then rabbi of Chevra Shas in Crown Heights. Asked how to encourage a modern congregant there, the Rebbe answered at once with the Hayom Yom teaching \"מען ווען אקערט און מען פארזייט – וואקסט\" (\"When one plows and sows, it grows\"). Rabbi Alpern explains it: to receive Hashem's blessings, one must make a vessel for them. He says the bochurim of those years rarely wrote to the Rebbe, out of awe and not wanting to take his time.",
   "When Shabsi needed his tonsils removed as a teenager, the Rebbe asked for news as soon as the operation was over. Rabbi Alpern remembers his mother racing down Eastern Parkway in the midday heat to bring the news to 770.",
   "In 5715 (1954–55) he went up to the central Lubavitch yeshiva at 770 Eastern Parkway.",
   "One Acharon Shel Pesach, after two months of persistent headaches, he received an intense blessing from the Rebbe at kos shel bracha. The headaches stopped at once, and he felt he no longer needed the glasses he had always worn outdoors.",
   "As a young woman, Esther Kazen helped look after the Rebbe's mother, Rebbetzin Chana, and through her Shabsi came to visit too. After the couple left for Brazil, two letters came from Rebbetzin Chana in her own handwriting."
  ]
 ],
 [
  "A wedding in Crown Heights",
  [
   "Before the mivtzoim campaigns had their names, the bochurim already taught Wednesday Hour (Released Time for public-school children), ran Mesibos Shabbos and went out on Merkos Shlichus. They knew they hoped to become the Rebbe's shluchim after marriage.",
   "In 1960 the Chabad yeshiva in New York ordained him as a rabbi.",
   "On 17 Kislev 5721 (6 December 1960) he married Esther (Minia Esther) Kazen. She was the eldest daughter of Rabbi Shlomo Shneur Zalman and Mrs. (Rebbetzin) Shula Shifra Kazen, the Rebbe's shluchim in Cleveland.",
   "At a private audience some two weeks before the wedding the Rebbe explained that his practice of conducting weddings was changing. The young couple had hoped he would officiate because they planned to go on shlichus. When Shabsi voiced his disappointment, the Rebbe asked whether he had to stand under the poles of the chupah to bless them.",
   "A home film of their Sheva Brachos survives."
  ]
 ],
 [
  "A guest for Yom Tov",
  [
   "On Shvi'i Shel Pesach 5721 (7 April 1961) the tahalucha, some 200 young married men, walked to Williamsburg. Just past Eastern Parkway he noticed a Jewish man leaning on a wall in pointy shoes, then out of style. The man was from Brazil, in New York on business. Shabsi invited him along, and afterwards home for the Yom Tov meal. They talked late into the night. The guest asked whether the young couple would move to Brazil. After Yom Tov Rabbi Alpern wrote to the Rebbe, and the answer was a quick yes.",
   "The visitor and his wife had no children and were thinking of adopting. He found a little Jewish girl to adopt and asked the Rebbe, who said he should go ahead. Weeks after the adoption an elderly rich man died and left everything to the little girl, and the family moved to New York. Thirty years later, at the Kinus HaShluchim in 770, Rabbi Alpern met him again. Shortly after the adoption, the man told him, his wife had become pregnant with a son. They had grown close to the Rebbe, the son was now a shliach, and he had brought his father to the Kinus."
  ]
 ],
 [
  "The window at 770",
  [
   "They had two yechidusen before leaving. On Shabbos 2 Av 5721 (15 July 1961), at the end of a short maamar on Bnei Gad and Bnei Reuven, the Rebbe turned suddenly to the importance of shlichus in distant places. The ultimate purpose is not to stay in one's own daled amos, he said, but to go to a distant shlichus and spread the wellsprings of Chassidus there. He returned to it in the next sicha. They understood it as a farewell to them.",
   "Couples leaving on shlichus stopped outside 770 on the way to the airport, and the bochurim came out to dance. During the dancing the Rebbe would raise the blinds of his office window about a third of the way.",
   "This time the Rebbe did not raise them. Everyone found it strange, and the couple left for the airport a little disappointed. Their first leg, to Caracas, Venezuela, was on a Belgian airline. On the runway the pilot announced that an engine had burned out and a replacement would take 48 hours to come from Brussels.",
   "On the Tuesday, on the way back to the airport, they stopped at 770 again, and this time the Rebbe opened the blinds.",
   "They landed in Rio de Janeiro on Thursday, 7 Av 5721 (20 July 1961).",
   "He tells this story himself in JEM's The Missing Farewell."
  ]
 ],
 [
  "A school in Rio",
  [
   "The idea of a Beis Chabad was still in the future. They set to work strengthening Jewish life in Rio.",
   "He became principal of a small Jewish school and rabbi of the small shul on its premises. Esther taught all day in the school and helped in the shul.",
   "In his My Encounter interview, Rabbi Alpern remembers earning $250 a month.",
   "Brazil then had two Anash families. In yechidus before they left, the Rebbe told him to join in whenever both families acted together, and to keep out of anything either did alone.",
   "\"Brazil was very primitive in those days.\" For their first five years in Brazil the couple had no telephone at home. Every Sunday morning he wrote a report to the Rebbe, and an answer came back every two or three weeks, sometimes only two lines, but always something. On visits to New York he spoke at length with the Rebbe, and later with Rabbi Hodakov.",
   "He kept a supply of United States stamps. When a letter to the Rebbe couldn't wait, he went to the airport and asked a Jewish traveller to drop it in a mailbox in New York. The Rebbe had it a day later."
  ]
 ],
 [
  "Four cities in New England",
  [
   "In his My Encounter interview, Rabbi Alpern remembers a specialist telling the couple that they could not have children. Despite the cost of a ticket on their small salary, Esther travelled to New York. The Rebbe read the medical report quietly and asked her to address Jewish women in Worcester, Boston, Springfield and Providence. She became pregnant after returning home. Rabbi Alpern associates their four children with those four cities.",
   "Among the replies to his reports is one dated 13 Av 5726 (30 July 1966). Rabbi Alpern tells the story in a JEM interview recorded in November 2010.",
  ]
 ],
 [
  "At the school gate",
  [
   "About two and a half years after arriving, the Rebbe told them to move to São Paulo. There he taught, and in time became principal of the city's largest religious day school.",
   "Some parents insisted that the cheder class, eight-year-olds who knew only Portuguese, learn Gemara in Yiddish. On a visit to New York he asked the Rebbe, who told him to teach in whatever language brings the best results. He switched to Portuguese.",
   "In My Encounter, Rabbi Alpern recalls how the pupil he had found most difficult to teach became his best student.",
   "One former pupil, now a Torah scholar in Israel, thanked him for making it possible to enjoy learning for the first time.",
   "Each morning he stood at the school gate and greeted all four hundred pupils with a smile. He wanted them to think of him as an older brother.",
   "He became friends with Rabbi Chaim Binjamini, a fellow pioneer of yeshiva education in Brazil."
  ]
 ],
 [
  "The first house",
  [
   "After ten years in São Paulo's schools, Rabbi Alpern set out to open a Beit Chabad. He looked for a house to rent on a small street, thinking a small street might one day be easier to rename Rua Chabad, and found a good house at Rua Giácomo Garrini 9, in the Jardins.",
   "The owner would not hand over the key until he found a guarantor. She gave it to him a few hours before the first Chanukah candle, and on that first night of Chanukah, 19 December 1973, Joseph Safra affixed the mezuzah at the entrance, with only Rabbi and Rebbetzin Alpern watching. Beit Chabad keeps its anniversaries at Chanukah: the 40th fell on 27 November 2013, the first night of Chanukah that year.",
   "The same year Esther launched Chabad News, which she edited from its first issue until 2002.",
   "When the Beis Chabad opened, he reported it to Rabbi Hodakov by phone. The answer was \"Azkir al hatziyon\", \"I will mention it at the resting place [of the Frierdiker Rebbe]\". He admits he was a little disappointed, so he flew to New York for Shabbos. At the farbrengen the Rebbe called him over and handed him a bottle of mashke: \"Far dem mosad, far di shtot, un far di medinah\", \"For the institution, for the city, and for the country.\" He flew back to Brazil that same night.",
   "Over the years the Rebbe gave him several bottles on his own initiative. He never brought one to Mazkirus beforehand, as people usually did.",
   "The Beis Chabad quickly became popular with young people. At times a few hundred came to his Tuesday-night class, and it had to be split into groups so each person could get personal attention.",
   "One Shabbos afternoon, with the house packed with young people, a young businessman who already supported Beit Chabad asked how he could help more. Rabbi Alpern told him of a house for sale across the street. They crossed over, and on Monday morning he bought it. That house, number 60, is still Beit Chabad's entrance on Rua Chabad. A photograph of 1976 shows the benefactor Elie Horn and Rabbi Alpern celebrating the purchase, and Raphael Horn and Edmond Safra brought a copy of its key to the Rebbe in New York.",
   "He tells the story of the purchase, and the remarkable turn of events that day, in Histórias com o Rebe, episode 4 (in Portuguese).",
   "The new house was small, with a large plot behind it. In 1976 a community member came forward to fund a new synagogue building; Rabbi Alpern tells the story in JEM's Someone's Praying for Him. Mira and Henri Cahen took on the building of the synagogue and the mikveh.",
   "On 1 Nissan 5737 (20 March 1977) Beit Chabad inaugurated its first headquarters of its own, with the new synagogue, the mikveh and a library, and celebrated the street's new name. Rabbi Alpern chose the day on which the Mishkan in the desert was inaugurated, close to the Rebbe's 75th birthday. Chabad News marked the triple inauguration with a special issue, and the Rebbe's letter for the occasion, dated Rosh Chodesh Adar 5737, hangs framed in the study.",
   "Rabbi Alpern tells these stages in his Memórias column in BC News, nº 8, 10, 12 and 21 (2012–2013)."
  ]
 ],
 [
  "How a street received its name",
  [
   "Decreto nº 13.091 of 16 June 1976, signed by Mayor Olavo Egydio Setúbal, named the street \"Chabád\". It was formerly Rua Giácomo Garrini (the city's file on that name dates from 1936) and runs from Rua Melo Alves to Avenida Rebouças, between Rua Oscar Freire and Rua Estados Unidos, beside Beit Chabad.",
   "Rabbi Alpern tells how it happened. Councilman David Roysen invited Mayor Setúbal to Beit Chabad to hear him lecture on love of one's neighbour, and Rabbi Alpern asked him to rename the street for the inauguration of the new synagogue. He also asked that the name of Giácomo Garrini, an Italian patriot, be given to another street, and a new avenue in Jabaquara received it. The mayor expected it to take two months; it took less than two weeks. When Rabbi Alpern went to thank him, the mayor said it had come by jet. A photograph of 1976 shows the visit to his office.",
   "On the corner, above the street plates for Rua Dr. Melo Alves and Rua Chabad, a blue sign quotes Leviticus 19:18: “…e amarás ao teu próximo como a ti mesmo”, “…and you shall love your neighbour as yourself.” The special issue of Chabad News for the inauguration in Nissan 5737 carried the signs on its cover.",
   "The city's street dictionary has the entry (Jardim Paulista, Pinheiros subprefecture).",
   "A later decree, nº 22.093 of 9 April 1986 (Mayor Jânio Quadros), named Travessa Alcides Cyrillo, a private alley off Rua Melo Alves between Rua Estados Unidos and Rua Chabad.",
   "A separate Rua Lubavitch, in Bom Retiro, was named in 1989 under a bill by councilman Walter Feldman.",
   "The City Council's Decreto Legislativo nº 22 of 27 December 1976 made him a Cidadão Paulistano. It was presented at City Hall on 2 Nissan 5737 (21 March 1977). A Derher photo shows the ceremony.",
   "Rabbi Alpern tells the story in his Memórias column, BC News nº 10 (August 2012)."
  ]
 ],
 [
  "A 770 in São Paulo",
  [
   "In 1979 Governor Paulo Maluf inaugurated Beit Chabad's house of study. In 5738–5739 the Rebbe answered Rabbi Alpern (a ma'aneh) about Petrópolis students teaching at São Paulo's new Beis HaMidrash.",
   "A letter of the Rebbe on his office wall is addressed \"To All Participants in the Dedication of the New Chabad House, S.P. Brazil\", most likely for the 5739 opening.",
   "Later Beit Chabad bought number 54, where an embassy had been, and joined the two houses. Rabbi Alpern wrote to the Rebbe that the first street in the world named for the movement, in the Old City of Jerusalem, has the number 53, and that he hoped number 54 would be a worthy continuation.",
   "The building modelled on 770 Eastern Parkway came last. In 1995 Beit Chabad decided it needed more space. A lot came up on Rua Melo Alves, the only one available, and it backed onto the headquarters on Rua Chabad. There was no money to buy it, let alone build, so it was bought with borrowed money, and friends were invited to dedicate rooms with plaques. Halfway through, the work stopped for lack of funds.",
   "The lot is only ten metres wide. The work began during a Kinus of Brazil's shluchim, by knocking through a wall between the old building and the new lot.",
   "The building at Rua Dr. Melo Alves 580, Cerqueira César, was inaugurated on 11 Nissan 5762 (24 March 2002), in honour of the Rebbe's hundredth birthday. The next day Rabbi Alpern was in the Oval Office. That is the date he gives in BC News nº 16; one later caption in BC News gives the year as 2000, and a description of the mikveh says it opened in 2000.",
   "The building is named Edifício Adelia e Joseph Nigri, for the parents of the benefactor Meyer Nigri, and Hechal Menachem. The architect was Claudia Napchen. Charles Cambur was the engineer in charge, and his firm put up the building.",
   "It has daily Nusach Ari prayers, a beis midrash, a library and a publications centre. Postal code (IPEA civil-society registry): CEP 01417-010.",
   "In official records the institution goes back further. The city's decree of public utility nº 9.215 of 19 December 1970 named the Sociedade Israelita de Beneficência \"Ezra\", then at Rua Guarani 62 in Bom Retiro. Decree nº 41.664 of 4 February 2002 rewrote it for the Sociedade Israelita de Beneficência Beit Chabad do Brasil, at Rua Chabad 60, and decree nº 58.396 of 4 September 2018 for the Associação Israelita de Beneficência Beit Chabad do Brasil. The federal register of companies dates the entity to 3 October 1967. BC News prints in every issue that Beit Chabad was declared of federal public utility by decree nº 86.871 of 25 January 1982.",
   "A rented house in 1973, a house of its own in 1976, the synagogue, mikveh and library in 1977, the house of study in 1979, the house of the former embassy, and in 2002 the building modelled on 770: the properties came one at a time.",
   "Rabbi Alpern tells these stages in his Memórias column, BC News nº 11, 15, 16 and 21 (2012–2013)."
  ]
 ],
 [
  "Eighty-three becomes one hundred",
  [
   "On Chanukah 5744 the Rebbe asked that the Tanya be printed in every Jewish community in the world. It was summer vacation in Brazil, so he organised two groups of bochurim, each with a rabbi and a technician, to travel the country in vans and print.",
   "At the start of Shevat he flew to New York to report the plan. That same week Rabbi Meni Wolff of Kehos in Eretz Yisroel arrived with the first Tanyas printed there.",
   "On Shabbos Parshas Bo, 3 Shevat 5744 (7 January 1984), the Rebbe held a surprise farbrengen, explaining there were two reasons: Yud Shevat was a week away, and the Tanyas. Near the end he called Rabbi Alpern over, gave him a bottle of mashke, and asked how many Tanyas he planned to print.",
   "\"Eighty-three\" (the Rebbe's kapitel that year, as Derher explains).",
   "The Rebbe: \"Oib du vest machen mer, vet keiner nisht faribel hoben\", \"if you do more, no one will be upset.\"",
   "He raised it to 100 on the spot, and the Rebbe gave a broad smile.",
   "On Sunday morning Rabbi Groner brought a written answer (ma'aneh) with $2,040 \"from the funds of my father-in-law, the Rebbe\": $20 for each city and $40 more toward the presses. More would follow as more communities were added."
  ]
 ],
 [
  "Thirty-three days on the road",
  [
   "They chose 100 small towns. In each, the bochurim printed the Tanya (100 copies per town), studied a portion with the local Jews, and sent the copies back with the delivery company that brought them kosher food. In São Paulo they were bound. They finished in 33 days.",
   "The bochurim introduced a bachelor in one town to a young woman in another, and the two married. In another city they helped a woman write to the Rebbe for children. She later had twins and named them Menachem Mendel, for the Rebbe, and Shabsi, for him.",
   "He landed in New York early on Thursday 13 Adar I 5744 (16 February 1984). As the Rebbe left the Torah reading, in Gan Eden Hatachton (the Rebbe's anteroom), he and others involved presented a leather-bound copy of each of the 100 Tanyas, in an acrylic case with the map of Brazil on its cover. The Rebbe was very pleased.",
   "He gave 100 crisp dollar bills toward the printing, and sums to the others.",
   "He asked whether they would stay for Shabbos and said there would be a farbrengen. At it, he devoted a large part of a sicha to these Tanyas."
  ]
 ],
 [
  "A press in East Germany",
  [
   "That Shabbos he heard that a long-lost cousin had been found in Communist East Germany, and decided to print a Tanya there too. The Rebbe answered without words, by sending him a pocket Tanya printed in Prague. The cousin and his non-Jewish Communist wife agreed to print it on the local Party's presses. Then the wife read, in the Brazilian Chabad magazines he had left, an article about Jews suffering behind the Iron Curtain. An angry letter followed, and the printing was off.",
   "Years later the shliach in Berlin arranged a printing after reunification.",
   "His son Yossi later printed the Tanya on a Communist press in Havana."
  ]
 ],
 [
  "A call from Antarctica",
  [
   "Coming home from East Germany, his plane was diverted to a city two hours from São Paulo. A member of his shul happened to be there, drove him home, and mentioned he had just met an Israeli living in São Paulo, Roy, the architect of the Brazilian base in Antarctica.",
   "Space on the supply ship was strictly limited, so the press went as a gift to the scientists, to print a little newspaper with news from Brazil.",
   "At three o'clock one morning the phone rang: \"Rabbi, I have a kippah on, and the printing of the Tanya is ready. Let's study.\" They studied chapter 5 together.",
   "The ship brought the Tanyas back, they were bound, and one went to the Rebbe with a traveller for Purim. After the Megillah reading Rabbi Groner phoned: the Rebbe was pleased, but since 14 countries had bases there, the title page should say \"Brazilian Base of Antarctica\". Every title page was replaced.",
   "A separate polar printing, reported in February 2012 and made by photographer Meir Alfasi, is a different event nearly three decades later."
  ]
 ],
 [
  "The corner of a letter",
  [
   "A prominent non-Jewish couple, a district attorney and a lawyer, came to one of his classes. Their only daughter, Angela, eleven years old, had four tumours in her head, and treatment around the world had failed. In Adar he wrote to the Rebbe for them, sending the letter by a traveller at the airport. They kept coming to the Tuesday class.",
   "A month later the class greeted them with joy: the doctors said the tumours had disappeared.",
   "Rabbi Alpern never wrote back with the good news, not wanting to take the Rebbe's time. Months later, on the last day of a ten-day stay for Yud-Beis Tammuz, Rabbi Groner handed him a note in the Rebbe's hand asking what had happened to the girl. The note was a torn corner of his own letter from five months before. He sat down in the Merkos office and wrote the end of the story.",
   "Back in Brazil, Angela's mother told him: \"Yesterday was Angela's birthday. She turned twelve…\"",
   "Looking to rent space for the Jewish youth organisation, he rang the owner's bell, and Angela, now a healthy young woman, opened the door. Her parents gave them the property at half the rent.",
   "People ask how Lubavitch will go on. If the Rebbe thought for months about one non-Jewish girl at the other end of the world, he certainly thought about this. And always write the Rebbe good news."
  ]
 ],
 [
  "Suriname and New York",
  [
   "Around 1984 he flew to Suriname to lead a communal Bar Mitzvah for seventeen Jews, broadcast on the country's national television.",
   "On 1 Kislev 5748 (22 November 1987) he spoke at the Kinus Hashluchim (the international conference of shluchim), beneath a banner welcoming the \"First International Conference of Shluchim\" (JEM photo 147956).",
   "Between 5749 and 5752 (1989–92) JEM's photographers recorded him, Rebbetzin Esther and all four children with the Rebbe, mostly at the Sunday dollars.",
   "On Yud Shevat 5750 (Monday 5 February 1990), forty years after the Rebbe's leadership began, he received a Tanya from the Rebbe's hand (JEM 236496)."
  ]
 ],
 [
  "Time for play",
  [
   "In April 2001 Rabbi Alpern founded Projeto Felicidade to bring children with cancer a chance to play and enjoy themselves. More than 2,000 children have participated.",
   "Veja São Paulo covered the project and an art auction at Hebraica that raised funds for it.",
   "The São Paulo State Assembly (ALESP) recognised it and gave Beit Chabad do Brasil its Colar de Honra ao Mérito Legislativo.",

  ]
 ],
 [
  "A visit to the White House",
  [
   "On Monday 25 March 2002 (12 Nissan 5762), ten Chabad shluchim met President George W. Bush in the Oval Office, and Rabbi Alpern was among them. The President signed a ceremonial copy of Proclamation 7534, \"Education and Sharing Day, U.S.A., 2002\", for the Rebbe's 100th birthday.",
   "It was the day after the Rebbe's birthday, 11 Nissan (24 March), on which Beit Chabad do Brasil had inaugurated its new headquarters building in São Paulo.",
   "In his memoir in the March 2013 issue of BC News, Rabbi Alpern takes us back to the White House gates. He arrived at 10:15 for a 10:30 appointment. The delegation had to wait while the president met with the Danish prime minister.",
   "At the meeting, the delegation presented a tzedakah box in the shape of a book.",
   "The photos were later signed by the President. The one of the two of them is inscribed \"To Shabsi Alpern, with best wishes.\"",

  ]
 ],
 [
  "A Majestosa Esther",
  [
   "Rebbetzin Esther Alpern a”h passed away at dawn on Sunday, 5 Menachem Av 5762 (14 July 2002). A tribute records the time as 5:05 a.m. She was active until the end of her more than four decades in Brazil. Friends and students remember her as “A Majestosa Esther.”"
  ]
 ],
 [
  "Recognition in São Paulo",
  [
   "On November 10, 2003, the State of São Paulo awarded Rabbi Alpern the Medalha dos Bandeirantes under Decree 48.228.",
   "He joined Latin American Jewish Congress leaders received by President Lula (World Jewish Congress report).",
   "In Revista Morashá (an article on Unibes) he is quoted on vocational courses and youth programmes."
  ]
 ],
 [
  "A Haggadah from his father’s shul",
  [
   "Rabbi Menachem Mendel Alperin, for more than twenty years rabbi of Chevra Shas in Crown Heights, passed away in 5764 (2004) and is buried on Har HaZeisim.",
   "In that shul's sheimos box the young Shabsi had found a Haggadah, Tzuf Amarim, with a haskama by the Rebbe's father. He later gave it to the Rebbe."
  ]
 ],
 [
  "In his own words",
  [
   "On 23 Cheshvan 5769 (21 November 2008) he gave a workshop at the international Kinus HaShluchim with Rabbi Yoseph Y. Zaltzman and Shimon Pepper. COLlive's headline: \"Recession is good for shlichus\".",
   "On 12 Av 5769 (2 August 2009) he spoke in West Pasco, Florida, on 48 years of shlichus (St. Petersburg Times, by Mindy Rubenstein): \"The cup is almost full. We just need to add a few drops.\"",
   "In Kislev 5771 (November 2010) he recorded his My Encounter with the Rebbe interviews for JEM.",
   "In 5771 (2011) a gala dinner in Brazil marked fifty years of his shlichus.",
   "In July 2013 Projeto Lev published Memórias do Coração. On 27 November 2013 came Beit Chabad's 40th anniversary.",
   "On 29 Shevat 5775 (18 February 2015) he addressed 90 rabbis at Brazil's regional Kinus (COLlive). Brazil's regional Kinus gathers about 85–90 shluchim.",
   "For his eightieth birthday (5776–5777, 2016) the shluchim of São Paulo held a farbrengen with Rabbi Moshe Kotlarsky.",
   "On 21 Iyar 5779 (26 May 2019) he was guest speaker at the memorial and Torah dedication in Cleveland for Rebbetzin Shula Kazen, who had passed away in March 2019 at 96. His brother-in-law Rabbi Moshe Kotlarsky was master of ceremonies."
  ]
 ],
 [
  "Ninety years, sixty-five in Brazil",
  [
   "In September 2019 A Chassidisher Derher published “Building a Country,” a profile of Rabbi Alpern.",
   "A month later Nizan Guanaes wrote about Rabbi Alpern in Folha de S.Paulo. He called him “o empreendedor da fé,” an entrepreneur of faith. He described the rabbi raising money for his charitable work and spoke affectionately of “a sua sinagoga feliz.”",
   "On 3 March 2025 in São Paulo, Rabbi Pessach Kauffman posted the group photo of the 17º Congresso de Shluchim do Rebe. Rabbi Alpern is seated in the front row, fourth from the left.",
   "On 1 Elul 5786 (14 August 2026), Rabbi Alpern celebrated his ninetieth birthday. Sixty-five years had passed since he and Esther stepped off the plane in Rio de Janeiro.",
  ]
 ],
 [
  "The Alpern family",
  [
   "Shabsi was the only child of Rabbi Menachem Mendel and Mrs. Musia Alperin.",
   "He married Esther Kazen in December 1960. For more than forty years they worked together in Brazil.",
   "In São Paulo she taught at Escola Beit Chinuch, gave a weekly Shabbos class for women, led Neshei uBnos Chabad, and founded and edited Chabad News (1973–2002).",
   "The Colel Esther Alpern and the Mina Esther Judaic Library at Chabad of Kansas City carry her name.",
   "Tributes: \"A Majestosa Esther\" (by Penina Metal, from Revista Newsletter, on pt.chabad.org), \"Rebetsin Esther Alpern z\"l\", and \"Uma homenagem a D. Esther Alpern\".",
   "Esther's family: her parents were Rabbi Shlomo Shneur Zalman Kazen and Rebbetzin Shula Shifra Kazen, the Rebbe's shluchim in Cleveland. She had five sisters (Devorah, Henya, Bluma, Rivka and Rochel) and a brother, Rabbi Yosef Yitzchak Kazen, who pioneered Chabad on the internet. Rabbi Moshe Kotlarsky and Rabbi Yossy Goldman became Rabbi Alpern's brothers-in-law.",
   "Rabbi Alpern and Rebbetzin Esther raised four children.",
   "Rabbi Yossi (Yosef Yitzchak) Alpern, shliach at Beit Chabad do Brasil. He would one day print the Tanya on a Communist press in Havana.",
   "Rabbi Michael Alpern, of Kfar Chabad.",
   "Mrs. Sarah Steinmetz and her husband Rabbi Avraham Steinmetz, teachers at Beit Chabad Central.",
   "Mrs. Chana Slonim and her husband Rabbi Zalman Slonim, who lead Beit Chabad Perdizes in São Paulo.",
   "Grandchildren and great-grandchildren: Beit Chabad's bulletin regularly named \"Rabbi Shabsi and Yael Alpern\" among the proud grandparents. By 2016 there were great-grandchildren. Much of the family lives within walking distance of the shul he built.",
   "His wife, Mrs. Yael Alpern, founded Projeto Lev in 2006. Its volunteers make weekly visits to elderly and homebound members of the community, with song, conversation and company. She wrote the preface to Memórias do Coração (July 2013)."
  ]
 ]
];
videos.push(...[{"yt": "zkUOh1hurCM", "title": "A Torah dedication in Cleveland", "len": "38:49", "by": "DansDeals", "text": "Rabbi Alpern speaks at the 2019 memorial for his mother-in-law, Rebbetzin Shula Kazen.", "embed": true}, {"yt": "-MxrqnWxMHs", "title": "Um Tributo ao Rebe", "len": "12:25", "by": "Beit Chabad Curitiba", "text": "A Portuguese-language tribute to the Rebbe.", "embed": true}, {"yt": "_xYUPr1K6Io", "title": "10 Shvat 5783", "len": "9:15", "by": "Rabbi Pessach Kauffman", "text": "Rabbi Alpern speaks for Yud Shevat.", "embed": true}, {"yt": "tA4Qm-7vkFc", "title": "Vort com o Rabino Shabsi Alpern", "len": "7:15", "by": "Rabbi Eliahu Kadosh", "text": "A short Torah thought in Portuguese.", "embed": true}, {"yt": "JSHLBkoxJZY", "title": "Uma data especial", "len": "3:42", "by": "Achdut Online · 52", "text": "Rabbi Alpern marks a special date with the Achdut Online audience.", "embed": true}, {"yt": "SnvKp4_XrwE", "title": "Hebraica Nossa Casa", "len": "5:19", "by": "Clube Hebraica SP", "text": "Rabbi Alpern appears in the São Paulo club’s video series.", "embed": true}, {"yt": "0zd_CTgwqj8", "title": "Palavras de inspiração", "len": "15:54", "by": "Centro Judaico Bait", "text": "Words of encouragement from Rabbi Alpern.", "embed": true}, {"yt": "fsbLxaAPoU0", "title": "Helping sick children", "len": "5:01", "by": "YouTube", "text": "Rabbi Alpern speaks about helping children during illness.", "embed": true}, {"yt": "o7QDUMhPt_I", "title": "Educação", "len": "4:56", "by": "Beit Chabad", "text": "A reflection on education.", "embed": true}, {"yt": "HgDE2ee0Pd4", "title": "Torá", "len": "4:08", "by": "Beit Chabad", "text": "A short talk on Torah.", "embed": true}, {"yt": "4puf9cIzYqI", "title": "Shabat", "len": "4:19", "by": "Beit Chabad", "text": "Rabbi Alpern speaks about Shabbat.", "embed": true}, {"yt": "zMS4A4rh0vA", "title": "Gratidão e bondade", "len": "12:22", "by": "YouTube", "text": "Rabbi Alpern considers gratitude and kindness.", "embed": true}, {"yt": "ByRAXvqsNx0", "title": "Trato Melhor", "len": "1:58", "by": "Beit Chabad Central", "text": "Episode 71 of Conceitos da Vida, recorded in the study.", "embed": true}, {"yt": "G0vH1Ajd74U", "title": "Shofar", "len": "1:19", "by": "YouTube", "text": "A brief teaching about the shofar.", "embed": false}, {"yt": "xswJJDn5YbM", "title": "Como ser feliz", "len": "29:07", "by": "YouTube", "text": "A longer talk on happiness.", "embed": false}]);

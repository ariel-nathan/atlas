// Fictional households use a regional name pool. The labels are deliberately
// short enough for map pins, including at the smallest supported viewport.
type Lexicon = { F:string[]; M:string[]; family:string[]; familyFirst:boolean }
function pool(f:string, m:string, family:string, familyFirst=false):Lexicon {
  return {F:f.split(' '), M:m.split(' '), family:family.split(' '), familyFirst}
}

const names:Record<string,Lexicon> = {
  // Synthetic combinations, informed by the names of tradespeople in the
  // published Amboise account. These are never presented as identified people.
  touraine:pool(
    'Agnès Aline Alix Anne Anthoinette Barbe Béatrix Catherine Cécile Charlotte Claudine Colette Denise Étiennette Françoise Guillemette Isabeau Jacquette Jehanne Laurence Léonarde Louise Madeleine Marion Marguerite Marie Mathurine Michelle Nicole Perrine Perrenelle Renée Robine Yvonne',
    'Adam André Anthoine Aubert Benoist Bernard Bertrand Charles Colin Denis Estienne François Gervais Gilles Guillaume Guy Huguet Jacques Jehan Julien Loys Luc Marc Martin Mathurin Michel Nicolas Noël Olivier Perrin Pierre Raoul René Robin Simon Thomas Vincent Yves',
    'Allard Aubry Barbier Baudry Beaumont Bernard Bertin Besson Blanc Boucher Breton Brun Cartier Chartier Chevalier Colin Cordier Courtois Denis Dubois Dufour Dupont Fontaine Fournier Garnier Girard Guérin Henry Lambert Lavigne Leblanc Leclerc Lefèvre Legrand Lemercier Leroux Leroy Martin Masson Mercier Michel Moreau Morel Olivier Petit Picard Renault Richard Robert Rousseau Simon Thomas'),
  europe:pool(
    'Adèle Agnès Alice Aveline Béatrice Blanche Cécile Charlotte Claire Clémence Colette Constance Éloïse Émilie Éva Florence Gabrielle Héloïse Isabelle Jeanne Juliette Louise Lucie Margot Marie Mathilde Mélisande Odette Perrine Rose Sophie Yvette',
    'Adrien Alain Alexandre Ambroise André Antoine Armand Aubert Augustin Benoît Bernard Bertrand Charles Clément Denis Étienne Félix François Gaston Geoffroy Henri Hugo Jacques Jean Julien Laurent Louis Luc Martin Nicolas Pierre Rémy Simon Théo Vincent Yves',
    'Allard Aubry Barbier Baudry Beaumont Bernard Besson Blanc Boucher Boyer Breton Brun Caron Cartier Chartier Chevalier Clément Colin Cordier Denis Dubois Dufour Dumont Dupont Faure Fontaine Fournier Garnier Giraud Girard Granger Guérin Henry Lambert Laurent Lavigne Leblanc Leclerc Lefèvre Leroy Martin Masson Mercier Meyer Michel Moreau Morel Olivier Petit Picard Renault Richard Robert Roche Rousseau Roux Simon Thomas Vidal'),
  mediterranean:pool(
    'Aelia Agatha Alba Antonia Calista Cassia Chloe Cleo Daria Dione Elena Eleni Flora Gaia Irene Julia Livia Lucrezia Lucia Marina Melina Nina Octavia Petra Sofia Thea Zoe',
    'Adrian Alexis Andreas Antonio Bruno Caius Dario Demetrios Dion Emilio Enzo Felix Flavio Hector Jonas Leon Luca Marco Matteo Niko Paolo Petros Philippos Silvio Theo Titus',
    'Arri Belli Calvi Costa Doria Elia Fabbri Fiori Gallo Greco Leto Marino Melas Mori Nicola Neri Papas Riva Rossi Russo Santis Serra Silvestri Varro Vela Villa Vitali'),
  antiquity:pool(
    'Aelia Agrippina Antonia Aquilia Aurelia Caecilia Camilla Cassia Claudia Cornelia Domitia Drusilla Emilia Fabia Flavia Julia Livia Lucia Marcia Octavia Sabina Valeria',
    'Aelius Appius Aulus Caius Decimus Flavius Gnaeus Julius Lucius Manius Marcus Octavius Paulus Publius Quintus Rufus Sextus Titus Valerius Victor',
    'Albinus Aquila Aurelius Bassus Caecilius Cassius Cato Claudius Cornelius Crispus Decianus Fabius Felix Galba Gracchus Magnus Marcellus Maximus Nero Paulus Rufus Silvanus Tacitus Varro'),
  nile:pool(
    'Amunet Anippe Aya Baket Bent Bintanath Dedi Heka Henut Iset Kiya Maat Merit Mut Nedjem Nefert Neith Nenu Nofret Raia Satiah Senet Tia Tuya',
    'Ahmose Akil Ameny Bek Djehuty Hapu Hori Ibi Imhotep Kha Khufu Menna Nakht Nebra Nefer Osorkon Panehsy Pentu Rami Senenmut Seti Teti User',
    'Abydos Aken Akhet Ankh Aset Bast Dedu Edfu Esna Hetep Huy Iunu Kemet Khonsu Maat Meru Min Mut Nakht Nefer Nekhen Ptah Ra Sa Tawy Thebes Waset'),
  westAfrica:pool(
    'Abena Ada Adama Adjoa Afi Akosua Ama Amina Aminata Aminu Asana Binta Dede Efua Esi Fatou Kadi Kemi Mariam Nala Nana Nia Saran Sira Yaa Yemi',
    'Abasi Amadou Baba Bakari Bayo Boubacar Diallo Femi Ibrahim Idris Kande Kofi Kojo Kwaku Kwame Mensah Musa Oba Osei Oumar Samba Sékou Sidi Tunde Yao',
    'Adebayo Asante Ba Bamba Bello Cisse Coulibaly Danso Diallo Diarra Diop Fall Fofana Kamara Kante Keita Koné Kwesi Mensah Ndiaye Okoro Sangaré Sow Touré Traoré Yeboah'),
  eastAfrica:pool(
    'Adina Almaz Amani Asha Ayana Aziza Baraka Desta Farida Hana Imani Jamila Juma Layla Malaika Mariam Nadra Neema Nia Salama Samira Selam Zaina Zahra',
    'Abdi Abel Amani Amari Baraka Dawit Faraji Hamisi Harun Hassan Juma Kato Khalid Makena Musa Nuru Omari Rashid Said Salim Samuel Tesfaye Yusuf Zuberi',
    'Abebe Ali Bekele Dube Hassan Juma Kamau Kato Kebede Kimani Kiptoo Maina Malik Moyo Mwangi Njoroge Omondi Otieno Saleh Simba Tadesse Wanjiru Yusuf Zewdu'),
  andes:pool(
    'Amaru Chaska Chia Chura Coya Illari Inti Killa Kusi Mayu Miska Nina Ñusta Pacha Qori Sami Sisa Suyana Urpi Wara Wayra Yana Yma',
    'Amaru Amaya Apu Awki Ayar Chaki Cusi Illa Inti Kuntur Lloque Manco Mayta Pachakuti Qori Rumi Sapa Sinchi Tito Tupac Waman Wasi Yupanqui',
    'Apaza Ayala Calla Cancha Chambi Choque Condori Cusco Huanca Huaman Huayta Inga Lazo Mamani Poma Puma Quispe Quispi Rojas Sisa Soto Tanta Tupa Yana Yupanqui'),
  mesoamerica:pool(
    'Akna Alitzel Ameyalli Anaca Citlali Cozamal Itzel Ixchel Izel Kin Malinalli Mayah Melli Nelli Nicte Quetzal Sacnite Tozi Xilonen Xochitl Yaotl Yolotzin',
    'Ahau Ahtziri Akbal Balam Can Cauac Ek Huitzilin Ik Itzam Kaan Kimi Kin Kuk Lamat Metztli Pakal Quetzal Tepoz Tonatiuh Uxmal Xolotl Yax',
    'Akbal Azul Bacab Balam Can Cauac Ceiba Chan Chi Chimal Cocom Coatl Cuauhtli Ek Itza Jaguar Kan Kin May Mazatl Naal Poot Tochtli Tun Uc Xiu Yax'),
  northAmerica:pool(
    'Amber Autumn Cedar Clover Coral Dawn Dove Fern Hazel Iris Ivy Jade Juniper Laurel Lily Maple May Olive Pearl Rose Rowan Ruby Sage Sierra Summer Violet Willow Wren',
    'Alex Ash Birch Cedar Clay Cliff Dale Dylan Flint Forest Heath Jasper Jay Jesse Kai Lee Oak Reed River Robin Rowan Sage Sky Victor Wade Warren West',
    'Archer Baker Brooks Brown Campbell Clarke Cooper Davis Edwards Fisher Foster Green Hill Jackson Johnson Jones Lee Lewis Miller Moore Parker Reed Rivera Smith Taylor Walker Wilson Wright'),
  china:pool(
    'Ai An Bai Bo Chun Dai Dan Fang Fei Fen Hui Jing Lan Lian Ling Mei Min Na Ning Ping Qiao Qiu Rong Shan Shu Tao Wen Xia Xin Yan Ying Yu Yue',
    'An Bo Cheng Chun Da Dong Feng Fu Gang Guang Hai Hao He Hong Hua Jian Jie Jun Kai Lei Liang Lin Long Ming Nan Peng Qing Sheng Tao Wei Wen Wu Xiang Xin Yang Yong Yu Zhi',
    'Bai Cai Chen Cheng Deng Dong Du Feng Fu Gao Gu Guo Han He Hu Huang Jiang Li Liang Lin Liu Lu Luo Ma Meng Qian Qin Shen Song Sun Tang Tian Wang Wei Wu Xu Yang Yu Yuan Zhang Zhao Zhou Zhu', true),
  japan:pool(
    'Ai Aki Akiko Ami Aya Chie Emi Hana Haru Hina Kaede Keiko Kiku Kiyo Koharu Mai Mari Mei Mio Nao Rei Rin Sakura Sora Ume Yui Yuki',
    'Akira Daichi Eiji Haru Haruto Hiro Isao Jin Jun Kaito Ken Koji Makoto Minoru Ren Riku Ryo Shin Sora Taro Yoshi Yuto',
    'Abe Aoki Endo Fujita Goto Hayashi Honda Ikeda Ito Kato Kimura Kobayashi Maeda Matsuda Matsumoto Mori Nakamura Ogawa Saito Sato Shimizu Suzuki Takahashi Tanaka Watanabe Yamamoto Yoshida', true),
  india:pool(
    'Aditi Anjali Anya Asha Chandra Deepa Devi Divya Gauri Indra Jaya Kavita Kiran Leela Meera Mira Nisha Padma Pooja Priya Radha Rani Rekha Sita Sunita Tara Uma Vidya',
    'Aditya Ajay Akash Amit Anand Arjun Ashok Dev Gopal Hari Jai Karan Krishna Manoj Nikhil Om Prakash Rahul Raj Ravi Rohan Sanjay Siddharth Suraj Vijay Vivek',
    'Agarwal Bhat Chandra Das Desai Devi Gupta Iyer Jain Kapoor Khan Kumar Mehta Nair Patel Prasad Rao Reddy Roy Shah Sharma Singh Verma Yadav'),
  mesopotamia:pool(
    'Ala Amat Aya Belit Enhedu Eri Etu Gimila Inanna Ishtar Kubaba Lamassi Lilitu Nanshe Ninsun Puabi Rimtu Shala Shulgi Siduri Sumaya Tabi Taram Uruk',
    'Adad Akkad Amur Anu Ashur Bel Dagan Enki Enlil Etana Hammur Ilu Ishbi Kisurra Marduk Nabu Naram Sargon Shamash Sin Tukulti Utu Warad Zimri',
    'Akkad Amurru An Assur Babel Eanna Enki Eridu Girsu Hatra Isin Kesh Kish Lagash Larsa Mari Nanna Nineveh Nippur Sippar Susa Umma Ur Uruk Zab'),
  oceania:pool(
    'Ala Aroha Ema Hina Kala Kiri Lani Leilani Lila Lita Maia Malia Mana Moana Nani Noelani Rangi Sina Talia Tiare Vai Whetu',
    'Afa Akamu Ari Hemi Ika Ioane Kai Kaleo Koa Laki Mana Manu Maui Mika Nikau Rangi Riki Tama Tane Teo Tui Vili Wiremu',
    'Ahi Aroha Atua Fale Heke Horo Kai Kauri Koa Latu Manu Mata Moana Motu Rangi Rata Ruka Sione Tama Tane Tavita Tui Vai Waka Wira'),
  steppe:pool(
    'Aina Alima Altan Aruna Aysel Bolor Daria Erden Gerel Khulan Kira Nara Nomin Od Oyu Saran Selin Solongo Temul Ulan Yana Zaya',
    'Aidar Ali Altan Arslan Asan Bat Bek Bilge Bold Chuluun Dorj Erden Gan Khan Naran Orkhon Sayan Timur Temur Tengri Tumen Ulug Yel Zorig',
    'Altan Aral Arslan Baatar Bat Bayan Bek Bilegt Bold Borjigin Chuluun Dasht Dorj Erdene Gan Khan Khulan Kulan Naran Ordos Saran Tenger Timur Tumen Ulaan Zaya'),
}

// For time periods predating written records, use invented sounds instead of
// claiming a known name or placing modern surnames in prehistory.
const sounds = 'A Ar En Ena Ha Ia Ka Ki Ku La Le Ma Mi Na Ni No Nu Or Pa Ra Ri Sa Sha Ta Ti Tu Va Wa Ya Zi'.split(' ')
const ends = 'na mi lo ka sa yi ru li mo ra ta ki no la ti to en ia an hu le yo wa et a'.split(' ')
const bands = 'Aru Bai Cuna Dahi Eno Fara Gari Hala Ino Jaya Kora Luma Manu Nara Oka Pala Quen Rika Sora Tala Umi Vero Weni Xai Yola Zuri'.split(' ')

export function residentName(region:string, era:number, sex:'F'|'M', family:number, key:number) {
  const ancient = era < 2 || (era < 4 && region==='europe') || (era < 5 && region==='northAmerica')
  if (ancient) {
    return sounds[key%sounds.length] + ends[Math.floor(key/sounds.length)%ends.length] + ' ' + bands[family%bands.length]
  }
  let bank = names[region] ?? names.europe
  if (region==='mediterranean' && era<4) bank = names.antiquity
  if ((region==='nile' || region==='mesopotamia') && era>=4) bank = names.eastAfrica
  const forename = bank[sex][key%bank[sex].length], surname = bank.family[family%bank.family.length]
  return bank.familyFirst ? surname+' '+forename : forename+' '+surname
}

// Soru bankası + saf oyun mantığı (arayüzsüz; test.js bunu sınar).
// Satır biçimi: Soru|doğru|yanlış|yanlış|yanlış  (şıklar ekranda karıştırılır)
const satir = s => s.trim().split('\n').map(x => x.trim().split('|'));
const ciftler = s => s.trim().split(',').map(x => x.trim().split(':'));

const SORU = {
genel: satir(`
Bir düzinede kaç adet vardır?|12|10|6|24
Satranç tahtasında kaç kare vardır?|64|32|48|81
Gökkuşağında geleneksel olarak kaç renk sayılır?|7|5|6|9
Artık yılda şubat ayı kaç gün çeker?|29|28|30|31
Türkiye'nin uluslararası telefon kodu kaçtır?|+90|+30|+49|+44
Türk alfabesinde kaç harf vardır?|29|26|28|31
Türk alfabesinde kaç ünlü harf vardır?|8|5|6|10
Japonya'nın para birimi hangisidir?|Yen|Won|Yuan|Ringgit
Birleşik Krallık'ın para birimi hangisidir?|Sterlin|Euro|Dolar|Kron
Olimpiyat bayrağında kaç halka vardır?|5|4|6|7
Trafik ışığında "dur" anlamına gelen renk hangisidir?|Kırmızı|Yeşil|Sarı|Mavi
Bir yüzyıl kaç yıldır?|100|10|50|1000
Kan bağışı, ilk yardım ve afet yardımıyla tanınan Türk kuruluşu hangisidir?|Kızılay|Yeşilay|TEMA|TÜBİTAK
Bağımlılıkla mücadele eden Türk kuruluşu hangisidir?|Yeşilay|Kızılay|AFAD|TEMA
Türkiye'de tek acil çağrı numarası hangisidir?|112|911|118|444
Standart bir piyanoda kaç tuş vardır?|88|64|76|100
Bir gün kaç saniyedir?|86.400|3.600|43.200|100.000
Pusulanın kırmızı ucu geleneksel olarak hangi yönü gösterir?|Kuzey|Güney|Doğu|Batı
Birleşmiş Milletler'in genel merkezi hangi şehirdedir?|New York|Cenevre|Paris|Londra
Braille alfabesini kimler kullanır?|Görme engelliler|İşitme engelliler|Denizciler|Pilotlar
Uluslararası imdat çağrısı olarak bilinen Mors işareti hangisidir?|SOS|VIP|FAQ|RIP
İnternet adreslerinde Türkiye'nin ülke kodu hangisidir?|.tr|.tk|.tu|.ty
Origami hangi malzemeyle yapılan sanattır?|Kâğıt|Cam|Ahşap|Kil
Standart bir oyun zarının karşılıklı yüzlerinin toplamı kaçtır?|7|6|8|9
Roma rakamıyla "L" kaçı gösterir?|50|10|100|500
`),
bilim: satir(`
Suyun kimyasal formülü nedir?|H₂O|CO₂|O₂|NaCl
Güneş'e en yakın gezegen hangisidir?|Merkür|Venüs|Mars|Dünya
Güneş sistemindeki en büyük gezegen hangisidir?|Jüpiter|Satürn|Neptün|Uranüs
"Kızıl Gezegen" olarak bilinen gezegen hangisidir?|Mars|Venüs|Jüpiter|Merkür
Dünya'nın doğal uydusu hangisidir?|Ay|Titan|Europa|Phobos
Yetişkin bir insanda normalde kaç kemik bulunur?|206|186|256|306
İnsan vücudunun en büyük organı hangisidir?|Deri|Karaciğer|Akciğer|Beyin
Bitkiler fotosentezde havadan hangi gazı alır?|Karbondioksit|Oksijen|Azot|Helyum
Dünya atmosferinde en çok bulunan gaz hangisidir?|Azot|Oksijen|Karbondioksit|Argon
Deniz seviyesinde saf su kaç °C'de kaynar?|100|90|80|120
Kütle çekim yasasını ortaya koyan bilim insanı kimdir?|Isaac Newton|Louis Pasteur|Marie Curie|Charles Darwin
Görelilik kuramıyla tanınan bilim insanı kimdir?|Albert Einstein|Niels Bohr|Nikola Tesla|Galileo Galilei
Penisilini keşfeden bilim insanı kimdir?|Alexander Fleming|Robert Koch|Edward Jenner|Joseph Lister
İki farklı dalda Nobel Ödülü alan ilk kişi kimdir?|Marie Curie|Albert Einstein|Max Planck|Ernest Rutherford
2015 Nobel Kimya Ödülü'nü paylaşan Türk bilim insanı kimdir?|Aziz Sancar|Cahit Arf|Gazi Yaşargil|Oktay Sinanoğlu
10 liralık banknotta portresi bulunan Türk matematikçi kimdir?|Cahit Arf|Ali Kuşçu|Aziz Sancar|Hulusi Behçet
Kuvvetin SI birimi hangisidir?|Newton|Joule|Watt|Pascal
Elektrik direncinin birimi hangisidir?|Ohm|Volt|Amper|Watt
Kanı vücuda pompalayan organ hangisidir?|Kalp|Böbrek|Dalak|Mide
Işığın boşluktaki hızı yaklaşık kaç km/s'dir?|300.000|150.000|30.000|1.000.000
Depremleri inceleyen bilim dalı hangisidir?|Sismoloji|Meteoroloji|Botanik|Arkeoloji
Oda sıcaklığında sıvı olan metal hangisidir?|Cıva|Demir|Bakır|Alüminyum
Doğada bilinen en sert mineral hangisidir?|Elmas|Kuvars|Topaz|Talk
Kalıtım bilgisini taşıyan molekül hangisidir?|DNA|ATP|Glikoz|İnsülin
Güneş ışığıyla deride üretilen vitamin hangisidir?|D vitamini|C vitamini|K vitamini|A vitamini
`),
cografya: satir(`
Türkiye'nin yüz ölçümü en büyük ili hangisidir?|Konya|Ankara|Sivas|Erzurum
Türkiye'nin yüz ölçümü en küçük ili hangisidir?|Yalova|Kilis|Bartın|Düzce
Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Erciyes|Uludağ|Süphan
Türkiye'nin en büyük gölü hangisidir?|Van Gölü|Tuz Gölü|Beyşehir Gölü|Eğirdir Gölü
Türkiye kaç coğrafi bölgeye ayrılır?|7|5|6|8
Türkiye'de kaç il vardır?|81|67|79|85
Tamamı Türkiye sınırları içinde akan en uzun ırmak hangisidir?|Kızılırmak|Sakarya|Yeşilırmak|Gediz
Peribacalarıyla ünlü Kapadokya'nın merkezinde hangi il vardır?|Nevşehir|Konya|Yozgat|Çorum
Pamukkale travertenleri hangi ildedir?|Denizli|Aydın|Muğla|Burdur
Sümela Manastırı hangi ildedir?|Trabzon|Rize|Artvin|Giresun
Nemrut Dağı'ndaki dev heykeller hangi ildedir?|Adıyaman|Malatya|Şanlıurfa|Mardin
Dünyanın en yüksek dağı hangisidir?|Everest|K2|Kilimanjaro|Mont Blanc
Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu
Yüz ölçümü bakımından en büyük ülke hangisidir?|Rusya|Kanada|Çin|ABD
Yüz ölçümü bakımından en küçük ülke hangisidir?|Vatikan|Monako|San Marino|Malta
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Atacama
En kalabalık kıta hangisidir?|Asya|Afrika|Avrupa|Güney Amerika
Marmara Denizi'ni Ege Denizi'ne bağlayan boğaz hangisidir?|Çanakkale Boğazı|İstanbul Boğazı|Cebelitarık Boğazı|Hürmüz Boğazı
Machu Picchu hangi ülkededir?|Peru|Meksika|Şili|Bolivya
Petra Antik Kenti hangi ülkededir?|Ürdün|Mısır|Lübnan|Irak
Büyük Set Resifi hangi ülkenin kıyısındadır?|Avustralya|Endonezya|Filipinler|Brezilya
0° boylamı hangi yerden geçer?|Greenwich|Paris|Roma|İstanbul
Haritasının biçimi çizmeye benzetilen ülke hangisidir?|İtalya|Yunanistan|İspanya|Portekiz
Victoria Şelalesi hangi kıtadadır?|Afrika|Güney Amerika|Asya|Kuzey Amerika
Türkiye'nin kara sınırı en uzun komşusu hangisidir?|Suriye|İran|Irak|Bulgaristan
`),
sanat: satir(`
"Mona Lisa" tablosunun ressamı kimdir?|Leonardo da Vinci|Michelangelo|Raffaello|Rembrandt
"Yıldızlı Gece" tablosunun ressamı kimdir?|Vincent van Gogh|Claude Monet|Paul Cézanne|Henri Matisse
"Guernica" tablosunun ressamı kimdir?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco Goya
"Kaplumbağa Terbiyecisi" kimin eseridir?|Osman Hamdi Bey|Şeker Ahmed Paşa|İbrahim Çallı|Hoca Ali Rıza
Mona Lisa hangi müzede sergilenir?|Louvre|Prado|British Museum|Uffizi
"Çığlık" tablosunun ressamı kimdir?|Edvard Munch|Gustav Klimt|Paul Klee|Egon Schiele
"Düşünen Adam" heykelinin heykeltıraşı kimdir?|Auguste Rodin|Donatello|Michelangelo|Bernini
Eriyen saatleriyle tanınan "Belleğin Azmi" kimin eseridir?|Salvador Dalí|René Magritte|Pablo Picasso|Max Ernst
Selimiye Camii'nin mimarı kimdir?|Mimar Sinan|Sedefkâr Mehmed Ağa|Mimar Kemaleddin|Vedat Tek
Sultanahmet Camii'nin mimarı kimdir?|Sedefkâr Mehmed Ağa|Mimar Sinan|Davud Ağa|Balyan Kardeşler
Su yüzeyine boya serpilerek yapılan geleneksel sanat hangisidir?|Ebru|Hat|Tezhip|Minyatür
Güzel yazı yazma sanatına ne ad verilir?|Hat|Tezhip|Ebru|Çini
"9. Senfoni"yi sağırken tamamlayan besteci kimdir?|Beethoven|Mozart|Bach|Chopin
"Türk Marşı" adıyla bilinen piyano eserinin bestecisi kimdir?|Mozart|Vivaldi|Haydn|Liszt
"Dört Mevsim" konçertolarının bestecisi kimdir?|Vivaldi|Bach|Verdi|Handel
"Kuğu Gölü" balesinin bestecisi kimdir?|Çaykovski|Stravinski|Prokofyev|Debussy
"Uzun İnce Bir Yoldayım" kimin eseridir?|Âşık Veysel|Neşet Ertaş|Âşık Mahzuni Şerif|Pir Sultan Abdal
"Bozkırın Tezenesi" olarak anılan sanatçı kimdir?|Neşet Ertaş|Âşık Veysel|Zeki Müren|Barış Manço
Sistine Şapeli'nin tavan fresklerini kim yapmıştır?|Michelangelo|Botticelli|Tiziano|Caravaggio
Standart bir kemanda kaç tel vardır?|4|5|6|7
İki ana rengin, sarı ile mavinin karışımından hangi renk oluşur?|Yeşil|Mor|Turuncu|Kahverengi
Karagöz'ün gölge oyunundaki arkadaşı kimdir?|Hacivat|Kavuklu|Pişekâr|İbiş
Ortaoyununun iki ana kişisinden biri hangisidir?|Kavuklu|Hacivat|Keloğlan|Nasreddin Hoca
"Nilüferler" tablo dizisiyle tanınan izlenimci ressam kimdir?|Claude Monet|Edgar Degas|Paul Gauguin|Édouard Manet
`),
sinema: satir(`
"Hababam Sınıfı"nda Kel Mahmut'u kim canlandırmıştır?|Münir Özkul|Kemal Sunal|Şener Şen|Adile Naşit
"Hababam Sınıfı"nda İnek Şaban'ı kim canlandırmıştır?|Kemal Sunal|Tarık Akan|Halit Akçatepe|İlyas Salman
"Hababam Sınıfı"nda Hafize Ana'yı kim canlandırmıştır?|Adile Naşit|Ayşen Gruda|Müjde Ar|Türkan Şoray
"Hababam Sınıfı" filmi hangi yazarın eserinden uyarlanmıştır?|Rıfat Ilgaz|Aziz Nesin|Yaşar Kemal|Orhan Kemal
"Selvi Boylum Al Yazmalım" filminde Asya'yı kim canlandırmıştır?|Türkan Şoray|Fatma Girik|Hülya Koçyiğit|Filiz Akın
"Selvi Boylum Al Yazmalım" hangi yazarın eserinden uyarlanmıştır?|Cengiz Aytmatov|Yaşar Kemal|Tolstoy|Sabahattin Ali
"Kış Uykusu" ile Altın Palmiye kazanan yönetmen kimdir?|Nuri Bilge Ceylan|Zeki Demirkubuz|Fatih Akın|Semih Kaplanoğlu
"G.O.R.A." filminin başrol oyuncusu ve senaristi kimdir?|Cem Yılmaz|Ata Demirer|Yılmaz Erdoğan|Şahan Gökbakar
"Vizontele" filminin senaristi kimdir?|Yılmaz Erdoğan|Cem Yılmaz|Çağan Irmak|Ferzan Özpetek
"Babam ve Oğlum" filminin yönetmeni kimdir?|Çağan Irmak|Yavuz Turgul|Ömer Vargı|Sinan Çetin
"Eşkıya" filminde Baran'ı kim canlandırmıştır?|Şener Şen|Uğur Yücel|Kadir İnanır|Cüneyt Arkın
"Titanik" (1997) filminin yönetmeni kimdir?|James Cameron|Steven Spielberg|Ridley Scott|Martin Scorsese
"Jurassic Park" (1993) filminin yönetmeni kimdir?|Steven Spielberg|George Lucas|James Cameron|Tim Burton
"Yüzüklerin Efendisi" üçlemesinin yönetmeni kimdir?|Peter Jackson|Christopher Nolan|Guillermo del Toro|Sam Raimi
"Inception" (Başlangıç) filminin yönetmeni kimdir?|Christopher Nolan|David Fincher|Denis Villeneuve|Quentin Tarantino
Harry Potter'ı sinemada kim canlandırmıştır?|Daniel Radcliffe|Rupert Grint|Elijah Wood|Tom Felton
"Matrix" filminde Neo'yu kim canlandırmıştır?|Keanu Reeves|Will Smith|Brad Pitt|Tom Cruise
"Baba" (1972) filminde Vito Corleone'yi kim canlandırmıştır?|Marlon Brando|Al Pacino|Robert De Niro|James Caan
Akademi Ödülleri'nin yaygın adı nedir?|Oscar|Emmy|Grammy|Tony
Mickey Mouse'u yaratan isimlerden hangisi şirkete adını vermiştir?|Walt Disney|Stan Lee|Hayao Miyazaki|Jim Henson
"Ruhların Kaçışı" animasyonunun yönetmeni kimdir?|Hayao Miyazaki|Akira Kurosawa|Makoto Shinkai|Satoshi Kon
"Kayıp Balık Nemo"da Nemo hangi tür balıktır?|Palyaço balığı|Kılıç balığı|Köpek balığı|Japon balığı
"Diriliş: Ertuğrul" dizisinin başrol oyuncusu kimdir?|Engin Altan Düzyatan|Burak Özçivit|Kıvanç Tatlıtuğ|Halit Ergenç
Örümcek Adam'ın gerçek adı nedir?|Peter Parker|Bruce Wayne|Clark Kent|Tony Stark
`),
spor: satir(`
Bir futbol takımı sahaya kaç kişiyle çıkar?|11|10|9|12
Bir basketbol takımı sahada kaç kişiyle oynar?|5|6|7|4
Bir voleybol takımı sahada kaç kişiyle oynar?|6|5|7|8
Bir hentbol takımı sahada kaleciyle birlikte kaç kişiyle oynar?|7|6|5|8
Bir futbol maçının normal süresi kaç dakikadır?|90|80|100|120
Türkiye A Millî Futbol Takımı 2002 Dünya Kupası'nı kaçıncı bitirdi?|3.|2.|4.|5.
2000'de UEFA Kupası'nı kazanan Türk takımı hangisidir?|Galatasaray|Fenerbahçe|Beşiktaş|Trabzonspor
"Cep Herkülü" lakaplı halterci kimdir?|Naim Süleymanoğlu|Halil Mutlu|Taner Sağır|Hafız Süleymanoğlu
2022 FIFA Dünya Kupası'nı hangi ülke kazandı?|Arjantin|Fransa|Hırvatistan|Brezilya
2018 FIFA Dünya Kupası'nı hangi ülke kazandı?|Fransa|Hırvatistan|Almanya|Belçika
Erkekler futbol dünya kupasını en çok kazanan ülke hangisidir?|Brezilya|Almanya|İtalya|Arjantin
Maraton koşusunun resmî uzunluğu yaklaşık kaç km'dir?|42,2|21,1|40|50
Yaz Olimpiyatları kaç yılda bir düzenlenir?|4|2|3|5
Modern Olimpiyatların ilki 1896'da nerede yapıldı?|Atina|Paris|Londra|Roma
100 metre dünya rekorunu 9,58 saniyeyle kıran atlet kimdir?|Usain Bolt|Carl Lewis|Tyson Gay|Yohan Blake
Wimbledon hangi spor dalının turnuvasıdır?|Tenis|Golf|Kriket|Badminton
Tarihî Kırkpınar Güreşleri hangi ilde yapılır?|Edirne|Antalya|Bursa|Kırklareli
Fransa Bisiklet Turu'nda genel lider hangi renk mayo giyer?|Sarı|Yeşil|Pembe|Beyaz
Basketbolda çizginin gerisinden atılan uzak isabet kaç sayıdır?|3|2|4|1
Judo hangi ülkede doğmuştur?|Japonya|Çin|Güney Kore|Tayland
Tekvando hangi ülke kökenlidir?|Kore|Japonya|Çin|Vietnam
"Filenin Sultanları" hangi millî takımın lakabıdır?|Kadın voleybol|Kadın basketbol|Kadın futbol|Kadın hentbol
Tokyo 2020'de okçulukta altın madalya kazanan Türk sporcu kimdir?|Mete Gazoz|Busenaz Sürmeneli|Taha Akgül|Yasemin Adar
Satrançta yalnızca çapraz giden taş hangisidir?|Fil|Kale|At|Piyon
`),
tarih: satir(`
İstanbul hangi yıl fethedildi?|1453|1071|1299|1517
Malazgirt Meydan Muharebesi hangi yıl yapıldı?|1071|1176|1243|1402
Türkiye Cumhuriyeti hangi tarihte ilan edildi?|29 Ekim 1923|23 Nisan 1920|30 Ağustos 1922|19 Mayıs 1919
TBMM hangi tarihte açıldı?|23 Nisan 1920|29 Ekim 1923|19 Mayıs 1919|24 Temmuz 1923
Mustafa Kemal Paşa 19 Mayıs 1919'da nereye çıktı?|Samsun|Sinop|Trabzon|İzmir
Osmanlı Devleti'nin kurucusu kimdir?|Osman Bey|Orhan Bey|Ertuğrul Gazi|I. Murad
Son Osmanlı padişahı kimdir?|VI. Mehmed|II. Abdülhamid|V. Mehmed|Abdülaziz
Osmanlı tahtında en uzun süre kalan padişah kimdir?|Kanuni Sultan Süleyman|Fatih Sultan Mehmed|II. Abdülhamid|IV. Mehmed
Ankara Savaşı'nda Yıldırım Bayezid'i kim yendi?|Timur|Uzun Hasan|Şah İsmail|Cengiz Han
Kadeş Antlaşması hangi iki devlet arasında yapıldı?|Hitit - Mısır|Sümer - Akad|Lidya - Pers|Asur - Babil
Hititlerin başkenti neresiydi?|Hattuşa|Sardes|Gordion|Tuşpa
Çivi yazısını geliştiren uygarlık hangisidir?|Sümerler|Lidyalılar|Fenikeliler|Romalılar
Parayı ilk basan uygarlık olarak kabul edilen hangisidir?|Lidyalılar|Hititler|Urartular|Frigler
Fransız Devrimi hangi yıl başladı?|1789|1776|1815|1848
I. Dünya Savaşı hangi yıl başladı?|1914|1912|1918|1939
II. Dünya Savaşı hangi yıl sona erdi?|1945|1918|1939|1950
Berlin Duvarı hangi yıl yıkıldı?|1989|1961|1979|1995
Ay'a ilk ayak basan insan kimdir?|Neil Armstrong|Yuri Gagarin|Buzz Aldrin|John Glenn
Uzaya çıkan ilk insan kimdir?|Yuri Gagarin|Neil Armstrong|Alan Shepard|Valentina Tereşkova
Lozan Barış Antlaşması hangi yıl imzalandı?|1923|1920|1918|1936
Türk kadını milletvekili seçme ve seçilme hakkını hangi yıl kazandı?|1934|1923|1946|1950
Büyük Taarruz hangi ayda başladı?|Ağustos|Mayıs|Ekim|Mart
Göbeklitepe hangi ildedir?|Şanlıurfa|Mardin|Diyarbakır|Gaziantep
Türkiye Cumhuriyeti'nin ikinci cumhurbaşkanı kimdir?|İsmet İnönü|Celâl Bayar|Fevzi Çakmak|Cemal Gürsel
Harf Devrimi hangi yıl yapıldı?|1928|1923|1934|1938
`),
hayvan: satir(`
Karada yaşayan en hızlı hayvan hangisidir?|Çita|Aslan|Ceylan|At
Dünyanın en büyük hayvanı hangisidir?|Mavi balina|Afrika fili|Balina köpek balığı|Zürafa
En uzun boylu kara hayvanı hangisidir?|Zürafa|Fil|Deve|Deve kuşu
Uçabilen tek memeli hangisidir?|Yarasa|Uçan sincap|Penguen|Yusufçuk
Yaşayan en büyük kuş hangisidir?|Deve kuşu|Kartal|Albatros|Emu
Örümceklerin kaç bacağı vardır?|8|6|10|12
Böceklerin kaç bacağı vardır?|6|8|4|10
Ahtapotun kaç kolu vardır?|8|6|10|12
Ahtapotun kaç kalbi vardır?|3|1|2|4
Penguenler doğal olarak ağırlıklı hangi yarım kürede yaşar?|Güney|Kuzey|Batı|Doğu
Pandanın ana besini nedir?|Bambu|Balık|Bal|Okaliptüs
Koalanın ana besini nedir?|Okaliptüs yaprağı|Bambu|Muz|Çimen
Kendi rengini değiştirebilmesiyle tanınan sürüngen hangisidir?|Bukalemun|Kaplumbağa|Timsah|Kobra
Arılar bal yapmak için çiçeklerden ne toplar?|Nektar|Reçine|Yaprak|Tohum
Hangisi memelidir?|Yunus|Köpek balığı|Penguen|Timsah
Kangurunun doğal yaşam alanı hangi kıtadır?|Avustralya|Afrika|Asya|Güney Amerika
Tırtıl başkalaşım geçirince ne olur?|Kelebek|Arı|Çekirge|Karınca
Dişi atın adı nedir?|Kısrak|Aygır|Tay|Katır
Atın yavrusuna ne ad verilir?|Tay|Buzağı|Oğlak|Kuzu
Van kedisinin en bilinen özelliği nedir?|Göz renklerinin farklı olabilmesi|Kuyruksuz olması|Tüysüz olması|Çizgili olması
Kangal köpeği adını hangi ildeki ilçeden alır?|Sivas|Tokat|Kayseri|Erzincan
Dünyanın en büyük kertenkele türü hangisidir?|Komodo ejderi|İguana|Bukalemun|Geko
`),
gastro: satir(`
Tahin hangi bitkiden elde edilir?|Susam|Nohut|Ceviz|Ayçiçeği
Humusun ana malzemesi nedir?|Nohut|Mercimek|Bakla|Bezelye
Guacamole hangi meyveyle yapılır?|Avokado|Mango|Kivi|Muz
Sushi hangi ülkenin mutfağına aittir?|Japonya|Çin|Tayland|Güney Kore
Paella hangi ülkenin yemeğidir?|İspanya|İtalya|Portekiz|Yunanistan
Kruvasan hangi ülke mutfağıyla özdeşleşmiştir?|Fransa|İngiltere|İsveç|Polonya
Mantısıyla ünlü il hangisidir?|Kayseri|Bursa|Trabzon|Edirne
Baklavası coğrafi işaretli olan il hangisidir?|Gaziantep|Konya|İzmir|Samsun
Cağ kebabı hangi ilimizle özdeşleşmiştir?|Erzurum|Adana|Bursa|Tokat
İskender kebap hangi ilimizle özdeşleşmiştir?|Bursa|Şanlıurfa|Hatay|Eskişehir
Mesir macunu hangi ilin geleneksel ürünüdür?|Manisa|Aydın|Kütahya|Amasya
Cezerye hangi ilimizle özdeşleşmiştir?|Mersin|Rize|Malatya|Çanakkale
Kayısısıyla ünlü il hangisidir?|Malatya|Amasya|Aydın|Giresun
Türkiye'de çay üretimiyle özdeşleşen il hangisidir?|Rize|Bolu|Sinop|Zonguldak
Safran hangi bitkinin parçasından elde edilir?|Çiğdem türü bir çiçeğin tepeciği|Bir ağacın kabuğu|Bir baklagilin tohumu|Bir yosunun yaprağı
Yoğurt elde etmek için süte ne yapılır?|Mayalanır|Dondurulur|Damıtılır|Tuzlanıp kurutulur
Tarçın bitkinin hangi kısmından elde edilir?|Kabuk|Kök|Yaprak|Çiçek
Pesto sosunun ana otu hangisidir?|Fesleğen|Nane|Dereotu|Kekik
Çikolatanın ham maddesi hangisidir?|Kakao çekirdeği|Kahve çekirdeği|Keçiboynuzu|Vanilya çubuğu
Mozzarella hangi ülke kökenli bir peynirdir?|İtalya|Fransa|Hollanda|İsviçre
Gouda peyniri adını hangi ülkedeki şehirden alır?|Hollanda|Belçika|Danimarka|Almanya
`),
edebiyat: satir(`
İstiklal Marşı'nın şairi kimdir?|Mehmet Âkif Ersoy|Yahya Kemal Beyatlı|Namık Kemal|Ziya Gökalp
"İnce Memed" romanının yazarı kimdir?|Yaşar Kemal|Orhan Kemal|Kemal Tahir|Fakir Baykurt
"Kürk Mantolu Madonna" romanının yazarı kimdir?|Sabahattin Ali|Peyami Safa|Oğuz Atay|Ahmet Hamdi Tanpınar
"Tutunamayanlar" romanının yazarı kimdir?|Oğuz Atay|Yusuf Atılgan|Orhan Pamuk|Bilge Karasu
"Saatleri Ayarlama Enstitüsü"nün yazarı kimdir?|Ahmet Hamdi Tanpınar|Sait Faik Abasıyanık|Oğuz Atay|Refik Halit Karay
"Çalıkuşu" romanının yazarı kimdir?|Reşat Nuri Güntekin|Halide Edib Adıvar|Yakup Kadri Karaosmanoğlu|Hüseyin Rahmi Gürpınar
"Sinekli Bakkal" romanının yazarı kimdir?|Halide Edib Adıvar|Reşat Nuri Güntekin|Peyami Safa|Adalet Ağaoğlu
Nobel Edebiyat Ödülü alan ilk Türk yazar kimdir?|Orhan Pamuk|Yaşar Kemal|Nâzım Hikmet|Elif Şafak
"Aşk-ı Memnu" romanının yazarı kimdir?|Halit Ziya Uşaklıgil|Mehmet Rauf|Namık Kemal|Ahmet Mithat Efendi
"Otuz Beş Yaş" şiirinin şairi kimdir?|Cahit Sıtkı Tarancı|Orhan Veli Kanık|Cemal Süreya|Attilâ İlhan
"Memleketimden İnsan Manzaraları" kimin eseridir?|Nâzım Hikmet|Orhan Veli Kanık|Ahmed Arif|Turgut Uyar
"Mesnevî" kimin eseridir?|Mevlânâ|Yunus Emre|Hacı Bektaş Velî|Fuzûlî
"Kutadgu Bilig"in yazarı kimdir?|Yusuf Has Hacib|Kaşgarlı Mahmud|Edib Ahmed Yüknekî|Ahmed Yesevî
"Dîvânu Lugâti't-Türk"ün yazarı kimdir?|Kaşgarlı Mahmud|Yusuf Has Hacib|Ali Şîr Nevâî|Evliya Çelebi
Osmanlı döneminin ünlü "Seyahatnâme"si kimin eseridir?|Evliya Çelebi|Kâtip Çelebi|Piri Reis|Nâbî
"Suç ve Ceza"nın yazarı kimdir?|Dostoyevski|Tolstoy|Çehov|Gogol
"Savaş ve Barış"ın yazarı kimdir?|Tolstoy|Dostoyevski|Turgenyev|Puşkin
"Sefiller"in yazarı kimdir?|Victor Hugo|Émile Zola|Balzac|Stendhal
"Don Kişot"un yazarı kimdir?|Cervantes|Dante|Shakespeare|Lorca
"Hamlet"in yazarı kimdir?|Shakespeare|Goethe|Molière|Oscar Wilde
"Küçük Prens"in yazarı kimdir?|Antoine de Saint-Exupéry|Jules Verne|Albert Camus|Lewis Carroll
"Dönüşüm"ün yazarı kimdir?|Franz Kafka|Hermann Hesse|Stefan Zweig|Thomas Mann
"1984" romanının yazarı kimdir?|George Orwell|Aldous Huxley|Ray Bradbury|H. G. Wells
`),
soz: satir(`
"Damlaya damlaya ... olur."|göl|sel|deniz|ırmak
"Sakla samanı, gelir ..."|zamanı|yamanı|dumanı|harmanı
"Ağaç yaşken ..."|eğilir|kesilir|dikilir|sulanır
"Bir elin nesi var, iki elin ... var."|sesi|gücü|işi|hüneri
"Ak akçe kara ... içindir."|gün|kış|gece|yol
"Komşu komşunun ... muhtaçtır."|külüne|sözüne|suyuna|evine
"Üzüm üzüme baka baka ..."|kararır|tatlanır|olgunlaşır|kurur
"Gülü seven ... katlanır."|dikenine|kokusuna|solmasına|rengine
"Dost kara ... belli olur."|günde|kışta|gecede|yolda
"Taşıma su ile ... dönmez."|değirmen|dünya|çark|tekerlek
"Ayağını ... göre uzat."|yorganına|yatağına|boyuna|odana
"Bin bilsen de bir ... danış."|bilene|dostuna|büyüğe|komşuna
"Mart kapıdan baktırır, ... yaktırır."|kazma kürek|odun kömür|soba|mum
"Etekleri zil çalmak" deyimi ne anlatır?|Çok sevinmek|Çok korkmak|Çok yorulmak|Çok kızmak
"Kulak misafiri olmak" ne demektir?|Konuşulanı istemeden dinlemek|Davetsiz eve gitmek|Sessiz kalmak|Yanlış duymak
"Göz boyamak" ne demektir?|Kötüyü iyi gibi gösterip aldatmak|Makyaj yapmak|Dikkatle bakmak|Çok beğenmek
"Ağzı kulaklarına varmak" ne demektir?|Çok sevinmek|Çok konuşmak|Bağırmak|Şaşırmak
"Pabucu dama atılmak" ne demektir?|Gözden düşmek|Evden taşınmak|Ayakkabısını kaybetmek|Zengin olmak
"İpe un sermek" ne demektir?|Bahane uydurup işi yapmamak|Çok çalışmak|Ekmek yapmak|Cömert davranmak
"Küplere binmek" ne demektir?|Çok öfkelenmek|Çok eğlenmek|Zengin olmak|Yükselmek
`),
};

// Doğru yazım: ilk sözcük doğru, diğer üçü yanlış
const YAZIM = satir(`
yalnız|yanlız|yalnıs|yanlıs
yanlış|yalnış|yanliş|yalnıs
herkes|herkez|herkeş|her kes
kirpik|kiprik|kirpig|kiprig
şoför|şöför|şofor|şöfor
egzoz|egzos|eksoz|eksos
sürpriz|süpriz|sürpiriz|süpiriz
orijinal|orjinal|orijnal|orjınal
tıraş|traş|tıraj|traj
laboratuvar|labaratuvar|laboratuar|laburatuvar
meyve|meyva|meğve|meyfe
poğaça|poaça|pohaça|boğaça
eşofman|eşortman|eşorfman|eşofben
unvan|ünvan|unvam|ünvam
kılavuz|klavuz|kılağuz|klağuz
birçok|bir çok|birçog|bir cok
hiçbir|hiç bir|hicbir|hişbir
asansör|asansor|asensör|asansür
entelektüel|entellektüel|entelektuel|entellektuel
matematik|matamatik|metematik|matemetik
`);

const BASKENT = ciftler(`Fransa:Paris, Almanya:Berlin, İtalya:Roma, İspanya:Madrid, Portekiz:Lizbon, Yunanistan:Atina, Bulgaristan:Sofya, Romanya:Bükreş, Macaristan:Budapeşte, Avusturya:Viyana, Polonya:Varşova, Çekya:Prag, Norveç:Oslo, İsveç:Stockholm, Finlandiya:Helsinki, Danimarka:Kopenhag, İzlanda:Reykjavik, İrlanda:Dublin, Belçika:Brüksel, İsviçre:Bern, Rusya:Moskova, Ukrayna:Kiev, Sırbistan:Belgrad, Hırvatistan:Zagreb, Arnavutluk:Tiran, Bosna-Hersek:Saraybosna, Azerbaycan:Bakü, Gürcistan:Tiflis, Ermenistan:Erivan, İran:Tahran, Irak:Bağdat, Suriye:Şam, Lübnan:Beyrut, Ürdün:Amman, Mısır:Kahire, Suudi Arabistan:Riyad, Katar:Doha, Pakistan:İslamabad, Hindistan:Yeni Delhi, Çin:Pekin, Japonya:Tokyo, Güney Kore:Seul, Moğolistan:Ulanbator, Tayland:Bangkok, Vietnam:Hanoi, Avustralya:Canberra, Yeni Zelanda:Wellington, Kanada:Ottawa, ABD:Washington, Brezilya:Brasilia, Arjantin:Buenos Aires, Şili:Santiago, Peru:Lima, Kolombiya:Bogota, Küba:Havana, Fas:Rabat, Tunus:Tunus, Cezayir:Cezayir, Kenya:Nairobi, Etiyopya:Addis Ababa, Özbekistan:Taşkent, Türkmenistan:Aşkabat, Kırgızistan:Bişkek`)
  .filter(([u, b]) => u !== b);
const IL = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Amasya,Ankara,Antalya,Artvin,Aydın,Balıkesir,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkâri,Hatay,Isparta,Mersin,İstanbul,İzmir,Kars,Kastamonu,Kayseri,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Kahramanmaraş,Mardin,Muğla,Muş,Nevşehir,Niğde,Ordu,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Tekirdağ,Tokat,Trabzon,Tunceli,Şanlıurfa,Uşak,Van,Yozgat,Zonguldak,Aksaray,Bayburt,Karaman,Kırıkkale,Batman,Şırnak,Bartın,Ardahan,Iğdır,Yalova,Karabük,Kilis,Osmaniye,Düzce'
  .split(',').map((ad, i) => [String(i + 1).padStart(2, '0'), ad]);
const ELEMENT = ciftler(`H:Hidrojen, He:Helyum, Li:Lityum, C:Karbon, N:Azot, O:Oksijen, F:Flor, Ne:Neon, Na:Sodyum, Mg:Magnezyum, Al:Alüminyum, Si:Silisyum, P:Fosfor, S:Kükürt, Cl:Klor, Ar:Argon, K:Potasyum, Ca:Kalsiyum, Ti:Titanyum, Cr:Krom, Mn:Mangan, Fe:Demir, Co:Kobalt, Ni:Nikel, Cu:Bakır, Zn:Çinko, Ag:Gümüş, Sn:Kalay, I:İyot, Pt:Platin, Au:Altın, Hg:Cıva, Pb:Kurşun, U:Uranyum`);
const DIL = {
  ingilizce: ['İngilizce', ciftler(`apple:elma, water:su, bread:ekmek, house:ev, book:kitap, school:okul, teacher:öğretmen, window:pencere, door:kapı, table:masa, chair:sandalye, milk:süt, dog:köpek, cat:kedi, bird:kuş, horse:at, fish:balık, tree:ağaç, flower:çiçek, sun:güneş, moon:ay, star:yıldız, rain:yağmur, snow:kar, mountain:dağ, sea:deniz, river:nehir, road:yol, city:şehir, village:köy, hand:el, eye:göz, heart:kalp, friend:arkadaş, brother:erkek kardeş, daughter:kız evlat, happy:mutlu, sad:üzgün, big:büyük, small:küçük, fast:hızlı, slow:yavaş, cheap:ucuz, expensive:pahalı, bridge:köprü, key:anahtar, knife:bıçak, spoon:kaşık, egg:yumurta, cheese:peynir`)],
  almanca: ['Almanca', ciftler(`Wasser:su, Brot:ekmek, Haus:ev, Buch:kitap, Schule:okul, Lehrer:öğretmen, Fenster:pencere, Tür:kapı, Tisch:masa, Stuhl:sandalye, Milch:süt, Hund:köpek, Katze:kedi, Vogel:kuş, Baum:ağaç, Blume:çiçek, Sonne:güneş, Mond:ay, Regen:yağmur, Schnee:kar, Berg:dağ, Fluss:nehir, Stadt:şehir, Hand:el, Auge:göz, Herz:kalp, Freund:arkadaş, Apfel:elma, Käse:peynir, Schlüssel:anahtar`)],
  ispanyolca: ['İspanyolca', ciftler(`agua:su, pan:ekmek, casa:ev, libro:kitap, escuela:okul, ventana:pencere, puerta:kapı, mesa:masa, silla:sandalye, leche:süt, perro:köpek, gato:kedi, pájaro:kuş, árbol:ağaç, flor:çiçek, sol:güneş, luna:ay, lluvia:yağmur, nieve:kar, montaña:dağ, río:nehir, ciudad:şehir, mano:el, ojo:göz, corazón:kalp, amigo:arkadaş, manzana:elma, queso:peynir, llave:anahtar, huevo:yumurta`)],
  fransizca: ['Fransızca', ciftler(`eau:su, pain:ekmek, maison:ev, livre:kitap, école:okul, fenêtre:pencere, porte:kapı, table:masa, chaise:sandalye, lait:süt, chien:köpek, chat:kedi, oiseau:kuş, arbre:ağaç, fleur:çiçek, soleil:güneş, lune:ay, pluie:yağmur, neige:kar, montagne:dağ, mer:deniz, ville:şehir, main:el, œil:göz, cœur:kalp, ami:arkadaş, pomme:elma, fromage:peynir, clé:anahtar, œuf:yumurta`)],
  arapca: ['Arapça', ciftler(`ماء:su, خبز:ekmek, بيت:ev, كتاب:kitap, مدرسة:okul, باب:kapı, نافذة:pencere, حليب:süt, كلب:köpek, قطة:kedi, شجرة:ağaç, زهرة:çiçek, شمس:güneş, قمر:ay, مطر:yağmur, جبل:dağ, بحر:deniz, نهر:nehir, مدينة:şehir, يد:el, عين:göz, قلب:kalp, صديق:arkadaş, تفاحة:elma, مفتاح:anahtar`)],
};

// ---- Rastgelelik (etkinlikler herkeste aynı gün aynı olsun diye tohumlanabilir) ----
function tohumlu(metin) {
  let a = 2166136261;
  for (const c of metin) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function karistir(dizi, r = Math.random) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

const ciftSoru = (liste, metin) => r => liste.map(([a, b]) =>
  [metin(a), b, ...karistir([...new Set(liste.map(x => x[1]))].filter(x => x !== b), r).slice(0, 3)]);

function dortIslem(r) {
  const s = (a, b) => a + Math.floor(r() * (b - a + 1));
  return Array.from({ length: 40 }, () => {
    const tur = s(0, 3); let a, b, c, im;
    if (tur === 0) { a = s(12, 99); b = s(12, 99); c = a + b; im = '+'; }
    else if (tur === 1) { b = s(11, 60); c = s(11, 60); a = b + c; im = '−'; }
    else if (tur === 2) { a = s(3, 15); b = s(3, 12); c = a * b; im = '×'; }
    else { b = s(3, 12); c = s(4, 15); a = b * c; im = '÷'; }
    return [`${a} ${im} ${b} = ?`, ...[c, c + 10, c > 3 ? c - 1 - s(0, 1) : c + 3, c + s(1, 4)].map(String)];
  });
}

// ana: karşılıklı modda da seçilebilen ana kategori; ust: puanın yazıldığı ana kategori
const KAT = {
  genel:     { ad: 'Genel Kültür', ikon: '💡', renk: '#a16207', ana: 1 },
  bilim:     { ad: 'Bilim', ikon: '🧪', renk: '#4d7c0f', ana: 1 },
  cografya:  { ad: 'Coğrafya', ikon: '🌍', renk: '#0369a1', ana: 1 },
  sanat:     { ad: 'Sanat', ikon: '🎨', renk: '#c2410c', ana: 1 },
  sinema:    { ad: 'Sinema TV', ikon: '🎬', renk: '#9333ea', ana: 1 },
  spor:      { ad: 'Spor', ikon: '⚽', renk: '#0e7490', ana: 1 },
  tarih:     { ad: 'Tarih', ikon: '🏛️', renk: '#b45309', ana: 1 },
  hayvan:    { ad: 'Hayvanlar', ikon: '🐱', renk: '#166534', ust: 'bilim', grup: 'Ortaya Karışık' },
  gastro:    { ad: 'Gastronomi', ikon: '🍽️', renk: '#b91c1c', ust: 'genel', grup: 'Ortaya Karışık' },
  baskent:   { ad: 'Başkentler', ikon: '🏙️', renk: '#1d4ed8', ust: 'cografya', grup: 'Ortaya Karışık', uret: ciftSoru(BASKENT, a => `Ülke: ${a}. Başkenti hangisidir?`) },
  plaka:     { ad: 'Plakalar', ikon: '🚗', renk: '#334155', ust: 'cografya', grup: 'Ortaya Karışık', uret: ciftSoru(IL, a => `Plaka kodu ${a} olan il hangisidir?`) },
  edebiyat:  { ad: 'Edebiyat', ikon: '🪶', renk: '#9f1239', ust: 'sanat', grup: 'Pratik Yap' },
  soz:       { ad: 'Söz ve Deyiş', ikon: '💬', renk: '#0e7490', ust: 'genel', grup: 'Pratik Yap' },
  yazim:     { ad: 'Doğru Yazım', ikon: '✍️', renk: '#be185d', ust: 'genel', grup: 'Pratik Yap', uret: () => YAZIM.map((y, i) => [`Hangisi doğru yazılmıştır? (${i + 1}/${YAZIM.length})`, ...y]) },
  islem:     { ad: 'Dört İşlem', ikon: '🧮', renk: '#7c3aed', ust: 'bilim', grup: 'Pratik Yap', uret: dortIslem },
  element:   { ad: 'Elementler', ikon: '⚛️', renk: '#047857', ust: 'bilim', grup: 'Pratik Yap', uret: ciftSoru(ELEMENT, a => `Simgesi "${a}" olan element hangisidir?`) },
};
const DIL_RENK = { ingilizce: ['🇬🇧', '#1e40af'], almanca: ['🇩🇪', '#a16207'], ispanyolca: ['🇪🇸', '#c2410c'], fransizca: ['🇫🇷', '#4338ca'], arapca: ['🌙', '#15803d'] };
for (const [id, [ad, liste]] of Object.entries(DIL))
  KAT[id] = { ad, ikon: DIL_RENK[id][0], renk: DIL_RENK[id][1], ust: 'genel', grup: 'Yabancı Dil', uret: ciftSoru(liste, a => `${ad} "${a}" ne demektir?`) };

const KARISIK = { ad: 'Karışık', ikon: '🔀', renk: '#1e1b4b' };
const katBilgi = id => id === 'karisik' ? KARISIK : KAT[id];
const anaKat = id => id === 'karisik' ? 'karisik' : KAT[id].ust || id;

function havuz(id, r = Math.random) {
  if (id === 'karisik') return Object.keys(KAT).filter(k => KAT[k].ana).flatMap(k => havuz(k, r));
  return (KAT[id].uret ? KAT[id].uret(r) : SORU[id]).map(q => ({ s: q[0], d: q[1], y: q.slice(2), k: id }));
}
// n soru seçer; daha önce görülmeyenler öne alınır.
function sec(id, n, gorulen = {}, r = Math.random) {
  const h = karistir(havuz(id, r), r).sort((a, b) => (gorulen[a.s] || 0) - (gorulen[b.s] || 0));
  return h.slice(0, n).map(q => ({ ...q, siklar: karistir([q.d, ...q.y], r) }));
}

// ---- Seviye, puan, can ----
const UNVAN = [[0, 'Çaylak'], [150, 'Meraklı'], [500, 'Çırak'], [1200, 'Bilgili'], [2500, 'Usta'], [5000, 'Entelektüel'], [10000, 'Şampiyon']];
function seviye(p) {
  let i = UNVAN.length - 1;
  while (p < UNVAN[i][0]) i--;
  const alt = UNVAN[i][0], ust = UNVAN[i + 1]?.[0];
  return { i, ad: UNVAN[i][1], kalan: ust ? ust - p : 0, oran: ust ? (p - alt) / (ust - alt) : 1 };
}
const soruPuani = kalanSn => 10 + Math.max(0, Math.ceil(kalanSn));

const CAN_MAX = 10, CAN_MS = 10 * 60e3;
function canYenile(s, simdi) {
  if (s.can >= CAN_MAX || simdi < s.canZaman) { s.canZaman = simdi; return s; }
  const n = Math.min(CAN_MAX - s.can, Math.floor((simdi - s.canZaman) / CAN_MS));
  s.can += n;
  s.canZaman = s.can >= CAN_MAX ? simdi : s.canZaman + n * CAN_MS;
  return s;
}

const gunAnahtar = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const gunEkle = (gun, n) => { const [y, a, g] = gun.split('-').map(Number); return gunAnahtar(new Date(y, a - 1, g + n, 12).getTime()); };
const gunEtkinlikleri = gun => karistir(Object.keys(KAT), tohumlu('etk' + gun)).slice(0, 3);
const etkinlikSorulari = (gun, kat) => sec(kat, 20, {}, tohumlu(gun + kat));
const madalya = oran => oran >= .9 ? 'altin' : oran >= .7 ? 'gumus' : oran >= .5 ? 'bronz' : null;

// Sunucu da bunlara bakar: listede olmayan avatar ve tepki kabul edilmez.
const AVATARLAR = ['🦊', '🦉', '🐼', '🦁', '🐧', '🐱', '👩🏻', '👨🏻', '🧕🏻', '🧔🏻', '👧🏻', '👦🏻'];
const TEPKI = ['👏', '😂', '😮', '😢', '🔥', '🤝'];

if (typeof module !== 'undefined') module.exports = { KAT, havuz, sec, seviye, canYenile, CAN_MS, gunEkle, gunAnahtar, gunEtkinlikleri, etkinlikSorulari, madalya, anaKat, soruPuani, IL, katBilgi, AVATARLAR, TEPKI };

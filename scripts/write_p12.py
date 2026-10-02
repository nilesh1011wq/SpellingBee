# Write page 12 and page 13 entries
import os

p12_entries = """# Inuit ˈi-nü-ət noun a member of a group of Indigenous peoples of Canada and Greenland Inuit We learned about the rich culture and traditions of the _____ from our guest speaker.
# gargantuan gär-ˈgan-chə-wən adjective of tremendous size, volume, or degree from Gargantua, giant in Rabelais' satire The team faced a _____ challenge in preparing for the finals.
# Argonaut ˈär-gə-ˌnȯt noun one of legendary band of heroes in Greek mythology who sailed with Jason Latin Argonauta, from Greek Argonautēs The ancient epic tells the tale of each brave _____ on the voyage.
# kookaburra ˈku̇-kə-ˌbər-ə noun a large Australian kingfisher known for its distinctive laughing call native Australian name At dawn, the distinctive laughing call of the _____ echoed through the eucalyptus trees.
# zanni ˈzä-nē noun a comic servant character in Italian commedia dell'arte Italian Zanni The theater troupe's _____ had the entire audience roaring with laughter.
# scented ˈsen-təd adjective having a pleasant or distinctive smell from scent + -ed The blooming garden was filled with fragrant _____ jasmine flowers.
# bravura brə-ˈvyu̇r-ə noun great technical skill and brilliance shown in an artistic performance Italian bravura The violinist performed the difficult cadenza with dazzling _____.
# sensei ˈsen-ˌsā noun a teacher or instructor, especially of martial arts Japanese sensei Students bowed respectfully to their karate _____ before practice began.
# sachem ˈsā-chəm noun a North American Indian chief, especially of the Massachusett or Narragansett Narragansett sâchim The tribal council assembled to hear the wise counsel of the elder _____.
# agnostic ag-ˈnäs-tik noun a person who believes that nothing is known of existence of God Greek a- + gnōstikos He identified as an _____, preferring rational inquiry over dogma.
# specious ˈspē-shəs adjective superficially plausible, but actually wrong or misleading Latin speciosus The debater dismantled the opponent's _____ argument with hard data.
# squalid ˈskwä-ləd adjective extremely dirty and unpleasant, especially as result of neglect Latin squalidus The animal shelter rescued puppies living in neglectful, _____ conditions.
# welfare ˈwel-ˌfer noun the health, happiness, and fortunes of a person or group Middle English welfare The charity works tirelessly to improve the _____ of underprivileged families.
# solarium sō-ˈler-ē-əm noun a room fitted with extensive glass to admit sunlight Latin solarium She enjoyed reading in the bright, plant-filled _____ on sunny mornings.
# archon ˈär-ˌkän noun each of the nine chief magistrates in ancient Athens Greek archōn Historians studied how the ancient Athenian _____ governed city affairs.
# omega ō-ˈme-gə noun the twenty-fourth and last letter of Greek alphabet; the end Greek ō mega Alpha and _____ symbolize the beginning and the end.
# shogun ˈshō-gən noun a hereditary commander-in-chief in feudal Japan Japanese shōgun Under the rule of the powerful Tokugawa _____, Japan experienced centuries of stability.
# dyspeptic dis-ˈpep-tik adjective having indigestion; irritable or morose Greek dyspeptos The grumpy, _____ critic wrote a scathing review of the comedy play.
# fallow ˈfa-(ˌ)lō adjective plowed and harrowed but left unsown for a period to restore fertility Middle English falwe Farmers let the field lie _____ for a season to replenish soil nutrients.
# astronaut ˈas-trə-ˌnȯt noun a person trained to travel in a spacecraft Greek astron + nautēs The brave _____ completed a six-month scientific mission aboard the space station.
# patrimony ˈpa-trə-ˌmō-nē noun property inherited from one's father or male ancestor; heritage Latin patrimonium The ancestral estate had been preserved as part of the family _____ for centuries.
# patriotism ˈpā-trē-ə-ˌti-zəm noun devotion to and vigorous support for one's country French patriotisme National holidays inspire widespread expressions of civic pride and _____.
# fennec ˈfe-nik noun a small desert fox of North Africa and Arabia with remarkably large ears Arabic fanak The nocturnal _____ uses its oversized ears to radiate body heat and detect prey under the sand.
# garrison ˈger-ə-sən noun the troops stationed in a fortress or town to defend it Middle English garisoun The frontier fort had a well-supplied military _____ posted along the border.
# vintage ˈvin-tij noun the year or place in which wine was produced; classic antique quality Middle English vendage The collector admired the pristine condition of the 1965 _____ automobile.
# incredulous in-ˈkre-jə-ləs adjective unwilling or unable to believe something; skeptical Latin incredulus She gave an _____ gasp upon learning she had won the national spelling bee.
# parchment ˈpärch-mənt noun a stiff, flat material made from animal skin, used as writing surface Middle English parchemin Medieval monks penned intricate illuminated manuscripts on durable goat _____.
# campanile ˌkam-pə-ˈnē-lē noun a freestanding bell tower, especially built near a church Italian campanile The soaring marble _____ rang melodic carillons across the university campus plaza.
# jargon ˈjär-gən noun special words or expressions used by a profession or group Middle English jargon The software engineer avoided using obscure technical _____ when speaking with clients.
# jambalaya ˌjəm-bə-ˈlī-ə noun a Creole dish of rice cooked with shrimp, chicken, sausage, and spices Louisiana French A piping hot pot of spicy shrimp and andouille _____ was served at the New Orleans festival.
# emaciate i-ˈmā-shē-ˌāt verb to cause to become abnormally thin or weak through lack of food Latin emaciatus Severe drought caused the grazing livestock to become dangerously thin and _____.
# quandary ˈkwän-d(ə-)rē noun a state of perplexity or uncertainty over what to do origin unknown She found herself in a perplexing _____ when accepted by two prestigious academies.
# questionnaire ˌkwes-chə-ˈner noun a written set of questions with choice of answers, devised for surveys French questionnaire Participants completed a detailed lifestyle _____ before joining the health study.
# botany ˈbä-tə-nē noun scientific study of plants, including physiology, structure, and ecology French botanique Field trips into the alpine nature reserve were a favorite part of high school _____ class.
# dyslexic dis-ˈlek-sik adjective of or relating to dyslexia, a learning disorder involving reading from Greek dys- + lexis Specialized tutoring and audiobooks provided vital learning support for the _____ student.
# asana ˈä-sə-nə noun a posture adopted in yoga practice Sanskrit āsana The yoga instructor demonstrated a balanced warrior _____ during the morning session.
# prefect ˈprē-ˌfekt noun a chief officer, magistrate, or regional governor; a senior student with authority Middle English praefectus The head school _____ helped maintain order and guide younger pupils during morning assembly.
# desiccate ˈde-si-ˌkāt verb to remove moisture from; dry up completely Latin desiccatus Harsh desert winds will rapidly _____ unprotected plants during summer heat waves.
# ichneumon ik-ˈnü-mən noun an Egyptian mongoose; or a parasitic wasp of family Ichneumonidae Greek ichneumōn The agile Egyptian _____ is celebrated in folklore for hunting venomous snakes.
# flea ˈflē noun small wingless jumping insect that feeds on blood of mammals and birds Old English flēah The veterinarian prescribed topical medication to eradicate the pet dog's annoying _____ infestation.
# resurgence ri-ˈsər-jən(t)s noun an increase or revival after a period of little activity from Latin resurgere Vinyl records experienced an unexpected commercial _____ among young music enthusiasts.
# caliper ˈka-lə-pər noun an instrument for measuring external or internal dimensions alteration of caliber The machinist used a digital vernier _____ to verify the metal rod's diameter to the millimeter.
# diode ˈdī-ˌōd noun a semiconductor device allowing flow of current in one direction only Greek di- + hodos A light-emitting _____ illuminates the status indicator on the smartphone screen.
# theta ˈthā-tə noun eighth letter of Greek alphabet (Θ, θ), representing angle in math Greek thēta In geometry trigonometry formulas, the Greek symbol _____ denotes the unknown angle.
# tinsel ˈtin-səl noun decoration consisting of thin strips of shiny metallic-colored paper Middle English tinsell Shimmering silver _____ cascaded down the evergreen branches of the holiday tree.
# bivouac ˈbi-və-ˌwak noun a temporary military encampment or shelter without tents French Bīwacht Mountain climbers set up a hasty emergency _____ on the high snowy ledge.
# karate kə-ˈrä-tē noun Asian system of unarmed combat using hands and feet Japanese karate Daily discipline and intense focus helped Vihaan advance through the ranks in his _____ academy.
# obliterate ə-ˈbli-tə-ˌrāt verb to destroy utterly; wipe out completely; blot out Latin obliteratus A sudden tidal surge threatened to _____ all footprints stamped into the sandy shoreline.
# quagga ˈkwä-gə noun extinct South African zebra subspecies with stripes only on head and neck Afrikaans kwagga Natural history museums display taxidermy specimens of the extinct South African _____.
# wherewithal ˈhwer-wi-ˌthȯl noun money or other resources needed for a particular purpose from where + with + all She possessed both the talent and the financial _____ to launch her innovative tech startup.
# patois ˈpa-ˌtwä noun dialect of the common people of a region differing from standard language French patois Villagers in the remote alpine valley communicated in a distinctive regional _____.
# parotid pə-ˈrä-təd adjective situated near the ear; relating to parotid salivary gland Greek parōtis The physician palpated the swollen _____ gland located right beneath the patient's ear.
# hand-to-hand ˌhan-tə-ˈhand adjective involving direct physical combat between people at close quarters from hand + to + hand Medieval castle defenders engaged in fierce _____ struggle to hold the ramparts.
# guerdon ˈgər-dən noun a reward or recompense for service or deeds Old French guerdon The valiant knight received royal land and honors as a just _____ for his bravery.
# floral ˈflȯr-əl adjective of, relating to, or decorated with flowers Latin floralis The botanical conservatory featured an exquisite _____ display of orchids and lilies.
# mandolin ˈman-də-lən noun musical instrument of lute family having paired metal strings French mandoline The bluegrass musician played lively, rapid arpeggios on his acoustic carved-top _____.
# turkey ˈtər-kē noun large North American gallinaceous bird with bare wattled neck English Turkey cock A wild flock of wild _____ foraged for fallen acorns under the autumn oak grove.
# articulate är-ˈti-kyə-lət adjective showing ability to speak fluently and coherently Latin articulatus The young student gave an _____ and persuasive presentation at the public forum.
# unctuous ˈəŋk-chə-wəs adjective excessively flattering; oily; greasy feeling Medieval Latin unctuosus The insincere salesperson gave an _____ smile while pushing the questionable warranty.
# diagnosis ˌdī-ig-ˈnō-səs noun identification of nature of an illness by examination of symptoms Greek diagnōsis After reviewing blood tests, the specialist confirmed an accurate medical _____.
# hauler ˈhȯ-lər noun a person, company, or vehicle that transports goods by road or rail from haul + -er Heavy freight _____ trucks transported construction timber across the interstate.
# portent ˈpȯr-ˌtent noun a sign or warning that something momentous is likely to happen Latin portentum Ancient seafarers interpreted sudden flocks of seabirds inland as a dark _____ of an impending storm.
# portrayal pȯr-ˈtrā-əl noun a depiction of someone or something in work of art or literature from portray + -al The biographical film offered an honest, deeply moving _____ of the historic civil rights leader.
# cassis ka-ˈsēs noun a blackcurrant; or a sweet, dark red liqueur made from blackcurrants French cassis A splash of sweet crème de _____ was mixed with dry white wine to craft a classic Kir aperitif.
# gala ˈgā-lə noun a social occasion with special entertainments; a festival French gale The annual fundraising charity _____ gathered philanthropists and community leaders.
# reverie ˈre-və-rē noun a state of being pleasantly lost in one's thoughts; a daydream French rêverie A gentle tapping on the windowpane broke her peaceful afternoon _____.
# poultice ˈpōl-təs noun a soft, moist mass of plant material applied to body to relieve soreness Middle English pulteys The herbalist applied a soothing warm herbal _____ to the hiker's bruised ankle.
# chintz ˈchin(t)s noun printed multicolored cotton fabric with glazed finish Hindi chī̃ṭ Antique armchairs upholstered in floral English glazed _____ adorned the parlor.
# tombigbee täm-ˈbig-bē geographical name a river flowing through Mississippi and Alabama Choctaw Itombi-ikbi Riverboats once transported cotton downstream along the winding _____ River.
# holler ˈhä-lər verb to give a loud shout or cry; to call out loudly Middle English holowen He had to _____ over the roar of the waterfall to make himself heard by the crew.
# covert ˈkō-vərt adjective not openly acknowledged or displayed; secret or disguised Old French covrir Intelligence agencies conducted a careful _____ surveillance operation.
# parasol ˈper-ə-ˌsȯl noun a light umbrella used to give shade from the sun Italian parasole She walked through the sunny park holding a delicate lace _____ overhead.
# spatula ˈspa-chə-lə noun implement with broad flat blunt blade used for spreading in cooking Latin spatula The baker used a flexible silicone _____ to spread chocolate frosting smoothly over the cake.
# guerilla gə-ˈri-lə noun member of small independent group taking part in irregular fighting Spanish guerrilla The historian described the hit-and-run tactics utilized by local _____ fighters.
# discourse ˈdis-ˌkȯrs noun written or spoken communication or debate; formal discussion Medieval Latin discursus Scholars engaged in respectful intellectual _____ on the constitutional amendments.
# amphibious am-ˈfi-bē-əs adjective suited for both land and water Greek amphibios Frogs and salamanders are classic _____ creatures with moisture-dependent skins.
# mercury ˈmər-kyə-rē noun chemical element 80, heavy silvery-white liquid metal Roman god Mercury Traditional glass thermometers measure temperature changes using a column of silver _____.
# invective in-ˈvek-tiv noun insulting, abusive, or highly critical language Late Latin invectivus The political rivals hurled sharp personal _____ at each other during the heated debate.
# apron ˈā-prən noun protective garment worn over front of clothes tied at back Anglo-French naperon The chef tied a clean white canvas _____ around his waist before entering the kitchen.
# accelerator ik-ˈse-lə-ˌrā-tər noun device, typically foot pedal, controlling speed of engine Latin acceleratus Stepping gently on the automobile _____ smoothly increased the vehicle's highway speed.
# amnesia am-ˈnē-zhə noun partial or total loss of memory Greek amnēsia Following the concussion, the patient suffered temporary retrograde _____ for several hours.
# scuba ˈskü-bə noun self-contained underwater breathing apparatus acronym SCUBA They rented professional _____ gear to explore the vibrant coral reef off the tropical coast.
# vermin ˈvər-mən plural noun wild animals or insects destructive to crops or carrying disease Latin vermis Barn cats play a valuable role in keeping farm granaries free from destructive rodent _____.
# veneer və-ˈnir noun thin decorative covering of fine wood applied to coarser wood German Furnier The antique writing desk was finished in a gleaming mahogany _____.
# bocce ˈbä-chē noun Italian game where players roll heavy balls toward smaller target ball Italian bocce Neighbors gathered in the community park on warm evenings for friendly games of _____.
# sienna sē-ˈe-nə noun brownish-orange or reddish-brown earth pigment Italian terra di Siena The artist blended burnt _____ with gold to paint the warm Tuscan autumn hills.
# coliseum ˌkä-lə-ˈsē-əm noun large theater, sports arena, or stadium for public entertainment Latin colosseus Cheering sports fans filled the roaring municipal _____ for the championship basketball game.
# canyon ˈkan-yən noun deep gorge with river flowing through it Spanish cañón Hikers paused at the precipice to marvel at the deep crimson sandstone _____ stretching below.
# arsenal ˈärs-nəl noun collection of weapons and military equipment; place where stored Arabic dār aṣ-ṣinā‘ah The naval dockyard maintained an extensive military _____ to supply visiting fleet vessels.
# delphinium del-ˈfi-nē-əm noun garden plant bearing tall spikes of blue, purple, or white flowers Greek delphinion Tall stalks of royal blue _____ bloomed majestically at the back of the cottage garden border.
# refugee ˌre-fyu̇-ˈjē noun person forced to leave country to escape war or persecution French réfugié International aid organizations established relief camps providing clean water for every displaced _____.
# trio ˈtrē-(ˌ)ō noun group or set of three; composition for three performers Latin tres The jazz _____ composed of piano, upright bass, and drums played smooth syncopated melodies.
# Iroquois ˈir-ə-ˌkwȯi noun member of former confederacy of North American Indian peoples Algonquian The Great Law of Peace guided the democratic councils of the _____ Confederacy.
# château sha-ˈtō noun large French country house or castle giving name to wine made nearby French château Vineyards surrounded the historic stone _____ situated in the picturesque Loire Valley.
# fraction ˈfrak-shən noun numerical quantity not a whole number; tiny part Late Latin fractio In algebra, three quarters (3/4) represents an elementary mathematical _____.
# opaque ō-ˈpāk adjective not able to be seen through; not transparent Latin opacus The bathroom window was fitted with frosted, _____ glass for privacy.
# capsule ˈkap-səl noun small gelatinous case enclosing medicine; small container Latin capsula The astronaut entered the command _____ in preparation for reentry into Earth's atmosphere.
# arboretum ˌär-bə-ˈrē-təm noun botanical garden devoted to trees and woody plants Latin arbor School biology classes toured the university _____ to identify native pine and maple species.
# chorus ˈkȯr-əs noun organized group of singers performing together Greek choros The cathedral _____ sang magnificent four-part harmony during the festival concert.
# dispersal di-ˈspər-səl noun action of distributing things over wide area Latin dispergere Wind and migrating birds play vital ecological roles in the _____ of plant seeds.
# intervene ˌin-tər-ˈvēn verb to occur between points of time; to step in to modify outcome Latin intervenire The mediator had to _____ to resolve the labor contract deadlock.
# madrigal ˈma-dri-gəl noun complex polyphonic unaccompanied vocal composition Italian madrigale The Renaissance choir performed an intricate six-part vocal _____ with sublime elegance.
# cadelle kə-ˈdel noun black beetle whose larva feeds on stored grain French cadelle Granary inspectors examined the bins for signs of the destructive _____ beetle.
# barium ˈber-ē-əm noun soft silvery-white metallic element used in medical imaging Greek barys The patient drank a flavored _____ suspension before undergoing the gastrointestinal radiograph.
# cadre ˈka-ˌdrā noun small group of trained people fitted for leadership role French cadre A specialized _____ of experienced engineers led the aerospace development division.
# charlatan ˈshär-lə-tən noun person falsely claiming to have special knowledge; a fraud Italian ciarlatano The gullible villagers were swindled by a traveling _____ selling fake remedies.
# carrion ˈker-ē-ən noun the decaying flesh of dead animals Anglo-French charoine Vultures circled high in the desert sky searching for fresh _____ to scavenge.
# effigy ˈe-fə-jē noun sculpture or model of person, made to be destroyed in protest Latin effigies The angry protesters burned an _____ of the corrupt official in the town square.
# archenemy ˌärch-ˈe-nə-mē noun principal or chief enemy Greek arch- + enemy Sherlock Holmes matched wits against his notorious criminal _____, Professor Moriarty.
# salina sə-ˈlī-nə noun a salt marsh, salt spring, or salt lake Spanish salina Flamingos foraged for brine shrimp in the shallow pink waters of the coastal _____.
# chaperone ˈsha-pə-ˌrōn noun person who accompanies and looks after a group of young people French chaperon Several dedicated parent volunteers served as field trip _____ on the museum excursion.
# pariah pə-ˈrī-ə noun an outcast; person rejected from society or home Tamil paraiyar He became a social _____ after betraying his team's deepest confidences.
# limpet ˈlim-pət noun marine mollusk with conical shell that clings to rocks Old English lempedu The tenacious _____ clung tightly to the surf-battered tidal rocks.
# interlock ˌin-tər-ˈläk verb to engage or lock together securely as parts of a mechanism from inter- + lock The wooden jigsaw puzzle pieces were crafted to _____ seamlessly without gaps.
# bivvy ˈbi-vē noun small lightweight tent or shelter used by campers slang for bivouac The solitary mountain angler pitched a camouflaged _____ near the lakeshore.
# calico ˈka-li-ˌkō noun plain-woven cotton cloth printed with figured pattern from Calicut, India She sewed a charming patchwork quilt from vibrant floral _____ fabric scraps.
# collier ˈkäl-yər noun a coal miner; or a ship carrying coal Middle English colyer The weary _____ emerged from the deep mine shaft coated in dark coal dust.
# chiffon shi-ˈfän noun light, sheer fabric typically made of silk or nylon French chiffon The bride wore a flowing gown fashioned from layers of gossamer ivory _____.
# alacrity ə-ˈla-krə-tē noun brisk and cheerful readiness; eager willingness Latin alacritas The eager young apprentice accepted the challenging task with enthusiastic _____.
# chervil ˈchər-vəl noun delicate annual herb of parsley family used in French cooking Greek chairephyllon The French chef sprinkled freshly chopped _____ over the creamy tarragon omelet.
# jocund ˈjä-kənd adjective cheerful, lighthearted, and merry Latin iocundus The festival crowd was in a delightfully _____ and celebratory mood.
# calabash ˈka-lə-ˌbash noun evergreen tropical tree bearing large gourd-like fruit French calebasse African artisans carved intricate geometric motifs onto the polished dried _____.
# chimney ˈchim-nē noun vertical channel conducting smoke up from fireplace Old French cheminee Gentle white smoke billowed from the brick cottage _____ into the crisp winter air.
# chive ˈchīv noun small bulbous herb related to onion with slender hollow leaves Old French cive Freshly minced garden _____ added a mild savory bite to the baked potato.
# algebra ˈal-jə-brə noun branch of mathematics dealing with symbols and manipulation rules Arabic al-jabr In seventh grade, students learn to solve linear equations in introductory _____.
# gendarme ˈzhän-ˌdärm noun armed police officer in France and French-speaking nations French gens d'armes A uniformed French _____ directed bustling tourist traffic near the Eiffel Tower.
# parishioner pə-ˈri-shə-nər noun inhabitant or member of a church parish Anglo-French parisshoner Every active church _____ contributed homemade baked goods to the charity fair.
# pennant ˈpe-nənt noun tapering flag on a ship; championship flag from pendant + pennon The championship baseball team hoisted their victorious league _____ above the stadium.
# liege ˈlēj noun feudal lord entitled to allegiance and service; a vassal Old French lige The loyal knight pledged his honor and sword to his rightful _____.
# panhandle ˈpan-ˌhan-dəl noun narrow strip of territory projecting from main area from pan + handle The western _____ of Oklahoma stretches between Texas and Kansas.
# chickpea ˈchik-ˌpē noun round yellowish seed used widely in hummus and curries Latin cicer Blended tahini and boiled _____ puree make delicious authentic Mediterranean hummus.
# hegemony hi-ˈje-mə-nē noun leadership or dominance, especially by one country over others Greek hēgemonia The superpower maintained naval _____ across the strategic trade straits for decades.
# isobaric ˌī-sə-ˈber-ik adjective relating to equal atmospheric pressure, or at constant pressure Greek iso- + barys Meteorologists tracked atmospheric fronts along mapped _____ weather pressure contours.
# cannelloni ˌka-nə-ˈlō-nē noun cylindrical tubes of pasta stuffed with savory filling Italian cannellone Baked jumbo _____ filled with creamy ricotta and spinach was the dinner highlight.
# caltrop ˈkal-trəp noun spiked device thrown on ground to disable cavalry or tires Old English calcatrippe Ancient Roman engineers scattered iron _____ spikes to impede charging cavalry horses.
# affluence ˈa-ˌflü-ən(t)s noun state of having a great deal of money; wealth; abundance Latin affluentia The prosperous coastal resort community was recognized for its luxurious _____.
# hymnody ˈhim-nə-dē noun the singing, writing, or study of hymns Greek hymnōidia The cathedral choirmaster possessed encyclopedic knowledge of traditional Anglican _____.
# chaparral ˌsha-pə-ˈral noun dense tangled shrubs adapted to Mediterranean climates Spanish chaparro Wildfires spread quickly through dry, resinous coastal California _____ scrublands.
# plebeian pli-ˈbē-ən noun member of the common people in ancient Rome; a commoner Latin plebeius In the Roman Republic, the assembly of the _____ gained significant legislative authority.
# caterwaul ˈka-tər-ˌwȯl verb to make a shrill, harsh, howling cry Middle English caterwawen Stray cats began to _____ loudly in the alleyway late at night.
# forecastle ˈfōk-səl noun forward part of a ship below deck housing crew quarters Middle English forecastel Seasoned sailors retired to their bunks in the cozy _____ after a grueling watch.
# buttress ˈbə-trəs noun projecting structure of masonry built against wall to support it Old French bouter The soaring Gothic cathedral walls were supported by magnificent flying _____ arches.
# parsnip ˈpär-snəp noun long tapering cream-colored root vegetable related to carrot Latin pastinaca Roasted caramelized _____ and carrots accompanied the savory winter holiday roast.
# artery ˈär-tə-rē noun muscular-walled blood vessel carrying blood from heart Greek artēria A healthy lifestyle reduces the risk of plaque accumulation inside the coronary _____.
# dacha ˈdä-chə noun country house or cottage in Russia used in summer Russian dacha The family escaped the summer heat of Moscow to relax at their wooded _____.
# nisei ˈnē-ˌsā noun person born in US or Canada whose parents were Japanese immigrants Japanese nisei The decorated 442nd Infantry Regiment included brave second-generation _____ soldiers.
# parakeet ˈper-ə-ˌkēt noun small bird of parrot family with slender body and long tail French perroquet The colorful yellow-and-green _____ chirped cheerfully from its perch.
# bok choy ˈbäk-ˈchȯi noun Chinese cabbage with smooth dark green leaves and white stalks Cantonese baak choi Crisp garden-fresh _____ was stir-fried with ginger, garlic, and toasted sesame oil.
# daikon ˈdī-ˌkän noun large, mild-flavored, crisp white East Asian radish Japanese daikon Shredded pickled _____ accompanied the savory grilled fish and steamed rice.
# caravanserai ˌker-ə-ˈvan-sə-ˌrī noun inn with central courtyard for desert caravans Persian kārwānsarā Desert Silk Road merchants traded spices and rested camels at the fortified _____.
# anteater ˈant-ˌē-tər noun mammal with long snout and sticky tongue for feeding on ants from ant + eater The giant South American _____ used sharp claws to tear open termite mounds.
# polyester ˌpä-lē-ˈes-tər noun synthetic resin used in making textiles from poly- + ester Lightweight travel garments made from breathable _____ resist wrinkles and dry rapidly.
# lamentable lə-ˈmen-tə-bəl adjective deplorable, regrettable, or unfortunate Latin lamentabilis The loss of ancient manuscripts in the library fire was truly _____.
# nostalgia nä-ˈstal-jə noun sentimental longing or wistfulness for the past Greek nostos + algos Looking through old family photo albums brought a wave of warm, sentimental _____."""

with open('scripts/pages/page12.txt', 'w', encoding='utf-8') as f:
    f.write(p12_entries.strip())
print("Page 12 written successfully, count:", len([l for l in p12_entries.strip().split('\n') if l.strip()]))

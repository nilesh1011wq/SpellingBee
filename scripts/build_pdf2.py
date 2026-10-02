import json, re

# PDF 2: Words 501 to 1000
raw_text = """
501 evanescent ˌe-və-ˈne-sᵊnt adjective tending to vanish like vapor | Latin evanescent-, evanescens , present participle of evanescere | The ___________ colors of the sunset faded quickly.
502 muscles ˈməs-əlz noun a body tissue consisting of long cells that contract when stimulated and produce motion | Middle English, from Latin musculus, from diminutive of mus mouse | The athlete trained hard to build her _____ for the upcoming competition.
503 oppugn ə-ˈpyün noun to fight against | Middle English oppugnen, opugnen "to attack, repudiate," borrowed from Middle French & Latin | The lawyer decided to _____ the opposing argument during the trial.
504 cynicism ˈsi-nə-ˌsi-zəm noun the attitude or quality of being contemptuously distrustful of human nature and motives | see cynic | His _____ about the world made it difficult for him to trust others.
505 nacelle nə-ˈsel noun a streamlined enclosure (as for an engine) on an aircraft | French, literally, small boat, from Late Latin navicella | The engineer designed a new _____ to house the aircraft's engine.
506 poignant ˈpȯi-nyənt adjective painfully affecting the feelings : piercing | Middle English poynaunt, from Anglo- French poinant | The artist created a _____ scene that evoked deep emotions in the viewers.
507 sodden ˈsä-dən verb To drench, soak or saturate. | from Middle English 'sodden', past participle of 'sodden' meaning 'to boil' | Keaton worried that leaving the sponge in water would _____ it.
508 explore ik-ˈsplȯr verb to investigate, study, or analyze : look into | Latin explorare, from ex- + plorare to cry out | They will _____ the underwater caves during their diving expedition.
509 jeepney ˈjēp-nē noun a Philippine bus converted from a multipurpose vehicle | jeep + jit ney | The colorful _____ is a popular mode of transportation in Manila.
510 ambiguity ˌam-bə-ˈgyü-ə-tē noun the condition of admitting of two or more meanings | Middle English borrowed from Latin | The _____ in the poem allowed for multiple interpretations.
511 fermentation ˌfərmən‧ˈtā-shən noun any of various enzymatic transformations of organic substrates | Late Latin from Latin | The process of _____ is crucial for making bread rise.
512 alzheimer ˈälts-ˌhī-mər noun of, relating to, used in, or affected by the disease | Named after Alois Alzheimer, the German psychiatrist who first described it. | An _____ patient may experience memory loss and confusion.
513 polychrome ˈpä-lē-ˌkrōm adjective relating to, made with, or decorated in several colors | poly- + -chrome | The museum featured _____ art that captivated many visitors.
514 papyrus pə-ˈpī-rəs noun a tall perennial sedge of the Nile valley | Middle English, from Latin — more at paper | The ancient manuscript was written on a piece of ____.
515 aerosinusitis ˌar-ō-ˌsī-n(y)ə-ˈsīt-əs noun traumatic inflammation in the cavity near the nose resulting from atmospheric pressure differences | From 'aero-' meaning air and 'sinusitis' referring to sinus inflammation. | The diver suffered from _____ after ascending too quickly.
516 ipecac ˈi-pi-ˌkak noun the dried rhizome and roots of a tropical American plant used as an emetic | Portuguese ipecacuanha , from Tupi ɨpekakwánʸa | The doctor recommended using _____ only in emergencies.
517 prolusory -üs(ə)rē adjective of, relating to, or having the characteristics of a prelude or warmup | Late Latin prolusorius, from Latin prolusus + -orius -ory | The speaker's _____ comments engaged the audience before the main topic.
518 stereotypical ˌster-ē-ō-ˈti-pi-kəl adjective Pertaining to a standardized mental picture; conventional | from stereo- + typical | The advertisement relied on _____ tropes to appeal to its audience.
519 tokamak ˈtō-kə-ˌmak noun a toroidal device for producing controlled nuclear fusion | Russian, from toroidal'naya kamera s aksial'nym magnitnym polem | Researchers are developing new methods to enhance the efficiency of a _____.
520 tantalize ˈtan-tə-ˌlīz verb to tease or torment by presenting something desirable but keeping it out of reach | borrowed from Medieval Latin tantalizāre, from Latin Tantalus | The promise of a promotion seemed to _____ him throughout the year.
521 formica fȯr-ˈmī-kə noun used for laminated plastic products used especially for surface finish | from Latin 'formica' meaning 'ant' | The kitchen countertops were covered in sleek _____ for easy cleaning.
522 crochet krō-ˈshā noun needlework consisting of the interlocking of looped stitches formed with a single thread and hooked needle | French, hook, from Middle French, diminutive of croche hook | She learned to create beautiful patterns using _________ during her crafting class.
523 fusillade ˈfyü-sə-ˌläd noun a number of shots fired simultaneously or in rapid succession | borrowed from French, from fusiller "to shoot with a musket volley" | The sound of a _________ echoed through the valley as the hunters fired their rifles.
524 filigree ˈfi-lə-ˌgrē noun ornamental work especially of fine wire of gold, silver, or copper | modification of French from Italian from Latin | The jewelry featured intricate _________ designs that showcased the artisan's skill.
525 gules ˈgyülz noun the heraldic color red | Middle English goules, from Anglo- French | The coat of arms displayed a bold _________ background, representing the family's heritage.
526 chantier ˈshäⁿ-tē-ˌā noun a hut especially in a lumber camp | Canadian French | The crew gathered at the _________ to prepare for the day's logging activities.
527 blabber ˈbla-bər verb to talk foolishly or excessively | Middle English blaberen | It became difficult for anyone to get a word in during the meeting whenever she would begin to _____.
528 carafe kə-ˈraf noun a bottle with a flaring lip used to hold beverages and especially wine | French, from Italian caraffa , from Arabic gharrāfa | The waiter poured the wine from a beautiful _________ at the dinner table.
529 cohort ˈkō-ˌhȯrt noun a group of individuals or vital statistics about them having a statistical factor in common | Middle English from Latin | The study focused on a _________ of students who graduated in the same year.
530 exode ˈek-sōd noun a comic afterpiece in the ancient Roman theater : farce, travesty | French or Latin; French exode, from Latin exodium, from Greek exodion | The comedic _______ provided a light-hearted conclusion to the serious play.
531 collar ˈkä-lər noun Anything that encircles the neck. | From Old French 'col', from Latin 'collare', meaning 'necklace'. | He adjusted the ______ of his shirt before stepping into the interview.
532 quindene ˈkwin-ˌdēn noun the 15th or in modern reckoning 14th day after a church festival | Medieval Latin quindena , from feminine of Latin quindeni fifteen each | The community celebrated the festival with feasts and activities for a _________.
533 adieu ə-ˈdü noun an expression of good wishes when someone leaves : goodbye | Middle English, borrowed from Anglo-French a deu, a dieu, literally, "to God" | As they parted ways, she waved and called out a cheerful _________.
534 torment ˈtȯr-ˌment adjective extreme pain or anguish of body or mind : agony | Middle English, from Anglo- French turment, torment , from Latin tormentum torture | The character's expression revealed a deep sense of _________ after the tragic event.
535 circuitous (ˌ)sər-ˈkyü-ə-təs adverb having a circular or winding course | perhaps from Medieval Latin circuitosus , from Latin circuitus | They took a _________ path through the woods to enjoy the scenery.
536 pervasive pər-ˈvā-siv adjective Manifested throughout; pervading, permeating, penetrating or affecting everything. | from Latin 'pervasivus', meaning 'to spread through' | The artist's influence was _________ in the local music scene.
537 sagamite ˈsa-gə-ˌmīt noun hulled corn | Canadian French, of Algonquian origin; akin to Cree kisâgamitew | We prepared a hearty meal with _________ and vegetables over the campfire.
538 adiaphorism ˌa-dē-ˈa-fə-ˌriz-əm noun indifference concerning religious or theological matters | adiaphoron + -ism | The debate on the issue highlighted the importance of _________ in religious discussions.
539 demonetize ˌdē-mə-ˈne-ˌtīz verb To withdraw the status of legal tender from a coin and remove it from circulation. | from de- + monetize | The bank decided to __________ the outdated coins to streamline transactions.
540 landlord ˈlan(d)ˌlȯrd noun the owner of property that is leased or rented to another | Middle English | The _________ scheduled a maintenance check for the apartment complex.
541 dietetic ˌdī-ə-ˈte-tik adjective of or relating to the kind and quantity of food to be eaten | from Greek 'diētētikos', meaning 'of diet' | The chef focused on _________ principles to create healthy meal options.
542 casino kə-ˈsē-nō noun a building or room used for social amusements; specifically : one used for gambling | Italian, from casa house, from Latin, cottage | The tourists enjoyed a night of entertainment at the _____.
543 cantatrice ˌkän-tə-ˈtrē-(ˌ)chā noun a woman who is a singer | Italian & French; French, from Italian, from Late Latin cantatric-, cantatrix | The talented _____ captivated the audience with her powerful voice.
544 capretto kə-ˈpre-tō noun the meat of a young goat | Italian, kid, diminutive of capra goat, from Latin caper | The chef prepared a delicious dish using tender _____.
545 energy ˈe-nər-jē noun dynamic quality | Late Latin energia, from Greek energeia activity, from energos active | He approached the project with a renewed sense of _____.
546 blurb ˈblərb noun A short description of a book, film, or other work, written and used for promotional purposes. | coined by Gelett Burgess | The author wrote a catchy _____ to entice readers to buy her book.
547 filter ˈfil-tər noun a porous article or mass through which a gas or liquid is passed to separate matter | Middle English filtre, borrowed from Medieval Latin filtrum felt cloth | The coffee shop uses a special ____ to ensure the water is clean.
548 miss ˈmis verb to fail to hit, reach, or contact | Middle English from Old English | He did not want to _____ the opportunity to score the winning goal.
549 lingo ˈliŋ-(ˌ)gō noun the special vocabulary of a particular field of interest | Provencal from Latin | The software engineer spoke in technical _____ that was hard to follow.
550 bear ˈber noun any of a family (Ursidae) of large heavy mammals of America and Eurasia | Middle English bere, from Old English bera; akin to Old English brūn brown | The wildlife photographer captured stunning images of a wild _____.
551 can ˈkan verb be physically or mentally able to | Middle English from Old English; akin to Old High German kan know, am able | She _____ finish the project by the deadline.
552 hyena hī-ˈē-nə noun any of several large strong nocturnal carnivorous Old World mammals | Middle English hyane, borrowed from Latin hyaena, from Greek hýaina | The _____ is known for its distinctive laugh and scavenging habits.
553 coffee ˈkȯ-fē noun a beverage made by percolation, infusion, or decoction from roasted ground seeds | Italian & Turkish; Italian caffè, from Turkish kahve, from Arabic qahwa | I enjoy sipping a cup of freshly brewed _____ every morning.
554 jungle ˈjəŋ-gəl noun an impenetrable thicket or tangled mass of tropical vegetation | Hindi jaṅgal & Urdu jangal forest, from Sanskrit jaṅgala | The _____ landscape was filled with dense trees and vibrant plants.
555 muddy ˈmə-dē adjective covered with a slimy sticky fluid-to-plastic mixture of solid material and water | Middle English | The children played in the _____ puddles after the rain.
556 trendy ˈtren-dē adjective very fashionable : up-to-date, chic | from trend + -y | He is known for his _____ style and unique fashion choices.
557 umami ˌü-ˈmä-mē noun the taste sensation produced by several amino acids (glutamate and aspartate) : savory | Japanese, savoriness, flavor | The dish was enhanced by the rich _____ of the sauce.
558 solidity sə-ˈlid-əd-ē noun The state or quality of having an interior filled with matter | from Latin soliditas | The _____ of the structure ensured its durability over time.
559 gilded ˈgil-dəd adjective covered or tinged with gold or a golden color | past participle of Middle English | The _____ details of the sculpture caught everyone's attention.
560 awry ə-ˈrī adverb or adjective out of the right, expected, or hoped-for course : wrong, amiss | Middle English | The plan went _____ when they encountered unexpected obstacles.
561 divot ˈdi-vət noun A torn-up piece of turf, especially by a golf club in making a stroke | from Scottish divot, of uncertain origin | The golfer carefully replaced the _____ on the green.
562 avocado ˌä-və-ˈkä-(ˌ)dō noun a pulpy green- to purple-skinned nutty-flavored fruit of tropical American trees | modification of Spanish aguacate, from Nahuatl āhuacatl | The chef loves making homemade guacamole with fresh ________.
563 grammar ˈgra-mər noun the characteristic system or preferred system of inflections and syntax of a language | Middle English, modification of Latin from Greek | Learning proper ________ is essential for effective communication.
564 notable ˈnō-tə-bəl adjective being of much weight, scope, or significance : important, memorable | from Latin 'notabilis', meaning 'noteworthy' | The scientist made a ________ discovery that changed our understanding of the disease.
565 anchor ˈaŋ-kər noun a device usually of metal attached to a ship or boat by a cable cast overboard to hold it | Middle English ancre, from Old English ancor, from Latin anchora, from Greek ankyra | The ________ was tossed overboard to secure the boat in place.
566 basketwork ˈba-skit-ˌwərk noun the art or craft of assembling slender elongated elements into receptacles by weaving | Middle English | Donald had mastered his ________ skills during summer camp.
567 patience ˈpā-shəns noun the capacity or habit of enduring evil, adversity, or pain with fortitude | from Latin 'patientia' meaning 'suffering' or 'endurance' | Her ________ while helping her younger brother with homework was admirable.
568 yawl ˈyȯl noun A small ship's boat, usually rowed by four or six oars. | from Middle English 'yawl', possibly from Dutch 'jol' | The sailors set out on the ________ to explore the coastline.
569 brassy ˈbra-sē adjective shamelessly bold | from brass + -y | A ________ reporter often asks difficult questions without hesitation.
570 account ə-ˈkau̇nt noun a statement of facts or events : an informative report or descriptive narration | Middle English | The book gave a detailed ________ of the explorers’ journey through the mountains.
571 design di-ˈzīn verb to create, fashion, execute, or construct according to plan : devise, contrive | Middle English, from Anglo-French & Medieval Latin; from Latin designare | The architect stayed up all night to _____ the new office building.
572 poppet ˈpä-pət noun (term of endearment) An endearingly sweet or beautiful child. | from Middle English poppet, diminutive of poppe, meaning doll | The child played with her ________ during recess.
573 hawaiian hə-ˈwä-yən noun a native or resident of the newest US state | from Hawaiian 'Hawaiʻi' | It was cool to know that the newest movie star was a ______.
574 screen ˈskrēn noun a protective or ornamental device shielding an area from heat, drafts, or view | Middle English screne , from Anglo-French escren | The decorative ________ added elegance to the room.
575 thyme ˈtīm noun any of a genus of Eurasian mints with small pungent aromatic leaves | Middle English, from Anglo- French time, from Latin thymum, from Greek thymon | The scent of fresh ________ filled the kitchen as she added it to the simmering soup.
576 villain ˈvi-lən noun a character in a story or play who opposes the hero | Middle English vilain, from Anglo-French, from Medieval Latin villanus | The story features a ________ who opposes the hero.
577 strict ˈstrikt adjective stringent in requirement or control | Middle English, from Latin strictus, from past participle of stringere to bind tight | Under ________ orders, the team followed the rules strictly.
578 hamster ˈham(p)-stər noun any of a subfamily (Cricetinae) of small Old World rodents having very large cheek pouches | German, from Old High German hamustro, of Slavic origin | After getting a ________ for her birthday, Sally spent hours playing with it in its cage.
579 squeaker ˈskwē-kər noun one that makes a short shrill cry or noise | from squeak + -er | The mouse was a notorious _____.
580 tunnel ˈtən-əl noun An underground or underwater passage. | from Middle English tunel, diminutive of tunne | The children excitedly crawled through the ________ in the playground.
581 sequel ˈsē-kwəl noun The events, collectively, which follow a previously mentioned event; aftermath. | Middle English, from Anglo- French, from Latin sequela, from sequi to follow | The new film is a ________ to the very successful comedy that came out five years ago.
582 recipe ˈre-sə-ˌpē noun a formula for cooking or preparing something to be eaten or drunk | Latin, take, imperative of recipere to take, receive | The chef provided a detailed list of ingredients in the _____ for the chocolate cake.
583 gruel ˈgrü-əl noun A thin, watery porridge, formerly eaten primarily by the poor and the ill. | From Middle English 'gruuel', from Old French 'gruel', from Latin 'gruelum'. | The children were served a simple bowl of _____ for breakfast.
584 feast ˈfēst noun an elaborate and usually abundant meal often accompanied by a ceremony : banquet | Middle English feste, from Anglo-French, from Latin festa, plural of festum | The wedding reception featured an extravagant _____ with a variety of dishes.
585 pastime ˈpas-ˌtīm noun Something which amuses | from past + time | Reading is a favorite _____ for many people during their free time.
586 trace ˈtrās noun a minute and often barely detectable amount or indication | Middle English, from Anglo- French, from tracer to trace | The archaeologist found a faint _____ of ancient pottery in the excavation site.
587 median ˈmē-dē-ən noun a value in an ordered set of values below and above which there is an equal number of values | Middle English, from Late Latin mediana (vena), from Latin medius middle | The students were asked to find the _____ of the data set.
588 running ˈrə-niŋ noun the act of racing | Middle English | She trains every day to improve her skills in _____.
589 paradise ˈper-ə-ˌdīs noun The place where sanctified souls are believed to live after death. | from Greek 'paradeisos', meaning 'enclosed park' | Many believe that love is a glimpse of _____ on earth.
590 broth ˈbrȯth noun liquid in which meat, fish, cereal grains, or vegetables have been cooked : stock | Middle English, from Old English; akin to Old High German brod broth | The soup was made with a flavorful _____ of beef and herbs.
591 brick ˈbrik noun A hardened rectangular block of mud or clay used for building. | from Old Dutch 'bricke' | The construction crew used a heavy _____ to build the new school.
592 sky ˈskī noun the upper atmosphere or expanse of space that constitutes an apparent great vault over earth | Middle English, cloud, sky, from Old Norse skȳ cloud | The stars twinkled brightly in the clear night ____.
593 ear ˈir noun the characteristic vertebrate organ of hearing and equilibrium | Middle English from Old English | He adjusted his hat to shield his _____ from the bright sun.
594 tiffin ˈti-fən noun a light midday meal : luncheon | probably alteration of tiffing , gerund of obsolete English tiff to eat between meals | For lunch, I packed a light _____ of salad and crackers.
595 mummy ˈmə-mē noun a body embalmed or treated for burial with preservatives in the manner of ancient Egyptians | Middle English mummie, from Anglo-French mumie, from Arabic mūmiya bitumen | The museum displayed a well-preserved _____ from ancient Egypt.
596 keycard ˈkē-kärd noun a small plastic rectangle containing encoded data to electronically open a door or access a system | English | She swiped her _____ to enter the secure area of the building.
597 similar ˈsi-mə-lər adjective having characteristics in common : strictly comparable | borrowed from Medieval Latin similāris, from Latin similis "having characteristics in common" | The two paintings have a _____ style that makes them look alike.
598 purify ˈpyu̇r-ə-ˌfī verb to free from anything that is alien, extraneous, improper, corrupting | Middle English purifien , from Anglo-French purifier , from Latin purificare | The process aims to _____ the water before it is bottled.
599 bandits ˈban-dits noun an outlaw who lives by plunder; especially : a member of a band of marauders | borrowed from Italian bandito, noun derivative of bandito "outlawed, exiled" | The _____ were notorious for robbing travelers on the highway.
600 stringy ˈstriŋ-ē adjective Resembling or containing fibers; often used to describe meat that is tough to chew. | from string + -y | The _____ meat was difficult to chew and not very appetizing.
601 trousers ˈtrau-zərz noun a piece of clothing worn from the waist to the ankles, covering both legs separately. | alteration of earlier trouse, from Scottish Gaelic triubhas | She chose to wear her favorite pair of stylish ____ for the event.
602 journey ˈjər-nē noun the act of traveling from one place to another. | Middle English from Old French | The family embarked on a long _______ across the country to visit relatives.
603 whirlpool ˈ(h)wər(-ə)l-ˌpül noun a rapidly rotating mass of water that creates a depression at its center | from whirl + pool | The swimmer was pulled into a dangerous _________ while trying to navigate the rough waters.
604 bevel ˈbe-vəl adjective a slanted edge or surface cut at an angle other than a right angle | Middle French, from Old French *baivel, from baïf with open mouth | The artist created a beautiful frame with a _____ edge to enhance the painting.
605 barley ˈbär-lē noun Cereal grass cultivated for its seeds, used in food and beverages. | Middle English barly, from Old English bærlic | The brewery uses ______ to produce a variety of craft beers.
606 limpet ˈlim-pət noun A marine mollusk with a conical shell that clings tightly to rocks. | Middle English lempet , from Old English lempedu , from Medieval Latin lampreda lamprey | The ______ clung to the rock as the tide rose around it.
607 tornado tȯr-ˈnā-(ˌ)dō noun A violent windstorm with a rotating, funnel-shaped cloud. | modification of Spanish tronada thunderstorm, from tronar to thunder | The _______ touched down in the field, causing widespread damage to the crops.
608 einstein ˈīn-ˌstīn noun a physicist known for developing the theory of relativity | named after Albert Einstein, a German-born physicist | The scientist admired the work of Albert ________ in the field of physics.
609 kneejerk ˈnē-ˌjərk noun reacting instantly without careful thought or consideration | from 'knee' + 'jerk', referring to a reflex action | His ________ response to the question revealed his lack of preparation.
610 umbrella ˌəm-ˈbre-lə noun A device for protection against rain or sun, consisting of a fabric canopy supported by framework. | Italian ombrella, modification of Latin umbella, diminutive of umbra | She opened her ________ to shield herself from the sudden downpour.
611 manor ˈma-nər adjective a large and impressive house, often associated with an estate. | Middle English maner , from Old French manoir , from Latin manēre | The grand _______ was surrounded by beautiful gardens and fountains.
612 conga ˈkäŋ-gə noun A lively Cuban dance performed in a line. | American Spanish, from Spanish, feminine of congo of the Congo | The dancers formed a line to perform the _____ during the festival.
613 science ˈsī-ən(t)s noun Systematic enterprise that builds and organizes knowledge in testable explanations | Middle English, borrowed from Anglo- French science, from Latin scientia | Understanding the principles of _______ is essential for future innovations.
614 structure ˈstrək-chər noun the arrangement of parts or elements in a whole. | Middle English, from Latin structura, from structus, past participle of struere to build | The architect presented the plans for the new _________ to the city council.
615 enjoy in-ˈjȯi verb to take pleasure in or derive enjoyment from something. | Middle English enjoien, from Anglo- French enjoir, from en- + joie joy | They always _____ their time at the beach during summer vacations.
616 exactly ig-ˈzak(t)-lē adverb In a precise and accurate manner. | exact + -ly | Can you explain _______ how the experiment was conducted?
617 force ˈfȯrs noun Strength or energy that causes motion or change. | Middle English, from Anglo- French, from Vulgar Latin *fortia, from Latin fortis | The ______ caused the doors to rattle in their frames.
618 essence ˈe-sᵊn(t)s noun the intrinsic nature or indispensable quality of something that determines its character | Middle English essencia, from Latin essentia, from esse to be | The _______ of the story lies in its exploration of human emotions.
619 absorb əb-ˈzȯrb verb to take in a substance through natural or gradual means. | borrowed from Middle French assorber, absorber, from Latin absorbēre | Plants will ______ nutrients from the soil to grow healthy.
620 trespass ˈtre-spəs noun Unlawful entry onto someone else's property. | from Middle English trespas, from Old French trespasser | The property owner filed a complaint against the ________ that occurred on his land.
621 updo ˈəp-ˌdō noun A hairstyle arranged up and secured at the top of the head. | by shortening | She styled her hair in a chic ____ for the formal event.
622 backslide ˈbak-ˌslīd verb to revert to a previous undesirable state or behavior. | Middle English plus Middle English from Old English | He began to _____ after he stopped attending his support group.
623 tragic ˈtra-jik adjective Causing great sadness or distress. | Middle English, from Latin tragicus, from Greek tragikos | The loss of the historic building was a _____ event for the community.
624 tamale tə-ˈmä-lē noun A dish made of masa or dough, typically filled with meat or beans wrapped in corn husks. | Mexican Spanish tamales, plural of tamal, from Nahuatl tamalli | During the festival, we enjoyed homemade _____ filled with spicy meat.
625 deliberate də̇ˈlib(ə)rət adjective Carefully considered and intentional. | Latin | She made a _____ choice to invest in her education before starting her career.
626 sartorial sär-ˈtȯr-ē-əl adverb of or relating to clothing | Medieval Latin sartor | The designer showcased a _____ collection that highlighted tailored suits.
627 crevices ˈkre-və-səz noun A narrow opening or crack, especially in a surface. | from Latin 'crevice' meaning 'to separate' | The small insects hid in the _____ of the old tree.
628 wealthy ˈwel-thē noun having a great deal of money or assets | from Middle English 'wele' meaning well-being, plus '-thy' | The _____ donated a large sum to the local hospital.
629 blunder ˈblən-dər noun a serious mistake typically caused by carelessness or ignorance. | Middle English | His decision to skip practice was a costly _____.
630 warm ˈwȯrm adjective having a moderate degree of heat; not cold. | Middle English, from Old English wearm; akin to Old High German warm | The fireplace provided a _____ glow that filled the room.
631 fortress ˈfȯr-trəs adjective a fortified place or stronghold | Middle English forteresse , from Anglo-French fortelesce, from Latin fortis strong | The ancient castle served as a _____ during the war.
632 cube ˈkyüb noun A solid object with six equal square faces. | Latin cubus, from Greek kybos die, cube | The teacher asked the students to draw a _____ for their math project.
633 obvious ˈäb-vē-əs adjective easily perceived or understood; clear. | Latin obvius, from obviam in the way, from ob in the way of + viam way | It was _____ that he was the best player on the team.
634 buffoon (ˌ)bə-ˈfün adjective a ridiculous or foolish person; a clown. | Middle French bouffon , from Old Italian buffone | The comedian's performance turned him into a beloved _____.
635 abode ə-ˈbōd noun a place where one lives; a residence. | Middle English | After a long journey, I finally returned to my cozy _____.
636 literally ˈli-tər-əl-ē adverb In a strict sense; without exaggeration or metaphor. | from Latin 'literalis' meaning 'of letters' | When the teacher announced the surprise holiday, I _____ cheered with excitement.
637 hive ˈhīv noun a structure for housing a colony of bees | Middle English from Old English | The garden was a _____ of activity with bees buzzing around.
638 equal ˈē-kwəl adjective Having the same value, measure, or quantity as another. | Middle English, from Latin aequalis, from aequus level, equal | The two teams were _____ in their performance during the match.
639 access ˈak-ˌses noun The state of being allowed to enter or use something. | Middle English from Latin | Students need _____ to the library for their research projects.
640 coach ˈkōch noun A wheeled vehicle for transporting people, usually drawn by horses. | from Old French 'coache', meaning 'to convey' | The horse-drawn _____ traveled slowly down the cobblestone street.
641 lemon ˈle-mən adjective A yellow, acidic fruit used in cooking and beverages. | Middle English lymon , from Middle French limon , from Arabic laymūn | The drink was refreshing with a hint of _____.
642 fielder ˈfēl-dər noun a player who fields the ball in a game. | from field + -er | The player positioned himself as a _____ to catch the ball.
643 bystander ˈbī-ˌstan-dər noun A person who observes an event without participating. | from by + stand | The _____ observed the scene unfold without intervening.
644 noisy ˈnȯi-zē adjective characterized by loud and confused noise. | Middle English plus an English combining form | The crowd became _____ during the concert, making it hard to hear the music.
645 eighth ˈātth noun the position in a sequence that is one more than seven | from Old English 'eahtotha' | He secured _____ place in the competition after a strong performance.
646 sophomoric ˌsäf-ˈmȯr-ik adjective lacking maturity and sophistication | from Latin 'sophomorus', from Greek 'sophos' (wise) + 'moros' (foolish) | A _____ attitude can hinder personal growth and learning.
647 species ˈspē-shēz noun A group of living organisms that can interbreed. | Middle English, from Latin, appearance, kind, species, from specere to look | Scientists discovered a new _____ of plant in the rainforest.
648 victim ˈvik-təm noun One who suffers harm or is adversely affected. | from Latin 'victima' meaning 'sacrificial animal' | The innocent _____ was caught in the crossfire of the conflict.
649 balloon bə-ˈlün noun a flexible bag that can be filled with air or gas and used for decoration or as a toy | French from Italian | The children laughed as they watched the bright _____ float away.
650 fellowship ˈfe-lō-ˌship noun A group of individuals united by shared interests or goals. | from Old English 'feolaga', meaning 'partner' | The _____ of artists collaborated to create a stunning mural.
651 dogfight ˈdȯg-ˌfīt intransitive verb a fight between aircraft, especially in combat. | from dog + fight, referring to the way planes maneuver like dogs in combat | The two pilots engaged in a _____ above the clouds.
652 scammed ˈskamd verb To cheat or defraud someone. | from the slang 'scam', originating in the 1980s | He felt embarrassed after realizing he had been ______ by a fake online store.
653 haggle ˈha-gəl verb To negotiate the terms of a purchase, especially to obtain a better price. | from Middle English 'haglen', possibly of uncertain origin | I decided to _____ with the vendor to lower the price of the antique.
654 fathom ˈfa-thəm noun a unit of length equal to six feet used for measuring water depth. | Middle English fadme, from Old English fæthm outstretched arms | The diver measured the depth of the ocean in _____.
655 handyman ˈhan-dē-ˌman noun A person skilled at various small tasks and repairs. | from hand + man, referring to a man skilled in manual tasks | The _____ was called to repair the broken door.
656 warlord ˈwȯr-ˌlȯrd noun a leader in a military context who exercises control over a region often through force | from Middle English, combining 'war' and 'lord' | The _____ commanded respect from his followers.
657 predator ˈpre-də-ˌtər noun an organism that preys on others for food. | from Latin 'praedator', meaning 'plunderer' | The fierce _____ hunted for food in the tall grass.
658 safari sə-ˈfär-ē intransitive verb a journey or expedition for exploration or hunting | Swahili, journey, from Arabic safarī of a journey | They planned to _____ through the savannah to observe wildlife.
659 mode ˈmōd noun a way or manner of doing something. | Middle English moede, from Latin modus measure, manner | The software has a new _____ for enhanced user experience.
660 flock ˈfläk noun A group of animals gathered together. | Middle English, from Old English flocc crowd, band | A _____ of sheep grazed peacefully in the meadow.
661 brilliant ˈbril-yənt adjective Shining brightly; radiant. | French brillant, present participle of briller to shine, from Italian brillare | His _____ performance in the science fair impressed the judges.
662 dreary ˈdrir-ē adjective having a dull, bleak, or lifeless quality; causing sadness | Middle English drery, from Old English drēorig sad, bloody | The _____ weather made everyone feel gloomy and unmotivated.
663 dribbles ˈdri-bəl noun to flow or fall in small drops or bits. | frequentative of drib to dribble | The faucet _____ water onto the floor, creating a small puddle.
664 shaggy ˈsha-gē adjective Having long, thick, and uncombed hair or fur. | from Middle English shaggie, from shag | The _____ cat lounged lazily on the sunny porch.
665 gala ˈgā-lə noun a festive celebration or event, often marked by entertainment | borrowed from French, borrowed from Spanish, "elegance, pomp" | The annual charity _____ featured live music and delicious food.
666 onions ˈənyənz noun A bulbous plant known for its strong flavor, commonly used in cooking. | Middle English from Middle French | He added chopped _____ to the salad for extra flavor.
667 alone ə-ˈlōn adjective Being by oneself; not accompanied. | Middle English al-one, from al all + one | He felt _____ in the crowded room, despite being surrounded by people.
668 huddling ˈhəd-ləŋ verb to gather closely together in a group. | probably from Middle English | The children were _____ together under the blanket during the storm.
669 balsa ˈbȯl-sə noun Lightweight wood from a tropical tree, used in model building and floats. | Spanish | The model was constructed using lightweight _____ wood for better flight.
670 piano pē-ˈan-(ˌ)ō adverb or adjective a direction in music to be played softly | Italian, from Late Latin planus smooth, level | The musician played the piece _____ to create a calming atmosphere.
671 kernel ˈkər-nᵊl noun Edible part of a seed, often enclosed in a hard shell. | Middle English | The _____ of corn was perfectly popped and ready to eat.
672 robot ˈrō-ˌbät noun a machine capable of carrying out a complex series of actions automatically | Czech, from robota compulsory labor; akin to Old High German arabeit | A _____ can perform tasks that were once thought to be exclusive to humans.
673 hat ˈhat noun A covering for the head. | Middle English from Old English | She wore a stylish _____ to protect herself from the sun.
674 group ˈgrüp noun a collection of individuals or items considered together. | French groupe, from Italian gruppo, by- form of groppo knot | The art exhibit featured a _____ of sculptures and paintings.
675 twinkle ˈtwin-kəl verb to shine with a flickering or sparkling light. | Middle English, from Old English twinclian | The lights in the city began to _____ as night fell.
676 birdie ˈbər-dē noun A score of one stroke under par on a hole in golf. | derived from the word 'bird' in golf slang | The little _____ chirped happily from its nest in the tree.
677 genuine ˈjen-yə-wən adjective Not faked or counterfeit; authentic. | Latin | Her _____ enthusiasm for the project was evident in her actions.
678 initial ə-ˈni-shəl adjective Relating to the beginning or earliest stage. | Anglo-French & Latin; from Latin initialis, from initium beginning | The _____ stages of the project require careful planning.
679 penalty ˈpe-nᵊl-tē adjective A punishment for breaking a law or rule. | Middle English penalte , from Middle French penalité | The law imposes a _____ for driving without a license.
680 abide ə-ˈbīd verb to accept or act in accordance with a decision or rule. | Middle English | I will _____ by the decision made by the committee.
681 roof ˈrüf noun Upper covering of a building. | Middle English, from Old English hrōf | The workers repaired the _____ to prevent further leaks.
682 talent ˈta-lənt noun Natural aptitude or skill. | From Latin 'talentum', meaning 'a sum of money or a weight'. | The artist showcased her _____ for painting in the gallery.
683 snuff ˈsnəf verb to extinguish something, especially a flame, or to put an end to something | Middle English | The firefighters worked quickly to _____ out the flames.
684 sultan ˈsəl-tᵊn adjective a ruler with absolute power, especially in a Muslim context. | Middle French, from Arabic sulṭān | The _____ ruled the kingdom with wisdom and strength.
685 snicker ˈsni-kər verb to laugh quietly in a way that is often hidden or restrained. | origin unknown | He tried to suppress a _____ when he saw the funny video.
686 pick ˈpik verb to use a pointed instrument to break or penetrate something. | Middle English | The child began to _____ at the colorful piñata.
687 heightened ˈhī-tənd verb to raise to a higher degree or level | from height + -en + -ed | The new policy _____ the level of security in the building.
688 halve ˈhav verb to divide into two equal parts. | Middle English, from half half | You should _____ the cake into equal slices for the guests.
689 fellow ˈfe-(ˌ)lō noun a person who shares a common interest or activity with another. | Middle English felawe , from Old English fēolaga , from Old Norse fēlagi | He was excited to meet his _____ at the reunion.
690 volcano väl-ˈkā-(ˌ)nō noun Opening in the Earth's crust through which molten rock, ash, and gases are expelled. | Italian from Latin | The scientist studied the effects of the _____ on the surrounding environment.
691 complex ˈkäm-ˌpleks noun A system of interconnected parts. | from Latin 'complexus', meaning 'entwined' | The project involved a _____ of different technologies working together.
692 breathe ˈbrēth verb to draw air into the lungs and expel it; to respire. | Middle English brethen, from breth | It is essential to _____ deeply during meditation.
693 complaint kəm-ˈplānt noun a formal expression of dissatisfaction or grievance. | Middle English compleynte , from Anglo-French compleint | He filed a _____ about the poor service he received.
694 timely ˈtīm-lē adjective occurring at a suitable or opportune time. | from time + -ly | Submitting your work in a _____ manner is crucial for success.
695 mason ˈmā-sən noun Skilled worker who constructs with stone or brick. | Middle English from Old French | The _____ skillfully crafted a beautiful stone archway.
696 eager ˈēgə(r) adjective Having a strong desire or interest. | Middle English | The _____ children eagerly awaited the start of the show.
697 daybreak ˈdā-ˌbrāk noun the time when light first appears in the morning | Middle English from Old English | They set out on their hike just after _____ to enjoy the sunrise.
698 goober ˈgü-bər noun a peanut or a person who is silly or foolish. | from the African word 'nguba' | He enjoyed a delicious _____ snack during the picnic.
699 useful ˈyüs-fəl adjective having a practical use | from Middle English, from Old French 'useful', from Latin 'usus' | The guide provided _____ tips for using the new equipment.
700 mascot ˈma-ˌskät noun A symbol or emblem that represents a group, often used to bring good luck. | French mascotte, from Occitan mascotto | The team's _____ inspired them to play harder during the game.
701 lifeguard ˈlīf-ˌgärd noun A trained individual responsible for ensuring the safety of swimmers | Middle English plus Middle English from Old French | The _____ monitored the pool closely to ensure everyone's safety.
702 scrooge ˈskrüj noun a person who is stingy or miserly. | from Ebenezer Scrooge, a character in Charles Dickens' 'A Christmas Carol' | The old man was known as a _____ who hoarded his wealth instead of sharing it.
703 sallow ˈsa-(ˌ)lō noun A type of tree or shrub with broad leaves, often found near water | Middle English, from Old English sealh; akin to Latin salix | The craftsman used _____ wood to create sturdy furniture.
704 mince ˈmin(t)s noun Finely chopped meat used in cooking. | from Middle English 'mincen', from Old French 'mincier' | The chef prepared a delicious dish using finely chopped _____.
705 cruiser ˈkrü-zər noun a type of boat or ship designed for fast travel | from Middle English 'cruiser', from 'cruise' | The family took a long trip in their new _____ along the coast.
706 lens ˈlenz noun A transparent optical element that refracts light to converge or diverge beams. | New Latin lent-, lens, from Latin, lentil | The scientist examined the specimen through a powerful _____.
707 ramen ˈrä-mən noun thin wheat noodles typically served in a savory broth. | Japanese rāmen | I enjoy making a quick meal with _____ noodles and fresh vegetables.
708 bunch ˈbənch noun a cluster of flowers or fruits growing closely together. | Middle English bunche | A _____ of flowers bloomed beautifully in the garden.
709 nonclass ˌnän-ˈklas adjective Not pertaining to formal education or academic courses. | English from Latin plus French from Latin | The program includes several _____ clubs for students interested in different activities.
710 surly ˈsər-lē adjective Having a rude or unfriendly disposition. | from Middle English 'surlie', from 'sour' | The _____ customer complained about the service at the restaurant.
711 eclipse i-ˈklips noun the partial or total blocking of one celestial body by another | borrowed from Middle English eclipse, from Latin eclīpsis, from Greek ékleipsis | The lunar _____ captivated everyone watching the night sky.
712 violet ˈvī-ə-lət noun A flowering plant often characterized by its purple or blue blooms. | Middle English | The garden was filled with a vibrant _____ that attracted many bees.
713 basmati ˌbäz-ˈmä-tē- noun a variety of long-grain rice that is fragrant and fluffy when cooked. | Hindi bāsmatī kind of rice, literally, something fragrant | The chef served a fragrant dish of curry with _____ rice.
714 kangaroo ˌkaŋ-gə-ˈrü noun Any of several large marsupials from Australia known for powerful hind legs | probably native Australian name | The zoo featured a large _____ that entertained visitors with its playful antics.
715 leftovers ˈleft-ˌō-vər noun Food or items that remain after a meal. | from the phrase 'left over' | We decided to make a soup with the _____ from the holiday feast.
716 biblical ˈbi-blə-kəl adjective Of or relating to the sacred writings of Christianity or Judaism. | Medieval Latin biblicus, from biblia | The _____ principles found in the text guided the discussion.
717 average ˈa-v(ə-)rij noun a number that summarizes a set of values by dividing sum by count | Middle French avarie damage to ship, from Arabic ʽawārīya | The _____ of the test scores indicated that most students performed well.
718 fourteen fȯr-ˈtēn noun The cardinal number equal to 13 plus 1. | Middle English fourtene , from Old English fēowertīene | The teacher counted the students and found there were _____ in total.
719 various ˈver-ē-əs adjective Composed of distinct or different elements. | from Latin 'varius' meaning 'varied' | The options for the project were _____ and allowed for creative expression.
720 pupil ˈpyü-pəl noun A person receiving instruction, especially a young student. | from Latin 'pupillus', meaning 'small boy' or 'orphan' | The _____ listened attentively as the teacher explained the lesson.
721 beeline ˈbē-ˌlīn noun a direct and straight course taken to reach a destination. | from the belief that nectar-laden bees return to their hives in a direct line | She took a _____ to the store to buy some groceries.
722 ideation ˌī-dē-ˈā-shən noun the process of forming concepts. | Greek plus an English combining form | The team engaged in ________ to generate innovative concepts for the project.
723 snowy ˈsnō-ē adjective covered with or characterized by small white ice crystals. | from snow + -y | The landscape was transformed into a ________ wonderland after the snowfall.
724 highway ˈhī-ˌwā noun a main road designed for fast traffic. | Middle English | The family drove along the ________ to reach their vacation destination.
725 soup ˈsüp noun a liquid dish often made by cooking ingredients such as meat or vegetables | Middle English soupe, from Anglo-French supe, of Germanic origin | The chef prepared a delicious bowl of ____ for the guests.
726 coppernose ˈkä-pər-ˌnōz noun A nose that appears red and inflamed, often associated with acne rosacea | probably by folk etymology from French couperose | His face showed signs of ________ due to years of excessive drinking.
727 furlong ˈfər-ˌlȯŋ noun a unit of distance equal to 220 yards. | Middle English, from Old English furlang, from furh furrow + lang long | The runner completed the race in just under a ________.
728 blues ˈblüz noun a feeling of deep sadness or melancholy. | plural of a Middle English word | She felt the _____ after receiving disappointing news.
729 track ˈtrak noun a mark or line left by a foot or paw. | Middle English trak, from Middle French trac | The park ranger discovered a fresh _____ in the mud near the river.
730 route ˈrüt noun a course or way taken in getting from a starting point to a destination. | Middle English rute, borrowed from Vulgar Latin *rupta | We chose the fastest _____ to avoid traffic jams.
731 attraction ə-ˈtrak-shən noun a quality or feature that evokes interest or attention. | Middle English attraccioun, from Latin attractiōn- | The main __________ of the museum is its impressive dinosaur exhibit.
732 fallout ˈfȯl-ˌau̇t noun the residual material that falls to the ground after a nuclear explosion. | English phrase | The _______ from the environmental disaster affected the entire community.
733 quirky ˈkwər-kē adjective Characterized by peculiar or unconventional traits. | from quirky, a diminutive of quirk | His ________ sense of style made him stand out in the crowd.
734 undertake ˌən-dər-ˈtāk verb To take on a task or responsibility. | from Middle English 'undertaken', from 'under' + 'tacan' | They decided to _________ a new initiative to promote recycling.
735 rocket ˈrä-kət noun A vehicle designed to travel through space by means of controlled explosions. | From Middle French 'roquette', diminutive of 'roque' | The engineers designed a powerful ______ to explore outer space.
736 biscuit ˈbi-skət noun A small, soft bread often served with meals, typically flaky | Middle English from Middle French | She baked a batch of flaky ________ for the picnic.
737 glint ˈglint verb to give off small flashes of light; to sparkle. | Middle English | The diamond began to _____ as it caught the light from the chandelier.
738 recoiled ri-ˈkȯ̇ild verb to move back suddenly in fear or surprise. | Middle English from Latin | He _____ when the loud noise startled him.
739 tawny ˈtȯ-nē noun a brownish or orange-brown color | Middle English, from Anglo- French tané, literally, tanned | The artist chose a rich _____ for the background of her painting.
740 coastal ˈkō-stəl adjective Relating to or situated on the shore of a sea or ocean. | from Middle English 'costal', from Latin 'costalis' | The _______ region is famous for its stunning ocean views.
741 halal hə-ˈläl verb Permitted or lawful according to Islamic law. | Arabic ḥalāl permissible | The restaurant offers a variety of _________ options for its customers.
742 sunseeker ˈsən-ˌsē-kər noun A person who enjoys being in the heat or light radiated by the sun | from sun + seeker | The _________ relaxed on the beach, soaking up the warm rays.
743 skiff ˈskif noun a small, light boat often used for rowing or sailing. | Middle English skif, from Middle French or Old Italian | They rode the _____ across the calm waters to reach the island.
744 scalp ˈskalp noun The skin covering the top of the head. | Middle English, crown of the head, of Scandinavian origin | The doctor examined the patient's _____ for any signs of injury.
745 freegan ˈfrē-gən noun a person who reduces waste by using discarded food and goods. | blend of Middle English and contraction of Latin | The _____ often gather at local markets to find food that would otherwise go to waste.
746 alto ˈal-(ˌ)tō noun A type of singer with a vocal range that is lower than a soprano and higher than tenor | Italian, literally, high, from Latin altus | The _____ performed a beautiful solo that captivated the audience.
747 reflect ri-ˈflekt verb To return light or heat to a surface. | from Latin 'reflectere', meaning 'to bend back' | The surface of the lake will _______ the sunlight beautifully at sunset.
748 escape i-ˈskāp noun the act of breaking free from confinement or control. | from Latin 'excapere', meaning 'to take out' | The team's successful _________ from the burning building was a miracle.
749 skunk ˈskəŋk noun A small, black-and-white mammal known for strong odor used as defense | earlier squuncke , from Massachusett reflex of Algonquian *šeka·kwa | The children were fascinated by the _____ they spotted in the garden.
750 keeper ˈkē-pər noun a person who manages or oversees something. | Middle English | He was the _____ of the museum, ensuring that all artifacts were well cared for.
751 tiers ˈtir noun a row, rank, or layer of articles | Middle French tire rank, from Old French | The cake was beautifully decorated with colorful ______ of flowers.
752 cord ˈkȯrd noun A length of flexible material used for tying or binding. | Middle English cord, corde, borrowed from Latin chorda | She used a sturdy _____ to secure the package for shipping.
753 celsius ˈsel-sē-əs adjective temperature scale where water freezes at 0 degrees and boils at 100 degrees | Anders Celsius | The weather report indicated that it would be 20 degrees ________ tomorrow.
754 eyelid ˈī-ˌlid noun A movable fold of skin that covers the organ of sight. | from Old English 'ēage' meaning eye and 'lid' | The doctor advised her to avoid rubbing her _____ to reduce irritation.
755 varsity ˈvär-sə-tē noun A team composed of principal players representing a school or college | from Latin 'universitas' meaning 'a whole' | The _______ team practiced every day to prepare for the upcoming tournament.
756 splice ˈsplīs noun the joining of two ropes or parts of a rope by interweaving strands | obsolete Dutch splissen ; akin to Middle Dutch splitten | They learned how to _____ the two cables together for a stronger connection.
757 melted ˈmel-təd verb Changed from a solid to a liquid state through heat | past tense of melt | I _________ the chocolate to create a smooth sauce for the dessert.
758 mundane ¦mən¦dān adjective characterized by a lack of interest or excitement; commonplace | Middle English from Latin | She found joy in the _____ tasks of gardening and cooking.
759 toastmaster ˈtōst-ˌmas-tər noun A person who introduces speakers at a formal gathering. | from 'toast' + 'master' | The ___________ introduced each speaker with enthusiasm and grace.
760 gruesome ˈgrü-səm adjective causing intense horror or disgust. | Middle English | The movie was filled with _____ scenes that left the audience in shock.
761 kennel ˈke-nᵊl noun a structure for housing dogs or other animals. | Middle English kenel , from Vulgar Latin *canile , from Latin canis dog | The dog waited patiently in the ________ for its owner to return.
762 zero ˈzir-(ˌ)ō noun The numerical symbol for the integer that represents no quantity. | French or Italian; from Arabic ṣifr | The teacher explained that ____ represents the absence of quantity.
763 hardtack ˈhärd-ˌtak noun A hard, dry biscuit made from flour and water, used as long-lasting food | from 'hard' + 'tack', referring to durability | Sailors often relied on ________ as a staple food during long voyages.
764 peat ˈpēt noun A dark, organic material formed from decomposed plant matter in wetlands | Middle English pete piece of peat, of Celtic origin | Some boreal forests contain ____, which can slow fire if it's wet.
765 inlet ˈin-lət noun A narrow waterway or channel, often between land masses. | from Middle English 'inlet', meaning 'to let in' | The boat almost got stuck in the _____.
766 shortage ˈshȯr-tij noun A lack or deficiency of something that is required or desired. | from Middle English, from Old French 'shortage' | There was a troubling ________ of supplies for the troops overseas this year.
767 thawed ˈthȯd verb to change from a frozen to a liquid state | from Old English 'þawian', meaning 'to melt' | The ice ______ quickly when exposed to the warm sunlight.
768 quill ˈkwil noun a writing instrument made from a feather, typically used for ink | Middle English | The poet dipped his _____ into the inkwell, ready to compose his next masterpiece.
769 spiteful ˈspīt-fəl adjective Having or showing a desire to hurt or annoy others. | from spite + -ful | The ________ remarks from her classmates made her feel isolated.
770 overtly ō-ˈvərt-lē adverb In a manner that is clear and obvious; not hidden. | from over + -ly | She _______ expressed her excitement about the upcoming field trip.
771 medalist ˈme-də-list noun a person awarded a metal disk for achievement in a competition | French medailliste, from Italian medaglista | She was thrilled to finally become a ________ after years of hard work.
772 nation ˈnā-shən noun a group of people sharing a common culture, language, or history | Middle English nacioun, from Latin nation-, natio birth | The ______ celebrated its independence day with a grand parade.
773 muscle ˈməs-əl noun A tissue composed of cells that can contract to facilitate movement in the body | Latin | The weightlifter injured his ______ while doing squats.
774 struggle ˈstrə-gəl noun a determined effort to overcome difficulties. | from Old French 'estrugle' | Finishing her homework before the deadline was a _____.
775 crimp ˈkrimp noun a shape or form that is wavy or pinched. | Dutch or Low German krimpen to shrivel | The fabric had a _____ that added texture to the design.
776 snazzy ˈsna-zē adjective stylishly attractive or appealing. | origin unknown | She wore a ______ new outfit to the party and turned heads all night.
777 acute ə-ˈkyüt adjective sharp or severe in effect; intense | Middle English, borrowed from Latin acūtus "sharpened, pointed" | The patient had an _____ pain in his chest and was rushed to the emergency room.
778 daisy ˈdā-zē noun A flowering plant characterized by white petals and yellow center | Middle English dayeseye , from Old English dægesēage day's eye | The garden was filled with _____ flowers.
779 hostile ˈhä-stəl adjective of or relating to an enemy | from Latin 'hostilis', meaning 'of an enemy' | The _______ environment made it difficult for the plants to survive.
780 beguile bi-ˈgī(-ə)l verb to attract or charm someone, often in a deceptive way. | Middle English bigilen, from bi- + gile guile | She managed to _______ her classmates into doing the work for her.
781 squeeze ˈskwēz verb to apply pressure to something, often causing it to change shape | alteration of obsolete English quease, from Old English cwȳsan | I had to _______ through the crowded hallway to get to my next class.
782 behavior bi-ˈhā-vyər noun the way in which a person conducts themselves. | alteration of Middle English | His ________ towards his coworkers was always positive and encouraging.
783 pending ˈpen-diŋ verb To hang down. | from French pendant "during," present participle of pendre "to hang" | The branches of the tree were ________ low, creating a natural canopy.
784 frisbee ˈfriz-bē noun a flat, circular object that is thrown and caught for recreation. | Trademark | The children enjoyed playing catch with the colorful ________ in the park.
785 daughter ˈdȯ-tər noun a female offspring or child. | Middle English | My ________ loves to read books about science and nature.
786 venue ˈven-(ˌ)yü noun A location where events, such as performances or sports, are conducted. | borrowed from Anglo- French, from Vulgar Latin *vīcīnātus | The concert will take place at a popular ________ downtown.
787 mentor ˈmen-ˌtȯr noun A person who guides and advises another in a professional or educational context | from Latin 'mentor', meaning 'adviser' | She found a ________ who guided her through her career choices.
788 showed ˈshōd verb to cause to be seen; to present for viewing. | Middle English | He ________ his artwork at the gallery opening last night.
789 nonurban ˌnän-ˈər-bən adjective Relating to or characteristic of areas outside of cities; rural. | Middle English from Latin plus Latin | They chose to live in a ________ area where they could enjoy nature.
790 green ˈgrēn noun the color of grass or leaves; a hue between blue and yellow. | Middle English grene, from Old English grēne | The walls of the room were painted a soft shade of ______.
791 loiter ˈlȯi-tər noun the act of remaining in a place without a specific purpose. | Middle English | He tends to ________ when he has too much time on his hands.
792 portfolio pȯrt-ˈfō-lē-ˌō noun A case or folder used for carrying loose papers or documents. | Italian portafoglio , from portare to carry + foglio leaf | She organized her documents in a sleek ________ for the meeting.
793 slender ˈslen-dər adjective Having a narrow or thin shape. | from Middle English 'slendre', from Old English 'slend' | The ________ figure of the dancer captivated the audience.
794 soap ˈsōp noun A cleansing agent that creates lather when mixed with water. | Middle English sope, from Old English sāpe | I always keep a bar of ________ in my bathroom for washing my hands.
795 argue ˈär-gyü verb to present reasons for or against something in a discussion. | Middle English, from Anglo- French arguer, from Latin arguere | They often _______ about the best way to solve the problem.
796 unity ˈyü-nə-tē noun the quality or state of being one; oneness. | Middle English unite, from Latin unitat-, unitas, from unus one | The community's _______ was evident during the charity event.
797 office ˈä-fəs noun a place where business or professional activities are conducted. | Middle English borrowed from Latin | The manager asked me to deliver the report to the _______.
798 hazard ˈha-zərd noun a condition or situation that poses a risk of harm or injury. | Middle English, from Old Spanish azar , from Arabic al-zahr the die | The fallen tree posed a _________ for drivers on the road.
799 janitor ˈja-nə-tər noun a person whose job is to clean and maintain a building. | Latin | The _________ arrived early to prepare the building for the day.
800 young ˈyəŋ adjective being in the early stage of life or development. | Middle English yong, from Old English geong | The _______ puppy played happily in the backyard.
801 become bi-ˈkəm verb to undergo a change in state or condition. | Middle English | She hopes to ________ a successful artist in the future.
802 clumsy ˈkləm-zē adjective lacking dexterity or grace in movement. | probably from obsolete English clumse benumbed with cold | The artist struggled to paint with her _____ fingers.
803 typhoon tī-ˈfün noun A severe tropical storm in the western Pacific or Indian oceans | Cantonese daaih-fùng big wind + Arabic ṭūfān hurricane | A _____ can bring heavy rain and strong winds to the region.
804 baton bə-ˈtän noun a stick used for directing musical performance or as symbol of authority | French bâton, from Late Latin bastum stick | The police officer carried a _____ for self- defense.
805 lavishly ˈla-vish-lē adverb In a way that is extravagant or abundant. | Middle English laves, from Middle French lavasse torrential rain | The couple hosted a _____ party to celebrate their anniversary.
806 turret ˈtər-ət noun a small tower that is often part of a larger building. | Middle English touret , diminutive of tur, tour tower | The castle's _____ offered a panoramic view of the valley.
807 ordinal ˈȯr-də-nəl noun a collection of forms to be used in the Anglican Communion for ordination | Late Latin ordinalis , from Latin ordin-, ordo | The priest referred to the _____ during the ceremony.
808 profligacy ˈprä-fli-gə-sē noun the quality of being wasteful or extravagant. | from Latin 'profligacia', meaning 'a reckless waste' | The politician's _____ led to public outrage and protests.
809 chronicle ˈkrä-ni-kəl noun a record of events in the order in which they occurred. | Middle English from Latin from Greek | The historian wrote a detailed _____ of the ancient civilization.
810 bruxism ˈbrək-ˌsi-zəm noun the habitual grinding of the teeth, typically during sleep. | irregular from Greek brychein to gnash teeth + English -ism | Many people experience _____ during stressful situations.
811 cellular ˈsel-yə-lər adjective Relating to or consisting of the fundamental units of life. | New Latin from Latin | The scientists observed the sample's _____ qualities under a microscope.
812 abstention əb-ˈsten(t)-shən noun the act of refraining from a particular action or choice. | borrowed from Late Latin abstentiōn-, abstentiō | The community emphasized the importance of _____ from unhealthy habits.
813 frenetic fri-ˈne-tik adverb characterized by fast and energetic activity that is often chaotic | Middle English frenetik, from Greek phrenētikós | A _____ pace can lead to burnout if not managed properly.
814 syllabus ˈsi-lə-bəs noun A document that specifies the subjects and materials in a course | Late Latin, alteration of Latin sillybus label for a book | The ________ outlined the topics to be covered in the course.
815 elite i-ˈlēt noun the most powerful or influential members of a group. | French élite, from Latin eligere to choose | The _____ of the club enjoyed exclusive privileges.
816 malcontent ˌmal-kən-ˈtent noun a person who is dissatisfied with the current situation and protests | Middle French | The _____ voiced their concerns during the town hall meeting.
817 suffix ˈsə-fiks noun a morpheme added at the end of a word to modify meaning | from Latin 'suffixus', meaning 'fastened underneath' | The ______ added to the word changed its meaning significantly.
818 consecutive kən-ˈse-kyə-tiv noun following one after another in order without interruption. | borrowed from Medieval Latin consecūtīvus | He achieved five _____ victories in a row.
819 buzzard ˈbəz-ərd noun A large bird of prey that often feeds on carrion | Middle English | The _____ soared gracefully above the treetops.
820 guru ˈgu̇r-(ˌ)ü noun a person who is an acknowledged leader or teacher in a particular field | borrowed from Hindi, from Sanskrit gurúḥ "heavy, venerable" | The young artist considered her mentor a _____ in her creative journey.
821 noodle ˈnü-dᵊl noun A type of pasta made from unleavened dough shaped into long strips | From German nudel | The chef prepared a delicious _____ soup for dinner.
822 aioli (ˌ)ī-ˈō-lē noun A garlic and olive oil sauce, often thickened with egg yolk. | Occitan, from ai garlic + oli oil | The chef prepared a delicious garlic _____ to accompany the grilled vegetables.
823 lanky ˈlaŋkē adjective tall and thin, often in a way that is awkward or ungainly. | Middle English plus English | The _____ teenager struggled to find pants that were long enough for his legs.
824 ancient ˈān(t)-shənt adjective belonging to the very distant past | Middle English ancien , from Latin ante before | The _______ customs of the tribe were passed down through generations.
825 horizon hə-ˈrī-zən noun the apparent line that separates the earth from the sky. | Middle English orizon, from Greek horizont-, horizōn | The ship sailed towards the _______, disappearing into the setting sun.
826 gremlin ˈgremlən noun a mischievous creature believed to cause problems in machinery | unknown origin | The old computer was acting up again, and he joked that a _______ must have gotten into the system.
827 vial ˈvī-əl noun a small container, typically cylindrical, used for holding liquids. | Middle English fiole, from Latin phiala | The scientist carefully studied the contents of the small ____ under the microscope.
828 taco ˈtä-kō noun a Mexican dish consisting of a folded tortilla filled with ingredients | Mexican Spanish | I could go for a delicious ____ right now.
829 vague ˈvāg adjective not clearly expressed or defined; ambiguous. | borrowed from French, from Latin vagus "moving freely, wandering" | A _____ promise can lead to misunderstandings.
830 minium ˈmi-nē-əm noun A bright red pigment made from lead oxide. | Middle English, from Latin, cinnabar, red lead, of Iberian origin | The artist used ______ to create vibrant highlights in her painting.
831 ululate ˈəl-yə-ˌlāt verb to howl or wail as an expression of strong emotion. | Latin | The sound of the wind caused the coyotes to _______ in the distance.
832 paisley ˈpāz-lē noun A design featuring a swirling, teardrop-shaped motif | named after the town of Paisley in Scotland | She wore a beautiful _______ scarf that brightened her outfit.
833 macrophage ˈma-krə-ˌfāj adjective A type of white blood cell that engulfs and digests cellular debris | borrowed from German Makrophagen | The __________ plays a crucial role in the immune response.
834 mootable ˈmü-tə-bəl adjective open to discussion or debate. | Middle English plus Middle English from Latin | The claim that Maximilian was speeding was ________ at best.
835 emigrate ˈem-ə-ˌgrāt verb To leave one's country to settle in another. | from Latin 'emigrare', meaning 'to move away' | Many families choose to ________ in search of better opportunities.
836 subsequent ˈsəb-si-kwənt adjective occurring after something else in time or order. | Middle English, from Latin subsequens, from sequi to follow | The __________ events led to significant changes in the policy.
837 municipality myu̇-ˌni-sə-ˈpa-lə-tē noun A local political entity with its own government. | from Latin 'municipalis' | Elections were held in the ____________ last week.
838 pizzicato ˌpit-si-ˈkä-(ˌ)tō noun a note or passage played by plucking strings | Italian, past participle of pizzicare to pluck | The musician showcased a beautiful _________ passage during the performance.
839 cling ˈkliŋ verb to adhere closely or stick to a surface | Middle English, from Old English clingan | The wet clothes started to _____ to her skin as she stepped into the rain.
840 comment ˈkä-ˌment noun A remark expressing an opinion or reaction. | Middle English, from Latin commentum invention | After reading the article, she left a thoughtful _______ expressing her perspective.
841 buff ˈbəf verb to polish or shine | Middle French buffle wild ox, from Old Italian bufalo | The cobbler spent time to _____ each shoe's surface.
842 detail ˈdē-ˌtāl noun a distinct feature or item that adds to a larger whole | from Middle French 'détail', meaning 'a cutting off' | Note this fine ______ in the lower left corner.
843 cribble ˈkrib-əl verb to cover a surface with small round holes or dots | Middle French crible , from Latin cribrum sieve | The engraver began to carefully _____ the surface.
844 herald ˈher-əld noun one who announces important news or events. | Middle English | The town crier acted as a _____, announcing the latest news to the villagers.
845 broadcast ˈbrȯd-ˌkast noun the transmission of audio or video content to a wide audience | from broad + cast | The _____ had millions of viewers.
846 kingly ˈkiŋlē adjective having the qualities of a male monarch. | Middle English | The prince wore a _____ robe that signified his royal status.
847 attempt ə-ˈtempt verb to make an effort to achieve something. | Latin | She will _____ to finish her project before the deadline.
848 puttering ˈpət-ər-iŋ verb To engage in simple, often aimless activities. | from Middle English 'putter' | He spent the afternoon _________ around the house, organizing his tools.
849 sheaves ʃiːvz noun A quantity of stalks and ears of wheat, rye, or grain bound together | from Old English 'sceaf' meaning 'sheaf' | The farmer stacked the _______ of hay neatly in the barn.
850 soy sȯi noun a dark, salty sauce commonly used in Asian cuisine. | Japanese shōyu | I enjoy adding _____ sauce to my stir-fry dishes.
851 baleful ˈbāl-fəl adjective Having a harmful or sinister effect. | from Middle English, from Old English 'bealu' meaning 'harm' | The villain cast a _______ look at the hero as he plotted his revenge.
852 refer ˌrē-ˈfər verb to direct attention to a source for information or consideration | Middle English referren, from Latin referre to bring back | Teachers often _____ to various resources to enhance their lessons.
853 empower im-ˈpau̇(-ə)r verb to give power or authority to someone. | Middle English from Latin plus Middle English | The program aims to _____ students by giving them leadership opportunities.
854 refuge ˈre-fyüj noun a place that provides shelter or protection from danger or hardship | from Latin 'refugium', meaning 'a place to flee to' | The family sought ______ from the storm in a sturdy building.
855 recess ri-ˈces noun a break or interval during which normal activities are suspended | Latin recessus, from recedere to recede | The students eagerly awaited their lunch during the short ____.
856 praise ˈprāz noun An expression of approval or admiration. | from Middle English 'praysen', from Old French 'prier' | The coach received _____ from the community for his dedication to the team.
857 strudel ˈstrü-dᵊl noun A type of pastry made from thin layers of dough filled with sweet or savory ingredients | German, literally, whirlpool | The bakery is famous for its delicious apple _____ filled with cinnamon.
858 flimsy ˈflim-zē adjective lacking strength or solidity; weak. | perhaps alteration of Middle English plus English | The paper was too _____ to hold up under the weight of the books.
859 mattress ˈma-trəs noun A large, rectangular pad used for sleeping, typically filled with foam or springs | Middle English materas, from Arabic maṭraḥ place where something is thrown | I decided to invest in a new _____ to improve my sleep quality.
860 errand ˈer-ənd noun a trip made to perform a specific task or duty. | Middle English erend message, from Old English ǣrend | She has a quick _____ to run before the meeting starts.
861 auction ˈȯk-shən noun a public sale in which goods or property are sold to highest bidder | Latin auction-, auctio, from augēre to increase | The charity held an _____ to raise funds for the local shelter.
862 fife ˈfīf noun A small, high-pitched wind instrument similar to a flute | German Pfeife pipe, from Old High German pfīfa | The musician played the _____ beautifully during the concert.
863 opera ˈä-p(ə-)rə adjective a drama set to music and made up of vocal pieces with orchestral accompaniment | Italian, work, from Latin opus work | The audience was captivated by the dramatic _____ performance at the theater.
864 endearing in-ˈdir-iŋ verb Inspiring affection. | from the verb 'endear' | The kind gesture was meant to _________ her friend's spirits during a tough time.
865 floor ˈflȯr noun the lower surface of a room on which one stands. | Middle English flor, from Old English flōr | The children played on the colorful ____ in the school gym.
866 nutrition n(y)u̇-ˈtri-shən noun The process by which living organisms take in and utilize food | Late Latin from Latin | Proper _____ is essential for athletes to perform at their best.
867 clearance ˈklir-əns noun The act of removing or getting rid of something to create space | from Middle English, from Old French 'clere' | The city organized a _________ to clear out the old park for new developments.
868 immediate i-ˈmē-dē-ət adjective occurring without delay; instant. | Latin | The team needed _____ feedback to improve their project before the deadline.
869 odor ˈō-dər noun a distinctive smell | Middle English odour, borrowed from Latin odor | The sweet _____ of the flowers filled the garden with a pleasant aroma.
870 cruel ˈkrü-əl adjective disposed to cause pain or suffering; lacking kindness. | Middle English, from Latin crudelis | It was _____ of the bully to tease the new student in front of everyone.
871 defunct di-ˈfəŋkt noun no longer in use or operation. | Latin defunctus , from past participle of defungi to finish, die | The old factory is now ________ and no longer in operation.
872 sister ˈsi-stər noun A female who has one or more siblings. | from Old French 'sistre', from Latin 'soror' | My _________ and I often share secrets and dreams.
873 jackal ˈja-kəl noun a small, nocturnal canid found in Africa and Asia, known for scavenging | Turkish çakal , from Persian shaqāl | The _____ roamed the savannah in search of food.
874 limpid ˈlim-pəd adjective clear and transparent; easily understood. | French or Latin | The teacher's _____ explanations helped the students grasp the difficult concepts.
875 ergo ˈer-(ˌ)gō adverb for that reason | Middle English, from Latin | The project was delayed, _________, we need to adjust our timeline.
876 puppetry ˈpə-pə-trē noun the art or practice of creating and performing with puppets. | from puppet + -ery | The workshop focused on the art of _____ and storytelling.
877 solo ˈsō-(ˌ)lō noun a musical composition for a single voice or instrument | Italian, from solo alone, from Latin solus | The pianist performed a beautiful ____ that left the audience in awe.
878 clingy ˈkliŋ-ē noun a tendency to cling or hold on closely to someone or something. | from cling + -y | The _____ fabric clung tightly to the surface of the table.
879 bronco ˈbräŋ-kō noun a wild or unbroken horse, especially one used in rodeos. | Mexican Spanish, from Spanish, literally, rough, wild | The cowboy expertly rode the wild _____ across the open plains.
880 stevia ˈstē-vē-ə noun A plant known for its leaves that are used as a natural sweetener. | New Latin, from Petrus Jacobus Stevus Spanish physician | Many people prefer using _____ as a natural sweetener in their beverages.
881 impeach im-ˈpēch adjective to charge a public official with misconduct. | Middle English empechen , from Latin impedicare to fetter | The committee decided to _____ the official for misconduct in office.
882 tearjerker ˈtir-ˌjər-kər noun A work, especially a film or novel, that evokes strong emotions and tears | from tear + jerker | The movie was a real _____ that left everyone in tears by the end.
883 glacier ˈglā-shər noun A large mass of ice formed from compacted snow that moves slowly over land. | French dialect from Latin | The massive _______ slowly carved out the valley as it moved down the mountainside.
884 control kən-ˈtrōl verb to exercise influence over the operation or function of something. | Middle English | He learned how to _____ the complex machinery to ensure it operated smoothly.
885 pandemic ˌpan-ˈde-mik noun an outbreak of a disease that occurs over a wide geographic area | from Greek 'pan' meaning 'all' and 'demos' meaning 'people' | The world faced a serious ________ that changed daily life for everyone.
886 lunch ˈlənch noun a meal eaten in the middle of the day, often lighter than dinner. | probably short for luncheon | She enjoyed a light _____ with her friends during the midday break.
887 bagel ˈbā-gəl noun a round bread roll with a hole in the middle, typically boiled before baking | Yiddish | I prefer a plain _____ with butter and jam for breakfast.
888 stylistic ˌstī-ˈlis-tik adjective relating to the distinctive features of a particular style in language | International Science Vocabulary | The author focused on _______ elements to enhance the narrative.
889 tattle ˈta-tᵊl noun the act of revealing secrets or gossiping about others. | Middle Dutch tatelen ; akin to Middle English tateren | His constant _______ about others made him unpopular among his peers.
890 seats ˈsēts noun a place designed for sitting. | Middle English | The theater provided comfortable _____ for all the audience members.
891 tortilla tȯr-ˈtē-yə noun a thin, round, unleavened bread made from cornmeal or wheat flour | borrowed from American Spanish, from Spanish, diminutive of torta "cake" | I wrapped the filling in a warm _____ to create a tasty meal.
892 whereas ˌhwe-rˈaz noun a conjunction used to introduce a clause that contrasts with a preceding statement | Middle English where as , from where + as | The legal document included a _______ that outlined the responsibilities of each party.
893 procedure prə-ˈsē-jər noun A series of actions or steps taken to achieve a particular end. | from Latin 'procedere' meaning 'to go forward' | The scientist detailed the _______ for conducting the experiment accurately.
894 wadge ˈwäj noun a bundle or mass of something, often used to refer to papers or documents | alteration of Middle English | She handed him a thick _____ of papers to review before the meeting.
895 thicket ˈthik-ət noun A dense growth of shrubs or small trees. | from Middle English 'thik' meaning dense or thick | The deer found safety in the dense _______ near the river.
896 kickball ˈkik-ˌbȯl noun a game similar to baseball in which players kick a ball instead of using a bat | Middle English plus Middle English | The children gathered to play _____ during recess.
897 cringle ˈkriŋ-gəl noun a loop or grommet at the corner of a sail for securing a line. | Low German kringel, diminutive of kring ring | The sailor adjusted the _____ to secure the sail properly.
898 mission ˈmi-shən noun a specific task or duty assigned to a person or group. | New Latin, Medieval Latin, & Latin; from mittere to send | The team's _____ was to complete the project by the end of the month.
899 rebuff ri-ˈbəf noun a sharp or abrupt rejection or refusal. | from Middle French 'rebuffe', meaning 'to push back' | His abrupt _______ left everyone in the room speechless.
900 final ˈfī-nəl adjective being or occurring at the end; conclusive. | Middle English, borrowed from Latin finalis, from finis end | The committee reached a _____ conclusion after extensive discussions.
901 gossip ˈgä-səp noun A person who spreads rumors or talks about the private affairs of others. | from Middle English 'gossip', meaning 'godparent' or 'close friend' | She is known as a _______ who always shares the latest news about others.
902 tantrum ˈtan-trəm noun a sudden burst of anger or frustration, characterized by shouting | origin unknown | The toddler threw a _______ when he was told it was time to go home.
903 onliest ˈän-lē-əst adjective the only one | Middle English from Old English plus an English combining form | She was the ________ one who could solve the puzzle.
904 induct in-ˈdəkt verb to formally admit someone into a group or organization. | Latin | The committee will ________ new members at the annual meeting.
905 cortex ˈkȯr-ˌteks noun the outer or superficial part of an organ or bodily structure | Latin cortic-, bark | The outer ________ of the brain plays a crucial role in processing information.
906 quiver ˈkwi-vər verb to shake or move with slight trembling motions. | Middle English | He began to ________ with fear as the thunderstorm approached.
907 suitable ˈsü-tə-bəl adjective Having qualities that make something appropriate for a purpose | from Latin 'suitabilis', meaning 'fitting' | The shoes were ________ for hiking in the mountains.
908 deluxe di-ˈləks adjective characterized by luxury and elegance. | French de luxe, literally, of luxury | They stayed in a ________ hotel during their vacation.
909 troll ˈtrōl noun A mythical creature often depicted as a large, ugly humanoid in remote places | from Old Norse 'troll','giant' | In the fairy tale, the hero battled a fierce ________ under the bridge.
910 immense i-ˈmen(t)s adjective extremely large or great in size or amount. | Latin | The project faced an ________ challenge that required innovative solutions.
911 magnify ˈmag-nə-ˌfī verb to increase in size or importance. | Latin | The artist used a magnifying glass to ________ the details of her painting.
912 cheese ˈchēz noun A dairy product made from the pressed curds of milk. | Middle English chese, from Old English cēse, from Latin caseus | I enjoy adding ________ to my pasta dishes for extra flavor.
913 feckless ˈfek-ləs adverb lacking in efficiency or vitality; ineffective. | from Scots, earlier fectles "valueless," from feck value + -less | She can't rely on her ________ son to complete the project.
914 context ˈkän-ˌtekst noun The circumstances or setting in which an event occurs, influencing meaning | From Latin 'contextus', meaning 'to weave together'. | Understanding the ________ of the conversation helped clarify his intentions.
915 parsec ˈpär-ˌsek noun a unit of distance used in astronomy, equivalent to about 3.26 light-years | parallax + second | Astronomers measure distances in ________ to study the universe.
916 munchkin ˈmənch-kən noun A small person, often used affectionately. | originates from the 1900 musical 'The Wizard of Oz' | The ________ curled up on the windowsill, enjoying the sunlight.
917 fuzziness ˈfə-zē-nəs noun the quality of being unclear or indistinct. | perhaps from Low German plus English | The ________ of the painting made it hard to appreciate its beauty.
918 kitchen ˈki-chən noun a room or area equipped for cooking | Middle English kichene , from Latin coquere to cook | The chef designed a modern ________ with state-of-the-art appliances.
919 fruition fru-ˈi-shən noun the attainment of something desired or worked for; realization | Middle English fruicioun, borrowed from Latin fruor, fruī to enjoy | Her efforts finally came to ________ when she opened her bakery.
920 soldiers ˈsōl-jərz noun A person who serves in an army. | from Middle English 'solder', from Old French 'soldier' | The ________ trained rigorously for their upcoming mission.
921 idealist ī-ˈdē-(ə-)list noun a person who is guided by ideals, often to the point of impracticality | French or Late Latin plus English | The ________ envisioned a future where everyone lived in harmony.
922 dodgy ˈdä-jē adjective not trustworthy or reliable; suspicious. | originating from British slang | I found the ________ explanation difficult to follow.
923 rogue ˈrōg adjective characterized by a tendency to act independently or unpredictably | unknown origin | The _____ animal wandered alone in the wilderness.
924 icon ˈī-ˌkän noun a symbol or representation that is widely recognized and admired. | Latin, from Greek eikōn, from eikenai to resemble | He became an _____ in the world of technology after his groundbreaking invention.
925 kilo ˈki-lō noun a metric unit of mass equal to 1,000 grams. | from the Greek 'khilioi' meaning 'thousand' | The recipe called for a _____ of flour to make the bread.
926 quart ˈkwȯrt noun A unit of liquid capacity equal to two pints or one-fourth of a gallon. | from Latin 'quartus' meaning 'fourth' | She measured a _____ of juice for the party.
927 haptic ˈhap-tik adjective relating to the sense of touch or the perception of tactile stimuli. | back-formation from haptics | The gaming controller features a _____ interface that enhances user experience.
928 dojo ˈdō-jō noun a place for training in martial arts. | Japanese dōjō, from dō way, art + -jō ground | The students practiced their techniques at the _____ every Saturday.
929 dejected di-ˈjek-təd adverb low in spirits; depressed | see deject entry 2 | The team was feeling _________ after their disappointing performance.
930 rucksack ˈrək-ˌsak noun a bag carried on the back, typically with two shoulder straps | German, from German dialect, from Rucken back + Sack sack | He slung his _____ over his shoulder before heading out for the day.
931 flagpole ˈflag-ˌpōl noun a tall pole on which a flag is displayed. | perhaps Middle English plus Middle English | The flag was raised high on the _____ during the ceremony.
932 nestle ˈne-səl verb to settle into a snug or comfortable position. | Middle English, from Old English nestlian, from nest | The cat liked to _____ next to the warm fireplace.
933 curfew ˈkər-ˌfyü noun A regulation requiring people to remain indoors during specified hours. | From Middle English 'curfeu', from Old French 'cuevrefeu' (cover fire) | The city implemented a ______ to maintain order during the night.
934 nasal ˈnā-zəl noun a part of a helmet that covers or protects the nose. | Middle English, from Anglo- French, from Latin nasus nose | The helmet's _____ was designed for maximum comfort and protection.
935 fierce ˈfirs adjective marked by intense or aggressive energy | Middle English from Latin | The _____ competition between the two teams made the game thrilling.
936 overweening ˌō-vər-ˈwē-ning adjective Excessively proud of oneself; conceited. | from Middle English, from over- + ween | His ________ attitude often alienated his colleagues.
937 nonviewers ˌnän-ˈvyü-ər noun individuals who do not watch a particular program or event. | Middle English from Latin plus English | The event attracted both fans and _____ who were curious about the show.
938 auto ˈȯ-tō noun a short medieval play on a sacred or biblical subject | Spanish & Portuguese, from Latin | The medieval _____ often conveyed moral lessons through storytelling.
939 grimness ˈgrimˌnə̇s noun the quality of being serious or gloomy in appearance or mood. | Middle English | The _____ of the weather forecast made everyone anxious.
940 danger ˈdān-jər noun exposure to harm or injury; a situation involving risk. | Middle English | The hikers were aware of the _____ posed by the steep cliffs.
941 nuttier ˈnə-tē-ər adjective more eccentric or mentally unbalanced than usual. | Middle English plus an English combining form | His theories became even _____ as he delved deeper into his research.
942 destroyer di-ˈstrȯi(-ə)r noun a person or thing that causes destruction | from Old French 'destroier', from Latin 'destroiare' | The documentary highlighted the _____ of war on communities.
943 famine ˈfa-mən noun a severe shortage of food resulting in hunger. | Middle English, from Anglo- French, from Latin fames | The severe _____ in the region has caused many families to struggle for food.
944 carp ˈkärp noun to complain or find fault in a petty or nagging way. | Middle English, of Scandinavian origin; akin to Icelandic karpa | He tends to _____ about the smallest issues instead of focusing on the bigger picture.
945 goalkeeper ˈgōl-ˌkē-pər noun a player positioned in the goal area whose primary role is to prevent scoring | Middle English from Middle English | The _____ dove to the ground to prevent the ball from entering the net.
946 immortal (ˌ)i-ˈmȯr-tᵊl adjective not subject to death; enduring beyond the grave. | Latin | The ancient texts describe the hero as _____, never succumbing to death.
947 scourge ˈskərj noun a source of harm or suffering. | Middle English, from Anglo- French escorge, from Latin corrigia thong | The drought has become a _____ for farmers, leading to crop failures.
948 profile ˈprō-ˌfī(-ə)l noun the outline or contour of a person or object | Italian profilo, from profilare to draw in outline | The artist captured her subject's _____ beautifully in the painting.
949 utilize ˈyü-tə-ˌlīz verb To make practical and effective use of something. | from Latin 'utilis' meaning useful | We should _______ all available tools to enhance our productivity.
950 friction ˈfrik-shən noun the rubbing of one body against another | Latin | The _____ between the two surfaces created a loud screeching noise.
951 secure sə-ˈkyu̇r adjective free from danger or threat. | Latin securus safe, secure, from se without + cura care | With the doors locked, the house felt _____ from any intruders.
952 bump ˈbəm noun a raised area on a surface. | probably imitative of the sound of a blow | He felt a painful _____ on his arm after bumping into the door frame.
953 queen ˈkwēn noun a female monarch or the wife of a king. | Middle English quene, from Old English cwēn woman, wife | The _____ attended the ceremony in a grand gown adorned with jewels.
954 jammer ˈja-mər noun A device that interferes with radio signals to prevent communication. | from the verb 'jam' + '-er' | The hacker used a ______ to disrupt the communication signals.
955 urgency ˈər-jən-sē noun The quality of being urgent; a pressing necessity. | from Latin 'urgentia', meaning 'to press or drive' | The ______ of the situation prompted immediate action from the team.
956 defer di-ˈfər verb to postpone or delay an action or event. | Middle English differren, from Latin differre | I will _____ my appointment until next week.
957 episode ˈe-pə-ˌsōd noun a distinct part of a series, such as a television or radio program | Greek | The latest _____ of the show left viewers eager for the next installment.
958 strange ˈstrānj adjective not familiar or ordinary; unusual. | Middle English straunge, from Latin extrāneus "not belonging to family" | He found it _____ that the store was closed on a Saturday afternoon.
959 intestines in-ˈte-stənz noun the part of the digestive system where food is digested and nutrients absorbed | Middle English, from Latin intestinum | The surgeon carefully examined the patient's _____ during the operation.
960 patriarch ˈpā-trē-ˌärk noun a male leader of a family or group, often regarded as founder or father figure | Middle English patriarche, from Greek patriarchēs, from patria lineage + -archēs | The _____ of the community was respected for his wisdom and guidance.
961 stratosphere ˈstra-tə-ˌsfir adjective The layer of the atmosphere above the troposphere | borrowed from French stratosphère, from stratus + sphère | The weather balloon ascended into the ______, collecting data on atmospheric conditions.
962 aisle ˈī(-)əl noun a passageway between rows of seats. | alteration of Middle English | She walked down the _____ to find her seat in the theater.
963 conjugate ˈkän-ji-gət adverb joined together especially in pairs | Middle English conjugat , from Latin conjugatus | They shared a _____ relationship that was built on trust and understanding.
964 nostril ˈnä-strəl noun Either of the two external openings of the nasal cavity. | Middle English nosethirl, from Old English nosthyrl, from nosu nose + thyrel hole | He could feel the cold air rush into his _____ as he took a deep breath.
965 influence ˈin-flü-əns noun the power to produce an effect indirectly or to sway someone's thoughts | Middle English, from Latin influentia, from influere to flow in | Her positive attitude and strong work ethic have had a significant _____ on the entire team.
966 novelties ˈnä-vəl-tēz noun The quality of being new, original, or unusual. | from Latin 'novus' meaning 'new' | The store showcased a variety of _________ that captured the attention of shoppers.
967 revulsive ri-ˈvəl-siv adjective causing a strong reaction | from Latin 'revulsus', meaning 'to pull away' | The _________ reaction to the shocking news was evident on everyone's faces.
968 casket ˈkas-kət noun a box or chest for holding valuables or the remains of the deceased | Middle English, perhaps modification of Middle French cassette | The treasure was hidden inside a beautifully crafted _____ made of oak.
969 venously ˈvēnəs-lē adverb In a manner pertaining to or involving veins. | Latin plus an English combining form | The medication was administered _____ to ensure quick absorption into the bloodstream.
970 osmium ˈäz-mē-əm noun a blue-gray or blue-black hard brittle very heavy polyvalent metallic element | Greek osmḗ "smell, odor" + -ium | The scientist explained how _________ is used in various industrial applications.
971 worrisome ˈwər-ē-səm adjective causing anxiety or concern. | from worry + -some | His constant late-night phone calls were becoming increasingly _____ for her.
972 transect tran(t)-ˈsekt noun a segment or portion of land that is cut across for study or analysis | trans- + intersect | The construction team planned to _________ the area for the new road.
973 acoustic ə-ˈkü-stik adverb of or relating to sound or the sense of hearing | acoustic borrowed from Greek akoustikós, from akoustós "heard" | The _________ properties of the instrument made it ideal for sound experiments.
974 scholarship ˈskä-lər-ˌship noun A financial award given to a student to support their education. | from Middle English 'scoler' + 'ship' | She received a ___________ that allowed her to pursue her studies abroad.
975 pernicious pər-ˈni-shəs adverb highly damaging or destructive, often in a way not easily seen | Middle English, from Latin perniciosus , from pernicies destruction | The _________ influence of misinformation can lead to widespread confusion.
976 ramson ˈram-sən noun a wild garlic with broad leaves, often found in damp woods. | Middle English ramsyn , from Old English hramsan | In spring, we often forage for _________ in the woods.
977 pythagorean pə-ˌtha-gə-ˈrē-ən adjective relating to the mathematical principles associated with Pythagoras | from the name of the ancient Greek philosopher Pythagoras | The mathematician discussed the principles of ___________ in his lecture.
978 axiom ˈak-sē-əm noun self-evident truth used as a basis for reasoning | borrowed from Latin axiōma "fundamental proposition," from Greek axíōma | One of the _________ of the theory of evolution is natural selection.
979 tart ˈtärt adjective having a sharp taste or flavor; acidic. | Middle English, from Old English teart sharp, severe | The lemon _____ added a refreshing zing to the dessert.
980 aura ˈȯr-ə noun a subtle sensory stimulus or influence that surrounds a person or thing | Middle from Latin from Greek | The mystical _____ surrounding the old temple seemed to draw visitors in.
981 large ˈlärj adjective having a greater size or capacity than usual. | Middle English, from Latin largus generous, plentiful | The _____ dog at the shelter was looking for a loving home.
982 queso ˈkā-sō noun a melted cheese dip often flavored with chili peppers. | borrowed from Spanish, "cheese," going back to Latin cāseus | I can't wait to dip my tortilla chips in the warm, melted _____ at the party.
983 spying ˈspī-īŋ verb to observe secretly, often for the purpose of gathering information | Middle English | The detective was accused of _____ on the suspect to gather evidence.
984 tango ˈtaŋ-(ˌ)gō noun A lively dance originating in Argentina, characterized by close partner connection | American Spanish | The couple gracefully danced the _______ at the wedding reception.
985 herd ˈhərd adjective a group of animals of one kind that live or are kept together | Middle English, from Old English heord | The farmer raised a _____ of cattle on his expansive ranch.
986 neighbor ˈnā-bər noun a person living near another. | Middle English, from Old English nēahgebūr (near dweller) | My _____ offered to help me with my gardening project.
987 yield ˈyēld verb to produce or provide as a natural result. | Middle English, from Old English gieldan; akin to Old High German geltan | The apple trees in the orchard will _____ a large quantity of fruit this year.
988 squad ˈskwäd noun a small organized group of individuals working together for a specific purpose | Middle French esquade, from Old Spanish & Old Italian squadra | The elite _____ was deployed for a special operation.
989 barren ˈber-ən adjective not able to produce offspring or fruit; unproductive. | Middle English bareine, from Anglo- French barain | The landscape appeared _____ after the drought affected the region.
990 walrus ˈwȯl-rəs noun A large marine mammal with tusks and whiskers, found in Arctic waters. | Dutch, of Scandinavian origin; akin to Danish hvalros | The aquarium features a large _______ swimming gracefully in the water.
991 aboard ə-ˈbȯrd adverb On or into a vessel, such as a ship or train. | from Middle English 'aborde', from Old French 'abord' | We all climbed _______ to enjoy the scenic view from the deck.
992 gnome ˈnōm noun A small, often mythical creature depicted as a tiny humanoid. | from Latin 'gnomus', possibly from Greek 'gnōmē' meaning intelligence | The garden _____ added a whimsical touch to the flower bed.
993 lexicon ˈlek-sə-ˌkän noun The complete set of words and phrases in a language. | from Greek 'lexikon' meaning 'word' | The new vocabulary words were added to the students' _______ for the lesson.
994 subversive səb-ˈvər-siv adverb tending to undermine or overthrow established authority or norms | Latin subversus (past participle of subvertere) + English -ive | The activist's speech was seen as _________ by those in power.
995 ibuprofen ˌī-byu̇-ˈprō-fən noun A medication used to reduce pain, inflammation, and fever. | is- + butyl + propionic acid + -fen | The doctor prescribed _________ to help alleviate her pain.
996 burglarious ¦bər-¦gler-ē-əs adverb of or relating to the act of breaking into a building with intent to commit a crime | burglary + -ous | The police investigated the _________ entry into the building.
997 hallucinate hə-ˈlü-sə-ˌnāt noun to perceive things that are not present | Latin hallucinatus , past participle of hallucinari to prate, dream | The patient may _________ during the night if the medication is not effective.
998 tubular ˈtü-byə-lər adjective having the shape or characteristics of a tube. | from Latin 'tubularis', meaning 'of a tube' | The plant has a _________ structure that allows it to grow tall.
999 argument ˈär-gyə-mənt noun a statement or series of statements for or against something | Middle English from Latin | Their discussion turned into an intense _____ about the best course of action.
1000 quarrelsome ˈkwȯr(-ə)l-səm adverb disposed to engage in disputes or arguments. | from quarrel + -some | The two siblings were often _________ over trivial matters.
"""

def parse():
    items = []
    lines = [l.strip() for l in raw_text.strip().split('\n') if l.strip()]
    for line in lines:
        parts = [p.strip() for p in line.split('|')]
        first = parts[0].split()
        num = int(first[0])
        word = first[1]
        pron = first[2]
        pos = " ".join(first[3:])
        defn = parts[1] if len(parts) > 1 else ""
        etym = parts[2] if len(parts) > 2 else ""
        sent = parts[3] if len(parts) > 3 else ""
        items.append({
            'num': num,
            'word': word,
            'pron': pron,
            'pos': pos,
            'definition': defn,
            'etymology': etym,
            'sentence': sent,
            'pdf': 2
        })
    print(f"Parsed PDF 2: {len(items)} items. Range: {items[0]['num']} to {items[-1]['num']}")
    with open('scripts/data/part2.json', 'w') as f:
        json.dump(items, f, indent=2)

if __name__ == '__main__':
    parse()

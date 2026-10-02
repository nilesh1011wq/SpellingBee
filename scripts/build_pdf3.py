import json, re

# PDF 3: Words 1001 to 1500
raw_text = """
1001 scribbly ˈskrib-lē adjective characterized by hasty or careless writing or drawing. | Middle English from Latin plus English | The child presented a _____ note filled with colorful doodles.
1002 talisman ˈta-ləs-mən adjective An object believed to have magical powers to protect or bring good luck. | French talisman or Spanish talismán or Italian talismano ; from Arabic ṭilsam | He carried a small _______ in his pocket for good luck during the game.
1003 abnegation ˌab-ni-ˈgā-shən noun the act of rejecting or renouncing something. | Middle English abnegacioun , from Late Latin abnegātiōn-, abnegātiō | The monk practiced _________ to focus on his spiritual growth.
1004 lynching ˈlinch noun the act of putting someone to death by mob action without legal authority | after lynch law | The mob decided to take justice into their own hands and carried out a ________.
1005 peninsula pə-ˈnin(t)-sə-lə noun a portion of land nearly surrounded by water and connected with a larger body by an isthmus | Latin paeninsula, from paene almost + insula island | The tourists enjoyed the breathtaking views from the top of the _____.
1006 orzo ˈȯrd-(ˌ)zō noun a type of pasta shaped like grains of rice, often used in soups and salads | Italian, literally, barley, from Latin hordeum | The chef prepared a delicious salad with _____ for a unique texture.
1007 licorice ˈli-k(ə-)rish noun A sweet, aromatic substance derived from the root of a plant | Middle English | The candy shop offered a variety of flavors, including classic _____.
1008 willow ˈwi-lō noun A tree or shrub of the genus Salix with slender branches and narrow leaves | Middle English wilghe, wilowe, from Old English welig | The _____ tree provided shade on a hot summer day.
1009 cogitation ˌkä-jə-ˈtā-shən noun deep thinking or contemplation | from Latin 'cogitatio', meaning 'thinking' | His deep ________ on the meaning of life led him to write a book.
1010 senescent sə-ˈnes-ənt adjective characterized by the deterioration associated with aging. | from Latin 'senescentem', meaning 'growing old' | Her joyful _________ revealed her excitement about the surprise party.
1011 countenance ˈkau̇n-tə-nəns noun the appearance or expression of someone's face. | Middle English contenance, from Medieval Latin continentia | The artist captured the essence of her subject's _____ in the painting.
1012 benign bi-ˈnīn noun having a gentle disposition; not harmful | Middle English benigne , from Latin benignus | The doctor assured the patient that the tumor was _________.
1013 blockhead ˈbläk-ˌhed noun a person who is regarded as stupid or foolish. | from block + head, implying a thick-headed person | He felt like a _________ for forgetting his best friend's birthday.
1014 fajitas fə-ˈhē-tə noun strips of marinated meat, typically grilled, served with tortillas | American Spanish, diminutive of Spanish faja sash, belt | The restaurant served delicious grilled _________ with fresh vegetables.
1015 super ˈsü-pər adjective of higher quality or greater degree than usual | super- | She was _____ thrilled to receive the job offer.
1016 teenagers ˈtēn-ˌā-jər noun A person in the developmental stage between childhood and adulthood, aged 13 to 19 | from 'teen' + 'ager' | Many _________ enjoy exploring new music and trends.
1017 effectual i-ˈfek-chə-wəl adjective producing a desired effect; effective. | Middle English from Latin | The new policy was _____ in improving employee morale.
1018 dabble ˈda-bəl verb to engage in an activity in a casual or superficial way. | by alteration | She decided to _____ in painting as a way to relax.
1019 incarceration (ˌ)in-ˌkär-sə-ˈrā-shən noun the act of imprisoning or the state of being imprisoned | from Latin 'incarceratio', meaning 'imprisonment' | The documentary highlighted the issues surrounding _____ in the justice system.
1020 interact ˌin-tə-ˈrakt verb to act in such a way as to have an effect on each other. | from Latin 'inter-' meaning 'between' + 'agere' meaning 'to act' | Students will have the opportunity to _____ with experts during the workshop.
1021 granular ˈgran-yə-lər adjective having a texture or structure composed of small particles or grains | Late Latin plus an English combining form | The sand on the beach was _____, making it easy to mold into shapes.
1022 paparazzo ˌpä-pə-ˈrät-(ˌ)sō noun a freelance photographer who aggressively pursues celebrities for candid photographs | Italian, surname in the film La dolce vita (1959) by Federico Fellini | The _______ captured candid moments of the celebrity at the event.
1023 croquette krō-ˈket noun a small, rounded mass of meat, fish, or vegetables that is breaded and deep-fried | French, from croquer to crunch | The chef prepared a delicious _____ filled with minced chicken and herbs.
1024 badminton ˈbad-ˌmi-tᵊn noun a game played on a court with a shuttlecock and rackets | probably from Badminton House, seat of the Dukes of Beaufort | They played a friendly match of _____ at the local community center.
1025 udon ˈü-ˌdän noun A type of thick noodle made from wheat flour, commonly used in Japanese cuisine | Japanese | I enjoyed a bowl of _____ served in a savory broth.
1026 alamo ˈa-lə-ˌmō noun a type of tree in the genus Populus | Spanish álamo | The _____ tree provided shade on a hot summer day.
1027 rustling ˈrə-səl noun a soft swishing or crackling sound | Middle English rustelen | The ________ of leaves signaled the arrival of the gentle breeze.
1028 seize ˈsēz verb To take possession of suddenly or forcibly. | from Old French 'saisir', from Latin 'sacire' | He decided to _____ the chance to travel abroad for his studies.
1029 anicca ˈä-nə-kə noun the quality of being transient or temporary. | Pali, from Sanskrit anitya not eternal | The philosophy of ______ reminds us that nothing lasts forever.
1030 hutch ˈhəch noun A shelter or enclosure for small animals. | Middle English 'huch', from Old English 'hycc' | The children watched the rabbit hop around its _____ happily.
1031 rampage ˈram-ˌpāj noun a violent or frenzied outburst of activity. | Scots | The crowd went on a _____ after the team won the championship.
1032 steel ˈstēl noun A strong, hard metal made from iron and carbon, used in construction | Middle English stele , from Old English stȳle | The construction workers used _____ to build the sturdy framework.
1033 dynamic dī-ˈna-mik adjective marked by usually continuous and productive activity or change | borrowed from French dynamique or New Latin dynamicus | The _____ changes in technology have transformed our daily lives.
1034 millennia mə-ˈlen-ē-ə plural noun a period of a thousand years. | New Latin, from Latin mille thousand + New Latin -ennium | Civilizations have risen and fallen over the course of _____.
1035 studio ˈstü-dē-ˌō noun a place where artistic work is done. | Italian, literally, study, from Latin studium | The artist spent hours in her _____ creating beautiful sculptures.
1036 surcease (ˌ)sər-ˈsēs noun a cessation of action or activity. | Middle English sursesen, from Anglo-French surceser | The poet wrote about the need for _______ from the chaos of life.
1037 dugong ˈdü-ˌgäŋ noun a large marine mammal that feeds on seagrass in warm coastal waters | New Latin, genus name, from dugung in Cebuano | The _____ swam gracefully through the warm coastal waters.
1038 reverberant ri-ˈvər-b(ə-)rənt adverb having a quality of echoing or resonating sound. | from Latin 'reverberans', from 'reverberare' | The singer's _________ voice resonated throughout the concert hall.
1039 stowaway ˈstō-ə-ˌwā noun A person who secretly boards a vehicle to travel without paying | from 'stow' + 'away' | The authorities found a _____ hiding in the back of the train.
1040 skydiving ˈskī-ˌdī-viŋ verb the act of jumping from an aircraft and descending by parachute | from sky + diving | They enjoyed the thrill of _____ as they jumped from the plane.
1041 rondeau ˈrän-(ˌ)dō noun A fixed verse form consisting of 13 lines in three stanzas with a refrain | Middle French rondel, rondeau | The poet crafted a beautiful _____ that captured the essence of love.
1042 downcast ˈdau̇n-ˌkast noun A state of being dejected or disheartened. | From down + cast, meaning thrown down. | The _____ of the players was evident after their disappointing loss.
1043 repugn ri-ˈpyün verb to oppose or show strong dislike | Middle English, from Anglo- French & Latin repugnare | The community members decided to _____ the proposed changes to the local park.
1044 hilarity hə̇ˈlarətē noun state of being amused or entertained | Middle French from Latin | The _____ of the children's laughter filled the room during the birthday party.
1045 elaborative i-ˈlab-ə-rə-tiv adjective providing or characterized by detailed explanation or analysis | from Latin 'elaborare' meaning to work out | The scientist provided an _________ analysis of the experiment's results.
1046 zilch ˈzilch noun a quantity of nothing | origin unknown | After the long meeting, they realized they had accomplished _____ in terms of decisions.
1047 galley ˈga-lē noun A type of ship propelled mainly by oars and often sails | From Middle English 'galie', from Latin 'galea'. | The sailors navigated the treacherous waters aboard a sleek ______.
1048 garrulous ˈger-ə-ləs adjective excessively talkative, especially on trivial matters. | Latin | She was known for her _____ stories that could keep anyone entertained for hours.
1049 accolade ˈa-kə-ˌlād noun an expression of praise or admiration. | French from Latin | Receiving the scholarship was a significant ______ for her hard work in school.
1050 austere ȯ-ˈstir adverb stern and cold in appearance or manner | Middle English, from Anglo- French, from Latin austerus | The artist's style was often described as ______, reflecting a minimalist approach.
1051 unchristened ˌən-ˈkri-sᵊnd adjective not having received the Christian sacrament of baptism. | from un- + christened | The child was as innocent as the babe ______, unaware of the world's complexities.
1052 incubation ˌiŋ-kyə-ˈbā-shən adjective the act or process of incubating | from Latin 'incubatio', meaning 'to lie upon' | The project required careful _____ to ensure all aspects were thoroughly considered.
1053 scalpel ˈskal-pəl noun A small, thin-bladed knife used for surgical procedures. | Latin scalper, scalprum chisel, from scalpere to scratch | The surgeon used a precise _____ to make the necessary incisions during the operation.
1054 metronome ˈme-trə-ˌnōm noun A device that produces regular, audible ticks to indicate time intervals | Greek metron + -nomos controlling, from nomos law | The musician relied on a _______ to keep perfect time during the performance.
1055 nucleated ˈnü-klē-ˌā-təd verb Having a nucleus or nuclei, especially in reference to certain types of cells | Latin nucleatus , from nucleus kernel | The biologist studied the _________ cells under a microscope.
1056 variegated ˈver-ē-ə-ˌgā-təd verb having markings of different colors. | from past participle of variegate | The garden was filled with _________ leaves that added vibrant colors to the landscape.
1057 jurassic ju̇-ˈra-sik noun of, relating to, or being the period of the Mesozoic era between Triassic and Cretaceous | French jurassique , from Jura mountain range | The fossils discovered in the region date back to the ________ period.
1058 millennium mə-ˈlen-ē-əm noun a period of 1,000 years. | New Latin from Latin | The celebration marked the end of the second _______ in human history.
1059 shallot shə-ˈlät noun a type of onion that produces small bulbs and is used for flavoring in cooking | modification of French échalote, from Latin escalonia | The chef included _________ in the recipe to enhance the dish's flavor.
1060 doctrinaire ˌdäk-trə-ˈner adjective stubbornly or excessively devoted to a particular doctrine or theory | French, from doctrine + -aire (from Latin -arius) | His _____ beliefs often clashed with the practical realities of the situation.
1061 veda ˈvā-də noun any of the four ancient collections of hymns and religious texts in Hinduism | borrowed from Sanskrit veda- "knowledge, sacred writings" | The ancient texts of the _____ provide insight into early Hindu rituals.
1062 oafishness ˈō-fish-nəs noun the quality of being clumsy or foolish. | Scandinavian plus English plus English | His _____ was apparent when he struggled to follow simple instructions.
1063 mensuration ˌmen(t)-sə-ˈrā-shən noun the process of measuring dimensions or quantities. | From Latin mensuratio, from mensurare 'to measure'. | The students practiced _____ in class to improve their geometry skills.
1064 acrolect ˈa-krə-ˌlekt noun the variety of a language that is considered the most prestigious | acro- + -lect (in dialect ) | In a formal debate, speakers often use an _________ to enhance their arguments.
1065 leviathan li-ˈvī-ə-thən adjective a large sea creature often depicted as a formidable opponent | Middle English, from Late Latin, from Hebrew liwyāthān | The ancient texts describe a _________ that was feared by sailors.
1066 embossed im-ˈbȯst verb To create a design or pattern that is raised above the surface. | from Middle French 'embosser', meaning to raise or protrude | The artist _________ the design onto the surface of the metal.
1067 dimple ˈdim-pəl noun a small natural indentation in the skin, often found on the cheeks | Middle English dympull; akin to Old High German tumphilo | Her smile was accentuated by a cute _____ on her right cheek.
1068 copious ˈkō-pē-əs adjective existing in large amounts; abundant. | Middle English from Latin | The chef prepared a _____ feast for the guests at the banquet.
1069 abacus ˈa-bə-kəs noun A device used for performing arithmetic calculations with beads on rods | Middle English from Latin from Greek | The children learned to use an _____ to solve math problems.
1070 surfactant sər-ˈfak-tənt noun A substance that reduces surface tension of a liquid, facilitating spreading | surface-active + -ant | The detergent contains a _________ that helps it clean more effectively.
1071 microorganism ˌmī-krō-ˈȯr-gə-ˌni-zəm noun a microscopic or ultramicroscopic living organism, such as a bacterium | International Scientific Vocabulary | The researcher discovered a new _____ that could help in medical studies.
1072 standee ˌstan-ˈdē noun a person who is standing, especially in a crowded place. | from stand + -ee | The crowded bus had several _______ who had no choice but to stand.
1073 crisis ˈkrī-səs noun the turning point for better or worse in an acute disease or situation | Middle English crise, from Latin crisis, from Greek krísis | The community faced a serious _____ when the factory closed down.
1074 thwartwise ˈthwȯrt-ˌwīz adverb in a direction that is crosswise or perpendicular. | from 'thwart' + 'wise' | The path ran __________ to the river, making it easy to cross.
1075 mirage mə-ˈräzh noun an optical illusion caused by atmospheric conditions | borrowed from French, from mirer "to look at, gaze at" | The heat of the pavement created a _____ that made the road appear wavy.
1076 debilitate di-ˈbi-lə-ˌtāt noun to impair the strength or vitality of someone or something. | Latin debilitatus , past participle of debilitare to weaken | The illness can __________ the patient, making recovery difficult.
1077 tense ˈten(t)s adjective stretched tight or rigid. | borrowed from Latin tensus, past participle of tendere to stretch out | The rope was pulled so tight that it became _____.
1078 obsess əb-ˈses verb to preoccupy the mind excessively. | Latin obsessus, past participle of obsidēre to frequent, besiege | He began to _____ over the outcome of the competition.
1079 troop ˈtrüp noun a group organized for a common purpose | from Middle French 'troupe', from Latin 'troppus' | A large _____ of scouts gathered at the park for their meeting.
1080 glaciarium ˌglā-sē-ˈa-rē-əm noun a building or area for ice skating, featuring smooth artificial ice | Latin glacies ice + English - arium | The children had a great time skating at the _____ during winter.
1081 refugee ˌre-fyu̇-ˈjē noun a person who flees from their home or country for safety | French réfugié , past participle of (se) réfugier to take refuge | Many _________ arrived at the camp seeking safety and shelter.
1082 evactor ˈē-ˌvak-tər noun a device that removes liquid or gas from a space by creating a vacuum | from Latin 'evacuare' meaning 'to empty out' | The technician used an _______ to remove water from the flooded area.
1083 dungarees ˌdəŋ-gə-ˈrē adjective a type of sturdy trousers made from denim or similar fabric | Hindi dũgrī & Urdu dungrī | The workers wore _________ while painting the house.
1084 retorts ri-ˈtȯrts noun A quick, witty reply or a comeback | from Middle French 'retort', meaning to twist back | He delivered a clever _______ that left everyone in the room laughing.
1085 gallant ˈga-lənt adjective Showing courage and determination; noble in spirit. | from Middle French 'galant', meaning 'courteous' | The _______ soldier bravely charged into the fray.
1086 scrawled ˈskrȯld verb To write or draw carelessly or hurriedly. | from Middle English 'scrawlen', akin to 'crawl' | He ________ a quick note on the back of the envelope.
1087 pinyin ˈpin-ˌyīn noun A system for transcribing the sounds of Mandarin Chinese using Latin alphabet | Derived from Mandarin pīn yīn, meaning 'spelled sounds'. | Students often practice writing in ______ to improve their pronunciation.
1088 populace ˈpä-pyə-ləs noun the people living in a particular country or area. | borrowed from Middle French, from Italian popolazzo, from popolo people | The _________ gathered in the town square to voice their concerns.
1089 churned ˈchərnd verb To agitate a liquid, especially cream, to make butter | from Middle English 'chirnen', related to 'churn' | The chef _________ the mixture to create a creamy texture.
1090 romano rə-ˈmä-(ˌ)nō noun A hard, sharp cheese from Italy, commonly used grated. | Italian, Roman, from Latin Romanus | She sprinkled _________ on her salad for added flavor.
1091 orology ˌō-ˈräl-ə-jē noun the study of mountains and their formation. | oro- + -logy | The study of _____ helps us understand the formation of mountain ranges.
1092 tractability ˌtraktəˈbilətē noun the quality of being easily managed or controlled. | Latin tractabilitas , from tractabilis tractable | The teacher praised the student's _________ in completing the assignment.
1093 matrix ˈmā-triks noun a surrounding substance within which something else develops | Latin, female animal used for breeding, parent plant | The artist created a stunning _____ that inspired many.
1094 serum ˈsir-əm noun The clear liquid that separates from blood when it clots. | From Latin 'serum', meaning 'whey'. | The lab technician extracted the _____ from the blood sample.
1095 duple ˈdü-pəl adjective consisting of two parts or elements. | Latin duplus double — more at double | The music piece was composed in _____ time, making it easy to dance to.
1096 dermatology ˌdər-mə-ˈtä-lə-jē adjective A branch of medicine that focuses on diagnosis and treatment of skin disorders | from Greek 'derma' meaning skin and 'logia' meaning study | The clinic offers specialized services in _____ for skin conditions.
1097 resistance ri-ˈzi-stən(t)s noun the act of opposing or withstanding | from Latin 'resistentia', meaning 'standing firm' | There was significant _____ to the new policy among the employees.
1098 nomad ˈnō-ˌmad noun a member of a group that migrates seasonally in search of food and resources | borrowed from Latin Nomades, from Greek nomádes pastoral people | The _____ traveled across the plains in search of food and shelter.
1099 groceries ˈgrō-sə-rēz noun items purchased for consumption, typically food and household supplies | Middle English | I need to buy some _____ before the dinner party.
1100 chronic ˈkrä-nik noun marked by long duration or frequent recurrence. | borrowed from French chronique, from Greek chronikós "of time" | She has been managing her _______ pain with medication.
1101 longitude ˈlän-jə-ˌtüd noun angular distance east or west of the prime meridian | Middle English, from Latin longitudin-, longitudo | The map clearly indicated the lines of _________ across the globe.
1102 throttle ˈthrät-əl verb to reduce the flow of a fluid or energy. | Middle English throtelen, from throte throat | He had to _____ the engine to prevent it from overheating.
1103 dimorphism (ˌ)dī-ˈmȯr-ˌfi-zəm noun the condition of having two distinct forms, especially sexual | from Greek 'di-' meaning 'two' and 'morphe' meaning 'form' | The butterfly exhibits a fascinating form of _________ during its life cycle.
1104 jeans ˈjēnz noun trousers made from denim, typically worn casually | shortened form of word from Middle English | He bought a new pair of _____ to wear at the casual party.
1105 literary ˈli-tə-ˌrer-ē adjective Relating to or characteristic of literature. | French from Latin | The author's _____ style captivated readers and critics alike.
1106 accentuate ik-ˈsen(t)-shə-ˌwāt noun to make more prominent or noticeable | borrowed from Medieval Latin accentuātus | The designer aimed to _________ the model's features with strategic lighting.
1107 ramulose ˈra-myə-ˌlōs adjective having many small branches or twigs. | Latin ramulosus , from ramulus + -osus -ose | The _____ tree provided ample shade on a hot summer day.
1108 heliolatry ˌhē-lē-ˈä-lə-trē adjective the worship of the sun. | From Greek 'helios' meaning sun and 'latreia' meaning worship | Many ancient civilizations practiced _____ as part of their religious rituals.
1109 glabrous ˈgla-brəs adjective having a smooth surface without hairs or projections. | Latin glabr-, glaber smooth, bald | The gardener preferred the _____ leaves of the plant for their sleek appearance.
1110 diacritic ˌdī-ə-ˈkri-tik noun A mark added to a letter to indicate a different pronunciation | from Greek diakritikos 'able to distinguish' | The teacher explained how a _________ can change the pronunciation of a letter.
1111 optic ˈäp-tik adjective relating to the eye or vision. | Middle English, from Medieval Latin opticus, from Greek optikos | The _____ examination revealed no issues with her eyesight.
1112 touted ˈtau̇-təd verb to promote or praise publicly | from Middle English 'touten', meaning to trumpet | The company has been _________ its new product as a game changer in the market.
1113 deceitful di-ˈsēt-fəl adverb tending to mislead or create a false impression. | see deceit | His _________ behavior made it difficult for others to trust him.
1114 gallery ˈgal(ə)rē noun a room or building for the exhibition of art. | Middle French from Medieval Latin | The art exhibit featured a stunning collection of works in the _____.
1115 shawarma shä-ˈwȯr-mə noun a Middle Eastern sandwich made with meat and vegetables wrapped in pita | Levantine Arabic shāwurma, from Turkish çevirme | They enjoyed a delicious _________ filled with marinated chicken and fresh vegetables.
1116 valiant ˈval-yənt adverb possessing or acting with bravery or boldness: courageous | Middle English vailant, valiant, from Latin valēre to be strong | The _________ knight charged into battle without fear.
1117 embassy ˈem-bə-sē noun a diplomatic mission or the office of an ambassador. | probably alteration of embassade, from Middle English ambassate | The staff at the _____ worked diligently to resolve the international issue.
1118 depreciate di-ˈprē-shē-ˌāt adjective to lower in value or esteem | Middle English, from Late Latin depretiatus | Critics often _________ the significance of innovative ideas in the industry.
1119 indignant ə̇nˈdignənt adjective feeling or showing anger because of something unjust or unworthy | Latin | He felt _____ after being unfairly criticized by his peers.
1120 nominee ˌnä-mə-ˈnē noun A person who is officially proposed for a position or honor. | from Latin 'nominare' meaning 'to name' | The committee announced the _______ for the prestigious award.
1121 gravity ˈgra-və-tē noun a natural phenomenon by which all things with mass or energy are brought together | Middle French from Latin | Scientists study ______ to understand the movement of celestial bodies.
1122 capture ˈkap-chər noun the act of catching and holding by force | Middle French, from Latin captura, from captus | The team's successful _____ of the opposing flag secured their victory.
1123 squeal ˈskwēl verb to make a high-pitched cry or noise. | Middle English, of imitative origin | The children began to _____ with excitement when they saw the roller coaster.
1124 dandle ˈdan-dᵊl verb to move a child playfully up and down in one's arms or on one's knee | origin unknown | He loves to _____ a baby on his knee while singing a lullaby.
1125 kinetics kī-ˈne-tiks noun a branch of physics that studies effects of forces on motion of objects | from Greek 'kinētikos' meaning 'moving' | The principles of _____ help scientists understand how forces affect motion.
1126 froward ˈfrō-(w)ərd adverb habitually disposed to disobedience or resistance. | Middle English, turned away, from fro from + -ward | Their _________ behavior often led to conflicts with authority figures.
1127 demure də̇ˈmyu̇(ə)r adjective characterized by modesty and reserved behavior; shy. | Middle English from Middle French | She wore a _____ dress that complemented her shy personality.
1128 hopscotch ˈhäp-ˌskäch noun a child's game in which a player tosses an object and hops through spaces | hop + scotch (line, score) | The children enjoyed playing _____ during recess at school.
1129 encircle in-ˈsər-kəl verb to surround or enclose something in a circular manner. | Middle English plus alteration of Middle English from Latin | The fence will _____ the garden to keep out the rabbits.
1130 curriculum kə-ˈri-kyə-ləm adjective the courses offered by an educational institution | borrowed from New Latin, going back to Latin currere to run | The high school _________ includes a variety of subjects for students.
1131 nozzles ˈnä-zəlz noun A device that controls the direction or flow of a fluid. | from Middle English 'nosel', diminutive of 'nose' | The technician replaced the worn _______ on the spray nozzle.
1132 incoherent ˌin-kō-ˈhir-ənt adjective not able to be understood; lacking clarity or organization. | English from Latin plus Latin | His thoughts were so _____ that no one could follow his argument.
1133 aeronautics ˌer-ə-ˈnȯ-tiks noun a science dealing with the operation of aircraft | aeronautic, from Greek aero- + nautikós of ships | Pursuing a degree in _____ can lead to a career in aviation.
1134 adulation ˌa-jə-ˈlā-shən transitive verb excessive admiration or praise. | Middle English adulacioun, from Latin adūlātiō | Celebrities often seek the _________ of fans to boost their public image.
1135 cabbage ˈka-bij noun A round, green or purple vegetable that is a variety of wild European plant | Middle English from Old North French | The chef used fresh _____ to enhance the flavor of the dish.
1136 vespertine ˈve-spər-ˌtīn adjective of or relating to the evening; occurring in the evening. | Latin vespertinus , from vesper | The garden was filled with _________ flowers that bloomed at dusk.
1137 cartoon kär-ˈtün noun a drawing or series of drawings that tell a story or convey a message humorously | Italian cartone pasteboard, cartoon | The artist created a colorful _____ to illustrate the story.
1138 attache ˌa-tə-ˈshā noun a member of a diplomatic staff who is assigned to a specific area of expertise | French, past participle of attacher | An _______ provides valuable insights to the ambassador.
1139 message ˈme-sij noun a written or spoken communication. | Middle English, from Anglo- French, from Latin missus | I sent a _____ to my colleague to confirm the meeting time.
1140 forgeable ˈfȯr-jə-bəl adjective capable of being produced or shaped, especially through artistic means | from forge + able | The designer created a _________ pattern that could be easily reproduced.
1141 buckthorn ˈbək-ˌthȯrn noun Any of several thorny shrubs or small trees of the genus Rhamnus | From Middle English 'bocthorn', from 'boc' (beech) + 'thorn' | The gardener removed the _____ plants to protect the native flora.
1142 zone ˈzōn noun an area or region distinguished from others by specific characteristics | borrowed from Anglo- French & Latin; from Latin zōna belt | The park is located in a designated _____ for wildlife preservation.
1143 assault ə-ˈsȯlt noun a violent physical or verbal attack. | Middle English assaut , from Latin assalire | The police responded quickly to the _________ on the victim.
1144 nutritious nü-ˈtri-shəs adjective providing essential nutrients for health and growth. | Latin | The salad was not only colorful but also very _____ and satisfying.
1145 coalescence ˌkō-ə-ˈle-sᵊn(t)s noun the process of merging or coming together to form a single entity | Latin coalescere + English -ence | The _________ of different cultures can lead to a richer community.
1146 lasagna lə-ˈzän-yə noun a dish made of layers of pasta, cheese, and various fillings, typically baked | Italian lasagna, from Vulgar Latin *lasania cooking pot | She prepared a hearty _______ layered with cheese and meat.
1147 pastrami pə-ˈsträ-mē noun a type of seasoned and smoked beef, typically made from brisket | Yiddish pastrame , from Romanian pastramă | He enjoyed a delicious _________ with mustard and pickles.
1148 tournament ˈtu̇r-nə-mənt noun a competition involving a series of games or contests. | Middle English tornement , from Anglo-French | The annual chess _____ attracted players from all over the country.
1149 schedule ˈske-(ˌ)jül noun a plan for carrying out a process or procedure with lists of times | Middle English, from Medieval Latin scedula slip, page | The project manager created a detailed _____ to ensure timely completion.
1150 sweepstakes ˈswēp-ˌstākz noun A contest in which participants buy tickets for a chance to win prizes | from sweep + stakes | He was excited to participate in the ___________ for a chance to win a car.
1151 renewable ri-ˈnü-ə-bəl noun A resource that can be replenished naturally over time. | from re- + new | Wind energy is considered a valuable _________ source for sustainable development.
1152 vertical ˈvər-ti-kəl noun a direction or position that is perpendicular to the horizon | from Latin 'verticalis', meaning 'of a plumb line' | The artist painted a mural that reached high into the ________ sky.
1153 lamp ˈlamp noun A device that produces light, often using electricity. | Middle English, from Anglo- French lampe, from Greek lampein to shine | The old _______ flickered as the power surged.
1154 ouster ˈau̇-stər noun the act of removing someone from a position or office. | from Middle English, from Old French 'ouster' | The board voted for the ______ of the CEO after the scandal.
1155 acacia ə-ˈkā-shə noun tropical and subtropical trees and shrubs known for compound leaves and fragrant flowers | borrowed from New Latin, from Greek akakía | The furniture was made from beautiful ______ wood, known for durability.
1156 merchandise ˈmər-chən-ˌdīz noun Goods that are bought and sold. | from Middle English 'merchandise', from Old French 'marchand' | The store displayed a wide variety of _________ for the holiday season.
1157 nirvana nər-ˈvä-nə noun a state of perfect happiness or an ideal condition of rest and peace | Sanskrit nirvāṇa , literally, act of extinguishing | He felt a sense of _______ after completing his meditation.
1158 paraplegia ˌpar-ə-ˈplē-jə noun loss of movement and sensation in the lower half of the body | New Latin, from Greek paraplēgiē hemiplegia | She faced challenges due to her _____ but remained determined to succeed.
1159 reservist ri-ˈzər-vist noun a member of a military force that is not in active service but on call | from Latin 'reservata', meaning 'one who reserves' | The _____ was called to active duty after the emergency was declared.
1160 distraught di-ˈstrȯt adverb deeply agitated or upset, often due to emotional distress | Middle English distraght, alteration of distract | The _________ crowd gathered at the memorial service.
1161 prorogue prə-ˈrōg verb to suspend or discontinue a session of a legislative body | Middle English prorogen , from Latin prorogare | The committee decided to ________ the meeting until next week.
1162 supplemental ˌsə-plə-ˈmen-tᵊl noun something added to complete or enhance. | supplement + -al | The airline offered _________ flights to popular vacation destinations.
1163 position pə-ˈzi-shən noun the act of placing something in a particular location or arrangement | Middle English posycion, from Latin position-, positio | The artist carefully chose the _____ of the sculpture to enhance its visual impact.
1164 smoldering ˈsmōl-dər-ing verb to burn slowly without a flame and often with smoke | Middle English smolderen to smother | The logs were _____ in the fireplace, releasing a fragrant smoke into the air.
1165 guarantee ˌger-ən-ˈtē noun a promise or assurance that something will be done or will happen | probably alteration of Middle French | The warranty serves as a _____ that the product will function as promised.
1166 frosty ˈfrȯ-stē adjective characterized by the presence of frost or ice crystals. | from frost + -y | The ______ morning air made the grass sparkle with ice crystals.
1167 gleaming ˈglēmiŋ adjective shining brightly or reflecting light. | Middle English plus English | The polished car had a _____ finish that caught everyone's attention.
1168 anarchy ˈa-nər-kē noun a state of society without government or law. | borrowed from Medieval Latin anarchia, from Greek anarchía | The country fell into _____ after the government was overthrown.
1169 leaking ˈlē-kiŋ verb to allow a substance to escape or pass through a barrier unintentionally | Middle English | The roof was _____, causing water to drip into the living room.
1170 truffle ˈtrə-fəl noun A small, round chocolate confection typically filled with a creamy center | From Old French 'trufle', of uncertain origin. | We enjoyed a rich chocolate _____ for dessert after dinner.
1171 basilica bə-ˈsi-li-kə adjective an oblong building ending in a semicircular apse used in ancient Rome | borrowed from Latin, borrowed from Greek basilikḗ | The ancient ruins of the _____ were a popular tourist attraction.
1172 panelist ˈpan-ə-ləst noun A person who participates in a discussion or debate as part of a group | From 'panel' + '-ist' | The _____ provided thoughtful commentary on the panel's topic.
1173 tempura ˈtem-pə-rə noun a dish of seafood or vegetables coated in batter and deep-fried | Japanese tenpura | The restaurant is famous for its delicious _____ served with a dipping sauce.
1174 catalepsy ˈka-tə-ˌlep-sē adjective or noun a trancelike state characterized by a lack of voluntary movement | Middle English catalempsi , from Greek katalēpsis seizing | The patient experienced _____ during the medical examination.
1175 yesteryear ˌye-stər-ˈyir noun a time in the past, especially a time that is remembered fondly | Middle English plus Middle English | The stories from _____ remind us of simpler times.
1176 camouflage ˈka-mə-ˌfläzh noun the act of concealing personnel or equipment by blending with surroundings | French | The military used _____ to conceal their vehicles from enemy sight.
1177 gazette gəˈzet noun a publication containing news and information, issued at regular intervals | French from Italian from Venetian dialect | The latest news was featured in the town's weekly _____.
1178 allergenic ˈa-lər-jən adjective capable of causing an allergic reaction. | borrowed from German Allergen, blend of Allergie + Antigen | Some foods contain _____ ingredients that can trigger allergic reactions.
1179 herbivore ˈ(h)ərbəˌvō(ə)r noun an animal that primarily feeds on plants. | New Latin | The elephant is a large _____ that grazes on grass and leaves.
1180 bravura brə-ˈvyu̇r-ə noun a showy or brilliant performance, especially in music | Italian, literally, bravery, from bravare to show off | The pianist's performance included a dazzling _____ that impressed the audience.
1181 laundry ˈlȯndrē noun a batch of items, such as clothing or linens, that are to be washed | English plus English | I sorted through the _____ to find my favorite shirt.
1182 necessity nə-ˈse-sə-tē noun The condition of being essential or required. | from Latin 'necessitas', from 'necessarius' | The new phone was a _____ for me since my old one stopped working.
1183 antagonistic (ˌ)an-ˌta-gə-ˈni-stik adverb showing opposition or hostility | see antagonize | The two groups maintained an _________ relationship that hindered cooperation.
1184 longevous (ˈ)län¦jēvəs adjective having a long life; enduring. | Latin | The _________ tortoise is known for its impressive lifespan.
1185 gladiatorial ¦gladēə¦tōrēəl adjective Relating to the arena contests of ancient Rome, involving combatants | from Latin 'gladiator', meaning 'swordsman' | The arena hosted a thrilling _________ combat that drew large crowds.
1186 quinary ˈkwī-nə-rē noun of or relating to a system based on the number five. | Latin quinarius , from quini five apiece | The _________ system is often used in various cultural practices.
1187 civitas ˈsi-və-ˌtäs noun a body of people constituting a politically organized community : city-state | Latin | The _____ of the ancient city played a crucial role in its governance.
1188 gelato jə-ˈlä-(ˌ)tō noun a type of Italian ice cream that is denser and creamier than traditional ice cream | Italian, literally, frozen | I enjoy a scoop of refreshing _____ on hot summer days.
1189 despair di-ˈsper noun a state of hopelessness or a feeling of being overwhelmed by negative emotions | Middle English | He fell into a state of _____ after the unexpected loss.
1190 pistons ˈpis-tənz noun A cylindrical component that moves within a cylinder to create pressure | from French 'piston', derived from Italian 'pistone' | The engine's _______ are essential for its efficient operation.
1191 dogma ˈdȯg-mə noun a belief or set of beliefs held by a group, often without questioning | Latin, from Greek dokein to seem | The scientist challenged the established _____ of the theory.
1192 tangerine ˈtan-jə-ˌrēn noun a small citrus fruit resembling a mandarin orange with deep orange skin | Tangerine (orange), from French Tanger Tangier, Morocco | The garden was filled with ripe _________s ready for harvest.
1193 propulsion prə-ˈpəl-shən noun the act of driving or pushing forward. | borrowed from Medieval Latin prōpulsiōn-, from Latin propellere | The rocket's _____ system was designed for maximum efficiency.
1194 nightingale ˈnī-tᵊn-ˌgāl noun a songbird known for its melodious and often nocturnal singing | Middle English, going back to Old English nehtægale | The sweet song of the _____ filled the night air.
1195 invest in-ˈvest verb to allocate money in order to generate profit or income. | Italian investire to clothe, invest money, from Latin | She decided to _____ in real estate to secure her financial future.
1196 gamut ˈga-mət noun a complete range or scope of something. | modification of Medieval Latin | The artist's work displayed a _____ of colors and styles.
1197 watery ˈwȯ-tə-rē adjective consisting of or resembling water. | from water + -y | The garden's pond was _____ after the heavy rain.
1198 mule ˈmyül noun A hybrid animal resulting from breeding of a male donkey and female horse | Middle English, from Anglo- French mul, from Latin mulus | The farmer raised a _____ to help with the heavy lifting.
1199 fantasia ˌfan-ˈtā-zhə noun a free-form musical composition that is often imaginative and expressive | Italian from Late Latin from Latin | The orchestra performed a beautiful _____ that enchanted the audience.
1200 graffiti grə-ˈfē-(ˌ)tē noun inscriptions or drawings made on surfaces in public places without permission | Italian, plural of graffito | The walls were adorned with vibrant _____ that expressed the community's spirit.
1201 gallon ˈga-lən noun a unit of liquid capacity equal to four quarts or 231 cubic inches | Middle English galun, from Old French jaloie bucket | We filled the container with a _____ of water for the event.
1202 remain rə-ˈmān noun Something that is left after a part has been removed or taken away | from Latin 'remanere' meaning 'to stay behind' | The ancient ruins were all that ______ed of the once-great civilization.
1203 patches ˈpach transitive verb a piece of material used to cover or repair a damaged area | Middle English pacche | The tailor used fabric scraps to create _____ to mend the torn jacket.
1204 elephant ˈel-ə-fənt noun A large herbivorous mammal with a trunk, known for intelligence | Middle English from Latin from Greek | The majestic _____ wandered through the savannah, captivating all who saw it.
1205 respire ri-ˈspī(-ə)r noun to breathe again or anew. | Middle English, from Latin respirare | The athlete took a deep breath to _____ before starting the race.
1206 hydraulics hī-ˈdrȯ-liks noun a branch of engineering concerned with mechanical properties of liquids | from Greek 'hydraulos', meaning 'water organ' | Engineers study _____ to design more efficient water systems.
1207 aesthetic ˌes-ˈthēt-ik adjective relating to beauty or the appreciation of beauty. | borrowed from German, from Greek aisthetikos | The artist chose an _____ color palette to enhance the beauty of the landscape.
1208 lumbar ˈləm-ˌbär noun Relating to the lower back region of the spine. | from Latin 'lumbalis', meaning 'of the loins' | The physical therapist focused on exercises for the _____ region to improve mobility.
1209 vindaloo ˈvin-də-ˌlü noun a spicy dish of Indian origin typically made with meat, garlic, vinegar | Konkani vindalu, from Portuguese vinho de alho (wine of garlic) | The chef prepared a spicy _____ dish that delighted the guests.
1210 hickory ˈhi-k(ə-)rē adjective A type of hardwood tree known for strong wood and edible nuts | short for Virginia Algonquian pawcohiccora pounded nuts | The furniture was crafted from _____ wood, known for its durability.
1211 medicinal mə̇ˈdis(ᵊ)nəl adjective Having properties that promote healing or alleviate symptoms. | Latin | The herbalist recommended _____ remedies to support the healing process.
1212 container kən-ˈtā-nər noun A receptacle or enclosure for holding something. | from Latin 'continere' meaning 'to hold together' | He stored the leftovers in a _____ to keep them fresh for later.
1213 weighty ˈwā-tē adjective Having considerable weight; important or significant. | from Middle English 'weighti', from weight + -y | The _____ issue required the committee to reach a consensus.
1214 golem ˈgō-ləm noun creature formed from inanimate matter and animated through mystical means | Yiddish goylem , from Hebrew gōlem shapeless mass | The legend spoke of a _____ created from clay and brought to life.
1215 mastodont ˈma-stə-ˌdänt adjective large, extinct elephant-like mammal with long tusks and hairy body | New Latin, Mastodon | The _____ teeth of the ancient creature were well adapted for its diet.
1216 ossicle ˈä-si-kəl adjective a small bone in the body, especially in the middle ear | Latin ossiculum , diminutive of oss-, os bone | The tiny _____ in the ear play a crucial role in hearing.
1217 passover ˈpas-ˌō-vər noun A Jewish festival celebrating the liberation of the Israelites from Egyptian slavery | from the exemption of Israelites from slaughter in Egypt | The family gathered to celebrate _____, remembering their heritage.
1218 crimson ˈkrim-zən adjective of a color that is a deep red with a hint of purple | Middle English crimisin , from Arabic qirmizī kermes | She wore a _____ dress that stood out at the party.
1219 nether ˈne-thər adjective situated lower in position or place. | Middle English, from Old English nithera down | The explorers ventured into the _____ depths of the cave.
1220 bamboo (ˌ)bam-ˈbü adjective A type of tall, woody grass with hollow stems | Malay bambu | The _____ plant thrives in the warm, humid climate of the region.
1221 assassination ə-ˌsa-sə-ˈnā-shən noun murder for political reasons | from Latin 'assassinare', meaning 'to kill' | The _____ of a prominent leader can change the course of history.
1222 conveyance kən-ˈvā-ən(t)s noun the act of conveying or the means by which something is communicated | Middle English | The artist's _____ of emotions through her paintings was truly remarkable.
1223 element ˈel-ə-mənt noun A fundamental or essential part of a whole. | Middle English, from Latin elementum | The architect focused on each _______ of the building's design.
1224 reparations ˌre-pə-ˈrā-shən noun compensation or restitution for a wrong or injury. | Middle English reparacion , from Latin reparare | The organization provided _________ to help rebuild the community after the disaster.
1225 reconstitute (ˌ)rē-ˈkän(t)-stə-ˌtüt noun to constitute again or anew | from Latin 'reconstitut-' meaning 'reestablished' | The team decided to _____ the project with new resources and strategies.
1226 income ˈin-ˌkəm noun The money received for work or through investments. | From Middle English 'incom', meaning 'to come in' | His annual _______ increased significantly after he received a promotion.
1227 bulletin ˈbu̇-lə-tᵊn noun a brief announcement or report, especially one issued by an organization | French, from Medieval Latin bulla seal | The latest school _____ informed parents about upcoming events and activities.
1228 data ˈdā-tə noun factual information used as a basis for reasoning or calculation | Latin, plural of datum | The scientist presented the _____ to support her research findings.
1229 spatula ˈspa-chə-lə noun A utensil with a broad, flat blade used for lifting or spreading food | From Latin 'spatula', diminutive of 'spatha' broad blade | He used a _______ to spread the frosting evenly on the cake.
1230 crescive ˈkre-siv adverb characterized by gradual growth or development. | Latin crescere to grow | The _________ growth of the community garden attracted many new visitors.
1231 posterity pä-ˈster-ə-tē noun descendants of a person or group, especially across generations | Middle English posterite , from Latin posterus coming after | The historian wrote a book to preserve the legacy for ________.
1232 educand ˈe-jə-ˌkand noun a person who is being educated. | Latin educandus, gerundive of educare | Each _________ participated actively in the classroom discussions.
1233 elegiac ˌe-lə-ˈjī-ack adjective having a mournful quality, often expressing sorrow or lamentation | Late Latin elegiacus, from Greek elegeiakos | The poem had an _____ quality that resonated with the audience.
1234 skeptical ˈskep-ti-kəl adjective having or showing a doubting attitude toward something. | Probably Latin or Greek | He remained _____ about the effectiveness of the new policy.
1235 adjudicate ə-ˈjü-di-ˌkāt verb to make a formal judgment or decision about a dispute | Latin | The judge will _____ the case after hearing all the evidence.
1236 conglomerate kən-ˈglä-mə-rət adjective composed of diverse elements or parts | Latin conglomeratus , from com- + glomerare to wind into ball | The region is known for its _____ culture, blending various traditions.
1237 medicine ˈme-di-sən transitive verb A substance used to treat illness or alleviate symptoms. | Middle English, from Latin medicina , from medicus | The doctor prescribed a cough _____ to alleviate her symptoms.
1238 allegory ˈa-lə-ˌgȯr-ē noun representation of abstract meaning through concrete forms | Middle English allegorie, from Greek allēgoria | The film serves as an _____ that critiques modern society.
1239 ventricle ˈven-tri-kəl noun a chamber in the heart or a cavity in an organ. | Middle English, borrowed from Latin ventriculus "belly, stomach" | The heart has four chambers, including the left and right _________.
1240 cantina kan-ˈtē-nə noun a pouch or bag at the pommel of a saddle | American Spanish, from Spanish, canteen, from Italian | The travelers enjoyed refreshments at the local _________.
1241 charterhouse ˈchär-tər-ˌhau̇s noun a monastery of the Carthusian order. | folk etymology from French Chartreuse locality near Grenoble | The monks at the _____ dedicated their lives to prayer and contemplation.
1242 pragmatic ˌprag-ˈma-tik adjective dealing with things sensibly and realistically based on practical considerations | Latin pragmaticus, from Greek pragmatikos, from pragma deed | His _____ mindset helped him navigate the challenges of the project.
1243 declaration ˌde-klə-ˈrā-shən noun A formal statement or announcement of intentions or beliefs | from Latin 'declaratio', meaning 'to make clear' | The teacher asked the students to write a ___________ outlining their goals.
1244 punctual ˈpəŋk-chə-wəl noun on time; prompt | Middle English, from Latin punctus pricking, point | The train arrived at the station with _____ precision.
1245 flailed ˈflāld verb to wave or swing wildly. | Middle English | He _____ his arms in frustration when he couldn't find his keys.
1246 artificial ˌär-tə-ˈfi-shəl adjective produced by human skill; not natural. | Middle English, from Latin artificium craftsmanship | The artist created an _____ sculpture that resembled a natural landscape.
1247 igloo ˈi(ˌ)glü noun a dome-shaped shelter made of blocks of snow or ice. | Eskimo | The children built an _____ out of snow during their winter vacation.
1248 plagiarism ˈplā-jə-ˌri-zəm noun using someone else's work or ideas without attribution | from Latin 'plagiaris' meaning 'kidnapper' | The teacher explained the consequences of _________ to the class.
1249 revelation ˌre-və-ˈlā-shən noun the act of making something known, especially previously hidden | Middle English revelacioun , from Latin revelare to reveal | The author's latest book contained a surprising _________ about her childhood.
1250 stegosaur ˈste-gə-ˌsȯr noun large, herbivorous dinosaurs with bony plates on backs and spiked tails | New Latin Stegosauria , from Stegosaurus | The museum displayed a fossil of a _________ that lived millions of years ago.
1251 elegant ˈe-li-gənt verb marked by refined beauty and tastefulness in appearance | Middle French or Latin | The dancer moved with _____ grace across the stage.
1252 haunted ˈhȯn-təd verb To inhabit or visit frequently, especially in reference to spirits | from Middle English 'haunten', meaning to frequent | The old mansion was said to be _____ by spirits from its past.
1253 palmetto pal-ˈme-(ˌ)tō noun any of several low-growing palms with fan-shaped leaves | modification of Spanish palmito , from palma palm | The garden was filled with beautiful _________ swaying in the breeze.
1254 dialect ˈdī-ə-ˌlekt noun A variety of a language characteristic of a particular area or group | From Greek 'dialektos', meaning 'discourse' | The professor taught a course on the local _______ of the region.
1255 segregate ˈse-gri-ˌgāt verb to separate or set apart from others. | Latin segregatus, from se- apart + greg-, grex herd | The organization aims to _____ resources for those in need.
1256 simmer ˈsi-mər noun gentle cooking method just below boiling point | from Middle English 'simmeren', of uncertain origin | The soup was left on the _________ to keep warm.
1257 synopsis sə-ˈnäp-səs noun a summary or general survey of a subject. | Late Latin, from Greek synopsesthai to see together | The author provided a brief ________ of the book at the beginning.
1258 indulgence in-ˈdəl-jən(t)s noun the practice of allowing oneself to enjoy pleasures or luxuries | Latin | He treated himself to an afternoon of _____ at the spa.
1259 dogged ˈdȯ-gəd adjective marked by persistent effort and determination. | see dog | Her _____ determination helped her overcome every obstacle.
1260 cascade ˈkas-ˌkād noun a small waterfall, especially one of a series. | French, from Italian cascata, from cascare to fall | The river formed a stunning _____ as it cascaded down the rocks.
1261 vascular ˈva-skyə-lər adjective Relating to or consisting of vessels that carry fluids in organisms | borrowed from Latin vāsculum small vessel + -aris | The doctor explained how _____ systems function in the body.
1262 septum ˈsep-təm noun a dividing wall or membrane between bodily spaces | New Latin, from Latin saeptum enclosure, fence, wall | The artist's unique style was highlighted by her _________ piercing.
1263 importance ə̇mˈpȯrtᵊn(t)s noun The quality of being significant or valuable. | Middle French from Old Italian | The teacher emphasized the _____ of studying for exams.
1264 occult ə-ˈkəlt verb to conceal or hide from view | from Latin occultāre, frequentative of occulere to hide | The eclipse will _____ the sun for several minutes.
1265 slurry ˈslər-ē noun A mixture of water and solid particles that can flow. | Derived from Middle English 'slur', meaning to slur | The construction crew mixed a _____ of cement and water for the foundation.
1266 acne ˈak-nē noun A skin condition characterized by presence of pimples during adolescence | borrowed from New Latin acnē, from Greek akmḗ point | Many teenagers experience _____ during their adolescent years.
1267 medieval ˌme-dē-ˈē-vəl adjective of, relating to, or typical of the middle ages | Latin plus Latin plus an English combining form | The castle had a _____ design, reminiscent of ancient architecture.
1268 pecan pi-ˈkän noun a nut from a tree native to southern US and Mexico | American French pacane , from Illinois pakani | The pie was filled with sweet _____ halves and topped with whipped cream.
1269 nutty ˈnə-tē adjective having a flavor like that of a hard-shelled dry fruit or seed | Middle English plus English | The snack had a pleasantly _____ taste that complemented the chocolate.
1270 nature ˈnā-chər noun the physical world and everything not made by people | Middle English, from Latin natura, from natus born | The children enjoyed exploring _____ during their field trip.
1271 scold ˈskōld noun a person who reprimands or criticizes someone sharply | Middle English scald, perhaps of Scandinavian origin | The teacher acted as a _____ when the students misbehaved.
1272 larval ˈlär-vəl adjective of or relating to immature form of an insect undergoing metamorphosis | Latin plus Latin | The _____ stage of the butterfly's life is crucial for development.
1273 telepathic ˌte-lə-ˈpa-thik adverb communicating thoughts or feelings without traditional senses | telepathy + -ic | He believed he had _____ powers that allowed him to read minds.
1274 folksiness ˈfōk-sē-nəs noun the quality of being friendly and sociable. | from folk + -iness | The community's _____ was evident during the annual festival.
1275 vanilla və-ˈni-lə noun flavoring derived from pods of a tropical orchid | borrowed from Spanish vainilla "little pod", diminutive of vaina | The cake was flavored with rich _____ extract.
1276 thermostat ˈthər-mə-ˌstat noun an automatic device for regulating temperature | thermo- + -stat | The _____ helps maintain a comfortable temperature in the house.
1277 doorjamb ˈdȯr-ˌjam noun The vertical frame member on either side of a door opening. | from door + jamb | The painter carefully applied the trim around the _________.
1278 budget ˈbədj-ət noun A plan for managing income and expenses. | Middle English bowgette , from Old French bougette leather bag | She created a detailed _________ for her upcoming project.
1279 spree ˈsprē noun a lively or unrestrained activity or indulgence. | origin unknown | They went on a spending _____ after winning the lottery.
1280 inane i-ˈnān adjective lacking sense or meaning; silly. | Latin | His comments were dismissed as _____ and unworthy of consideration.
1281 tropical ˈträ-pi-kəl adjective of, relating to, or occurring in the tropics | Middle English tropikal, from Greek tropikós of the tropics | The resort is known for its beautiful _____ landscapes and vibrant wildlife.
1282 tamarind ˈta-mə-rənd noun A tropical tree producing pod-like fruit with tangy flavor | Spanish & Portuguese tamarindo, from Arabic tamr hindī Indian date | The chef used _____ to add a unique flavor to the dish.
1283 serenade ˌser-ə-ˈnād noun A musical composition sung or played in someone's honor | from French 'serenade', from Italian 'serenata' | He sang a beautiful ________ to express his feelings for her.
1284 virgule ˈvər-(ˌ)gyül noun a punctuation mark (/) used to separate items or indicate alternatives | French, from Latin virgula small stripe, from virga rod | Please write the list of groceries with a _____ separating each item.
1285 happy ˈha-pē adjective feeling or showing pleasure or contentment | Middle English | She felt _____ when she received the good news about her promotion.
1286 lasso ˈla-(ˌ)sō noun a long rope with a loop at one end used for catching animals | Spanish lazo, from Latin laqueus noose, snare | The rancher used a _____ to catch the wild horse that had escaped.
1287 vinaceous vī-ˈnā-shəs adjective having a color resembling that of red wine. | Latin vinaceus of wine, from vinum wine | The wine had a rich _________ hue that captivated the guests.
1288 legitimate li-ˈji-tə-mət adjective conforming to the law or to rules; valid. | Latin | The organization ensured that all its practices were _____ and ethical.
1289 jumbled ˈjəm-bəld adjective characterized by a lack of order or arrangement. | perhaps imitative | The instructions were so _____ that no one could follow them correctly.
1290 vernacular vər-ˈna-kyə-lər adverb using language native to a region rather than literary | Latin vernāculus "domestic, native," from verna slave | The author wrote the story in the local _________ to connect with the community.
1291 bracken ˈbra-kən noun a type of large, coarse fern found in various regions | Middle English braken , of Scandinavian origin | The forest was filled with _________, creating a lush green landscape.
1292 thorn ˈthȯrn noun A sharp, pointed structure on a plant serving as defense | from Old English 'þorn' | The gardener carefully pruned the rose bush to avoid getting pricked by the ____.
1293 melodrama ˈme-lə-ˌdrä-mə noun a dramatic work that emphasizes exaggerated emotions and sensations | modification of French from Late Latin | The play was a thrilling ________ that kept the audience on the edge of their seats.
1294 nutrient ˈnü-trē-ənt noun a substance that provides nourishment essential for growth | Latin nutrient-, nutriens, present participle of nutrire | Fruits and vegetables are essential sources of every important ________.
1295 sword ˈswȯrd noun A weapon with a long blade and hilt, used for cutting or thrusting | From Old English 'sweord' | The warrior wielded his _____ skillfully during the duel.
1296 macaroni ˌma-kə-ˈrō-nē noun a type of pasta shaped like slender tubes | borrowed from regional Italian, plural of macarone | She prepared a delicious dish using _________ and cheese.
1297 battle ˈba-təl noun an engagement between armed forces. | Middle English batel, from Late Latin battalia combat | The generals strategized for the upcoming _____ against their rivals.
1298 stupa ˈstü-pə noun A dome-shaped structure used as a Buddhist shrine or memorial | Sanskrit stūpa | The ancient _______ stood as a testament to the region's rich history.
1299 sugar ˈshu̇-gər adjective A sweet substance derived from plants, used as sweetener | Middle English sugre, from Arabic sukkar, from Sanskrit śarkarā | The novel was filled with _______ moments that delighted the readers.
1300 trove ˈtrōv noun a valuable collection or store of something. | from Middle English, from Old French 'trover' meaning 'to find' | The old chest was a ______ of forgotten memories and artifacts.
1301 collude kə-ˈlüd verb to work together secretly for a fraudulent or illegal purpose | borrowed from Latin collūdere "to play with" | The two companies decided to _________ to gain an advantage in the market.
1302 tankard ˈtaŋ-kərd noun A large drinking vessel, typically with a handle and hinged lid | From Middle English 'tankard', from Old French 'tanquer' | He filled his _______ with ale and joined his friends at the table.
1303 plaintiff ˈplān-təf noun a person who brings a legal action against another | Middle English from Middle French | The _____ filed a lawsuit against the company for damages.
1304 pathos ˈpā-ˌthäs noun a quality that evokes a feeling of pity or compassion | borrowed from Greek páthos "experience, misfortune, emotion" | The novel's tragic ending was filled with _____, leaving readers in tears.
1305 cashmere ˈka-zh-ˌmir noun fine soft wool from undercoat of a goat native to Himalayan region | geographical name | She wore a luxurious _____ scarf that felt soft against her skin.
1306 granita ˌgrä-ˈnē-tə noun a frozen dessert made from flavored ice, often with grainy texture | Italian, from feminine of granito | On a hot day, I enjoyed a refreshing watermelon _____ at the beach.
1307 jovial ˈjō-vē-əl adjective marked by or full of good humor and high spirits. | from Latin 'Jovialis', meaning 'of Jupiter' | His _____ laughter made everyone feel welcome at the party.
1308 votive ˈvō-tiv noun dedicated by a vow | from Latin 'votivus', meaning 'of a vow' | The church displayed a beautiful ______ statue as a sign of devotion.
1309 plummet ˈplə-mət noun a weight, often made of lead, used to determine depth of water | from Middle English 'plummeten', meaning 'to fall' | The fisherman used a _____ to measure the depth of the water.
1310 libretto lə-ˈbre-(ˌ)tō noun the text of a dramatic work, especially an opera | Italian, diminutive of libro book, from Latin liber | The composer carefully crafted the ______ for his new opera.
1311 abominable ə-ˈbäm-nə-bəl adverb deserving of hatred or disgust; extremely unpleasant | Middle English abhomynable, from Late Latin abōminābilis | The community condemned the _______ actions of the corrupt officials.
1312 rubato rüˈbät(ˌ)ō noun a slight and flexible adjustment of tempo in music | Italian | The conductor encouraged the orchestra to use _____ to enhance the performance.
1313 continue kən-ˈtin-(ˌ)yü verb to persist in an activity or process without interruption | Middle English continuen, from Latin continuāre | He decided to _____ his workout routine to achieve better results.
1314 provocation ˌprō-və-ˈkā-shən noun The act of inciting or stimulating a response or action | from Latin 'provocatio', meaning 'a calling forth' | Her constant ___________ led to a heated argument during the meeting.
1315 cognizant ˈkäg-nə-zənt adjective having or showing awareness or knowledge of something | cognizance + -ant | She was _________ of the challenges that lay ahead in her career.
1316 apparel ə-ˈper-əl noun clothing or garments worn by individuals. | Middle English | The store specializes in outdoor _____ for hiking and camping.
1317 wasp ˈwäsp noun stinging insects that are typically slender and have narrow waist | from Old English 'wæsp', related to German 'Wespe' | The _____ built a nest in the eaves of the house.
1318 alcohol ˈal-kə-ˌhȯl noun colorless volatile liquid used as solvent and in beverages | New Latin, from Arabic al-kuḥul | The recipe called for a small amount of _______ to enhance the flavor.
1319 backgammon ˈba-kə-ˌga-mən noun board game for two players aiming to move pieces off board | perhaps from Middle English | They spent the afternoon playing _____ at the park.
1320 participant pär-ˈti-sə-pənt adjective a person who takes part in something | from Latin 'participans' | Each _________ received a medal for their participation in the event.
1321 baptismal ˌbap-ˈti-zməl adjective relating to the ceremony of proclaiming one a Christian | Latin | The church held a special _____ service for new members.
1322 residue ˈre-zə-ˌdü noun A substance that remains after a process | from Latin 'residuum', meaning 'that which remains' | The scientist analyzed the _______ left after the reaction.
1323 flunk ˈfləŋk verb to fail to reach a required standard, especially in examination | probably combination of two words | He was worried that he might _____ his final exam if he didn't study hard.
1324 creed ˈkrēd noun accepted doctrine, especially religious doctrine; a set of beliefs | from Old French 'crede', from Latin 'credo' (I believe) | The church's _____ emphasizes the importance of compassion and forgiveness.
1325 kathakali ˌkä-thə-ˈkä-lē noun classical dance-drama from southern India with elaborate costumes | Malayalam kathakaḷi, from Sanskrit kathā story + kaḷi play | The dancers performed a traditional _____ that captivated the audience.
1326 machiavellian ˌma-kē-ə-ˈve-lē-ən noun cunning, scheming, and unscrupulous, especially in politics | Niccolo Machiavelli | The politician's _____ approach to governance raised ethical concerns.
1327 torta ˈtȯr-tə noun a Mexican sandwich made with a soft roll and filled with meats | borrowed from Mexican Spanish, from Late Latin tōrta | I ordered a tasty _____ filled with grilled chicken and fresh vegetables.
1328 reina ˈrā-nə noun a type of rockfish found along Pacific coast with vibrant colors | Spanish, queen, from Latin regina | The aquarium featured a colorful ____ swimming among the rocks.
1329 retrograde ˈre-trə-ˌgrād adverb moving or directed backward; having a reverse motion | Middle English, from Latin retrogradus | The planet appeared to move in a ________ manner during the astronomical event.
1330 allure ə-ˈlu̇r noun a quality that attracts or charms; an appeal | Middle English aluren, from Old French a- + lure | The artist's work had a mysterious _____ that drew people in.
1331 brigand ˈbri-gənd noun A member of a band of robbers or outlaws who engage in plunder | Middle English brigaunt, from Old Italian brigante | The story featured a notorious _____ who robbed travelers on the highway.
1332 portmanteau pȯrt-ˈman-(ˌ)tō noun a word formed by blending sounds and meanings of two words | Middle French | The term 'smog' is a _____ created from the words 'smoke' and 'fog'.
1333 burelage ˈbyu̇r-ə-ˌlāj noun protective pattern of lines or dots printed on paper to prevent forgery | French, from burèle barrulet + -age | The intricate ________ on the paper made it difficult to forge.
1334 slalom ˈslä-ləm noun a skiing race navigating a winding course between obstacles | Norwegian slalåm , literally, sloping track | The skier navigated the _____ course with remarkable skill.
1335 epinette ˌe-pə-ˈnet noun small coniferous trees of the genus Picea, especially in North America | Canadian French, diminutive of épine thorn, from Latin spina | The children climbed the tall ________ in the park.
1336 able ˈā-bəl adjective having the power, skill, means, or opportunity to do something | Middle English | She was _____ to solve the complex math problem quickly.
1337 brother ˈbrə-thər noun a male sibling | Middle English, from Old English brōthor | My _____ always supports me in my endeavors.
1338 varicose ˈver-ə-ˌkōs adjective characterized by swollen and enlarged veins, especially in legs | borrowed from Latin varicōsus, from varic-, varix dilated vein | The doctor explained that the patient had _____ veins in her legs.
1339 oboe ˈō-ˌbō noun woodwind instrument with double reed and expressive sound | from French 'hautbois', meaning 'high wood' | He played a beautiful tune on his ____ during the orchestra performance.
1340 jeweler ˈjü-ə-lər noun A person who makes or sells decorative items of precious materials | Middle English plus English | The _____ created a stunning engagement ring that sparkled beautifully.
1341 gumption ˈgəm(p)-shən noun readiness to act or make decisions; initiative | origin unknown | She showed great _________ by starting her own business.
1342 gibbet ˈji-bət noun structure for hanging bodies of criminals as public punishment | Middle English gibet , from Anglo-French | The historical exhibit included a replica of a _____ used in ancient times.
1343 womanly ˈwu̇-mən-lē adjective Having qualities traditionally attributed to women | from woman + -ly | She displayed a _____ grace that captivated everyone in the room.
1344 leaflet ˈlēflə̇t noun printed sheet of paper, often folded, for advertising or information | Middle English plus English | You can find a _____ on the bulletin board detailing community events.
1345 aerosol ˈer-ə-ˌsäl noun suspension of fine solid particles or liquid droplets in a gas | aero- + -sol (in hydrosol) | The spray can released an _____ that filled the air with a fine mist.
1346 turpentine ˈtər-pən-ˌtīn noun volatile oil from resin of pine trees used as solvent | Middle English terbentyne, from Latin terebinthina | The artist used _____ to thin the paint and create a smooth texture.
1347 piccata pə̇ˈkätə noun thinly sliced meat sautéed and served with lemon butter sauce | Italian | The chef prepared a delicious veal _____ with a tangy lemon sauce.
1348 apology ə-ˈpä-lə-jē noun a statement expressing regret for an error or offense | Middle English apologe, from Greek apología "speech in defense" | Her heartfelt _____ made it clear that she regretted her earlier actions.
1349 amass ə-ˈmas verb to gather together or accumulate a large quantity of something | Middle French from Latin | He worked hard to _____ a collection of rare coins over the years.
1350 cannon ˈka-nən noun large, heavy artillery piece mounted on wheels | Middle English canon, from Old Italian cannone large tube | The soldiers loaded the _____ with cannonballs before the battle began.
1351 murky ˈmər-kē adjective not clear or transparent; thick with mist or smoke | from Middle English murk, from Old Norse myrkr | The _____ water in the pond made it difficult to see the fish swimming below.
1352 dream ˈdrēm noun a strongly desired goal or purpose | Middle English | Her lifelong _____ was to travel the world and experience different cultures.
1353 frenzy ˈfren-zē noun a state of intense emotional agitation or excitement | Middle English | The crowd erupted into a _____ when the concert tickets went on sale.
1354 portrait ˈpȯr-trət noun A likeness of a person, especially one showing the face | Middle French | The gallery featured a stunning _____ of a famous historical figure.
1355 proceed prō-ˈsēd verb to continue after a pause or interruption | Middle English proceden, from Latin procedere | After the break, we will _____ with the next item on the agenda.
1356 bronze ˈbränz noun yellowish-brown alloy of copper and tin used for sculptures | French, from Italian bronzo | The statue was crafted from _____, giving it a beautiful, rich color.
1357 sensation ˌsen-ˈsā-shən noun physical feeling or perception from contact with the body | Medieval Latin sensation- , from Latin sensus | The sudden noise created a _____ of surprise among the audience.
1358 notion ˈnō-shən noun a general idea or understanding of something | Latin notion-, notio, from noscere | I had the _____ that the movie would be entertaining, but it turned out to be dull.
1359 yen ˈyen noun The basic monetary unit of Japan, used in various transactions | Japanese en | I have a _____ for visiting Japan and experiencing its culture.
1360 type ˈtīp noun a category of things or people having common characteristics | Middle English, from Late Latin typus, from Greek typos blow, model | This _____ of fabric is perfect for making summer dresses.
1361 flavor ˈflā-vər noun distinctive taste of a substance perceived through taste and smell | From Middle English 'flavoure', from Latin 'flavor' | The _____ of the dish was enhanced by the addition of fresh herbs.
1362 beaker ˈbē-kər noun laboratory container with wide mouth and flat bottom | Middle English biker , from Old Norse bikarr | The scientist used a _____ to measure the precise volume of the liquid.
1363 hectic ˈhek-tik noun characterized by intense activity or confusion | from Greek 'hektikos' meaning 'habitual' | The doctor diagnosed her with a _____ fever that left her feeling exhausted.
1364 caves ˈkāvz noun a natural underground chamber or series of chambers | Middle English from Latin | The explorers discovered ancient _____ hidden behind the waterfall.
1365 welcome ˈwel-kəm verb to receive in a friendly manner | Middle English from Old English | The teacher will _____ the students at the beginning of the school year.
1366 juice ˈjüs noun A liquid extracted from fruits or vegetables | Middle English jus, from Latin; akin to Sanskrit yūṣa broth | The chef used fresh fruit to extract the sweet ____ for the dessert.
1367 field ˈfēld noun a tract of open land, especially with grass or low vegetation | Middle English, from Old English feld | The farmer planted crops in the vast _____ that stretched for miles.
1368 concrete ˈkän-ˌkrēt noun building material from cement, water, and aggregates that hardens | from Latin 'concretus', meaning 'to grow together' | The construction crew poured ______ to create a sturdy foundation for the building.
1369 majestic məˈjestik adjective Having grandeur or beauty that inspires admiration | Old French from Latin plus Latin | The _____ eagle soared gracefully above the mountains.
1370 sack ˈsak noun flexible container made of cloth, paper, or plastic for carrying items | Middle English sak, from Latin saccus, from Greek sakkos | He carried a heavy _____ filled with groceries from the store.
1371 floss ˈfläs noun a soft thread used for embroidery or sewing | borrowed from Occitan flos "loose, untwisted silk" | She used colorful _____ to create beautiful embroidery on the fabric.
1372 tomato tə-ˈmā-(ˌ)tō noun A large, edible red berry used in salads and cooking | alteration of Spanish tomate, from Nahuatl tomatl | The salad was topped with fresh slices of ______ for added flavor.
1373 goal ˈgōl intransitive verb the end toward which effort is directed; an aim or desired result | Middle English gol boundary, limit | The team set a challenging _____ to improve their performance this season.
1374 mansion ˈman(t)-shən noun a large and impressive dwelling | Middle English, from Latin mansion-, mansio | The historic _____ was filled with elegant furnishings and beautiful artwork.
1375 jaguar ˈja-ˌgwär noun A large, powerful wild cat native to the Americas with spotted coat | Portuguese, from Tupi jawára large carnivore | The ______ prowled silently through the dense jungle.
1376 nook ˈnuk noun a corner or recess, especially sheltered or secluded | Middle English noke, nok | He found a quiet _____ in the library to read his book.
1377 bias ˈbī-əs noun a tendency to favor one person or group over another | Middle French from Old Provençal | Her personal _____ affected her decision-making in the project.
1378 stiff ˈstif adjective not easily bent or moved; rigid | Middle English stif, from Old English stīf | The metal rod was too _____ to bend without breaking.
1379 nuts ˈnəts adjective crazy or eccentric in behavior or ideas | plural of a Middle English word | He was _____ about his favorite band, attending every concert.
1380 violence ˈvī-ə-lən(t)s noun The use of physical force to harm someone or something | from Latin 'violentia' meaning 'vehemence' | The documentary highlighted the impact of _____ on society.
1381 pasta ˈpäs-tə noun food made from wheat flour and water, shaped into forms | Italian, from Late Latin | I enjoyed a bowl of creamy _____ with marinara sauce.
1382 horrid ˈhȯr-əd adjective Causing horror or disgust; extremely unpleasant | from Latin 'horridus', meaning 'rough, bristly, or terrible' | The _____ weather forced the event to be postponed.
1383 karma ˈkär-mə noun sum of person's actions deciding their fate in future existences | Sanskrit karma fate, work | He believed that his good deeds would create positive _____ in his life.
1384 caramel ˈkär-məl noun sweet sticky substance made by heating sugar until it melts | French from Spanish from Portuguese from Late Latin | The chef used _____ to enhance the flavor of the dessert.
1385 stomach ˈstə-mək noun A sac-like organ in which food is stored and partially digested | from Latin 'stomachus', from Greek 'stomachos' | The doctor explained how the ______ plays a crucial role in digestion.
1386 tutorial tü-ˈtȯr-ē-əl noun A lesson or series of lessons designed for self-directed learning | from Latin 'tutoria', meaning 'guardianship' | The online ______ helped me learn the new software at my own pace.
1387 row ˈrō noun A linear arrangement of objects or people | from Old English 'rōw' | The chairs were arranged in a neat ___ for the event.
1388 beta ˈbā-tə noun a version of a product in development and not yet ready for release | Middle English betha, from Greek bēta, of Semitic origin | I was excited to test the new _____ version of the app.
1389 replicate ˈre-plə-ˌkāt noun to make a copy or duplicate | Middle English replecaten, from Latin replicātus | The scientist aimed to ______ the experiment to verify the results.
1390 social ˈsō-shəl adjective relating to society or its organization; friendly companionship | Middle English, from Latin socialis, from socius companion | We enjoyed the lively atmosphere at the _____ gathering.
1391 sumo ˈsü-(ˌ)mō noun competitive wrestling from Japan forcing opponent out of circular ring | Japanese sumō | The _____ athlete demonstrated incredible strength and skill.
1392 static ˈsta-tik adjective not moving or not intended to be moved; fixed in place | New Latin staticus, from Greek statikos causing to stand | The car remained _____ as it sat in the driveway.
1393 infinite ˈin-fə-nət adjective having no limits or boundaries | Middle English infynyt, from Latin infīnītus | The possibilities for exploration in space seem _____.
1394 crater ˈkrā-tər noun a bowl-shaped depression formed by volcanic activity | borrowed from Latin crātēr, from Greek krātḗr mixing bowl | The volcano left a large _____ after its last eruption.
1395 guacamole ˌgwä-kə-ˈmō-lē noun a dip made from mashed avocados with lime juice and salt | Mexican Spanish, from Nahuatl āhuacamōlli | I always enjoy making fresh _____ for my tacos.
1396 jerky ˈjər-kē adjective dried meat that has been cut into strips | modification of Spanish | The _____ was packed with flavor and made a great snack.
1397 menu ˈmen-(ˌ)yü noun a list of food and drink items available at a restaurant | French, from menu small, detailed | The waiter handed me the _____ to review the specials.
1398 splash ˈspläsh verb to scatter or cause liquid to fly about | by alteration | The children loved to _____ in the puddles after the rain.
1399 dune ˈdün adjective a hill of sand formed by the wind | French, from Old French, from Middle Dutch | We climbed to the top of the ____ to see the view.
1400 dramatic drə-ˈma-tik adjective relating to the performance of plays or theater | see drama | The play featured a _____ twist that surprised the audience.
1401 exist ig-ˈzist verb to have actual being or reality | borrowed from Middle French & Latin existere | Some believe that spirits _____ in the afterlife.
1402 offer ˈȯ-fər verb to present something for acceptance or consideration | Middle English offren, from Latin offerre to present | The organization decided to _____ a donation to the local charity.
1403 prairie ˈprer-ē noun a large area of flat land covered mostly with grass | French, from Old French praierie, from Latin pratum meadow | The vast _____ was home to many species of wildlife.
1404 kiwi ˈkē-(ˌ)wē noun flightless bird native to New Zealand with long bill and brown feathers | Maori | The ____ is a unique bird that cannot fly.
1405 fuel ˈfyü-əl noun A substance that is burned to provide energy or heat | Middle English fewel, from Latin focus hearth | The factory required a large amount of _____ to keep the machines running.
1406 metal ˈme-təl noun solid material that is shiny, malleable, and good conductor | Middle English, from Latin metallum, from Greek metallon | The artist used a piece of _____ to create a stunning sculpture.
1407 harvest ˈhär-vəst verb to gather crops from the fields | Middle English | The farmers worked diligently to _____ the corn before the storm arrived.
1408 hustle ˈhə-səl verb to move or act with energy or speed | Dutch | He had to _____ quickly to catch the bus before it left.
1409 pretzel ˈpret-səl noun baked bread product twisted into a knot shape with coarse salt | German Brezel, from Latin brachiatus having branches like arms | I enjoy snacking on a warm _____ with a side of cheese.
1410 meteor ˈmē-tē-ər noun small body from outer space entering atmosphere as streak of light | From Greek 'meteōron', meaning 'thing in the air' | The bright _____ streaked across the night sky during the shower.
1411 restaurant ˈre-stə-ˌränt noun a place where meals are served to customers | borrowed from French, from restaurer to restore | We decided to celebrate our anniversary at a fancy _____ downtown.
1412 ranch ˈran(t)ch noun a large farm where livestock are raised | Mexican Spanish rancho small ranch, camp, hut | The _____ was filled with horses grazing in the open fields.
1413 photo ˈfō-tō noun an image produced by a camera | from Greek 'phōtōn', meaning 'light' | I captured a beautiful _____ of my family at the beach.
1414 pickle ˈpi-kəl noun a solution used for preserving food or for flavoring | Middle English pykyl, from Middle Dutch peeckel brine | The chef prepared a delicious _____ to accompany the main dish.
1415 instead in-ˈsted adverb As a substitute or alternative for something | from Old English 'insteadan', meaning 'in place of' | I chose to stay home and read a book _____ of going out.
1416 bacteria bak-ˈtir-ē-ə noun Microscopic, single-celled organisms | New Latin from Greek | Some types of _____ can be beneficial for the environment.
1417 crest ˈkrest adjective A showy tuft or process on the head of an animal, especially bird | Middle English creste, from Latin crista | The bird displayed a colorful _____ on its head.
1418 hangar ˈhaŋ-ər noun A structure for housing and maintaining aircraft | From French 'hangar', of uncertain origin | The aircraft was parked inside the _____ for maintenance.
1419 world ˈwərld noun planet on which humans and other living beings exist | Middle English from Old English | Traveling around the _____ can broaden your perspective.
1420 above ə-ˈbəv adverb in a higher position than something else; overhead | Middle English above, aboven, from Old English abufan | The clouds floated _____, casting shadows on the ground.
1421 token ˈtō-kən noun a piece of metal or plastic used instead of money | Middle English from Old English | I received a bus _____ as a gift for my birthday.
1422 guitar gə-ˈtär noun stringed musical instrument with long neck and flat body | French guitare, from Spanish guitarra, from Arabic qītār | He strummed his _____ gently, filling the room with music.
1423 report ri-ˈpȯrt noun a statement or account that conveys information or news | Middle English, from Latin reportare to bring back | The town was buzzing with a _____ about the upcoming festival.
1424 quick ˈkwik adjective characterized by speed or promptness | Middle English quik, from Old English cwic living | She made a _____ decision to leave early and avoid traffic.
1425 mart ˈmärt noun a market or place where goods are bought and sold | Middle English, from Middle Dutch marct, mart | The local farmers gathered at the community ____ to sell their produce.
1426 disaster di-ˈza-stər noun A sudden event that causes great damage or loss | from Middle French 'désastre', from Italian 'disastro' | The earthquake was a major ______ that affected thousands of lives.
1427 shampoo sham-ˈpü noun a liquid preparation used for washing hair | Hindi & Urdu cā̃po, imperative of cā̃pnā to press, massage | He used a special ______ to clean his hair thoroughly.
1428 grins ˈgrinz noun facial expression with upward corners of mouth indicating pleasure | Middle English | The child had big _____ when she saw the puppy.
1429 unique yu̇-ˈnēk adverb being the only one of its kind; unlike anything else | French, from Latin unicus, from unus one | Their _____ approach to the problem made them stand out.
1430 sedan sə-ˈdan noun A closed automobile designed to seat four or more people | from French 'sedan', from Italian 'sedano' to sit | We traveled in a comfortable _____ to the family reunion.
1431 perpetrator ˈpər-pə-ˌtrā-tər noun a person who commits an illegal act or crime | Late Latin, from Latin perpetratus + -or | The police are searching for the _______ of the recent robbery.
1432 malaria mə-ˈler-ē-ə noun disease caused by parasites transmitted by mosquito bites | Italian, from mala aria bad air | In some regions, _____ remains a serious health threat.
1433 cauterize ˈkȯ-tə-ˌrīz noun to burn or sear tissue to stop bleeding or prevent infection | see cautery | The doctor will _______ the wound to prevent infection.
1434 diluent ˈdil-yə-wənt noun an agent that dilutes or reduces concentration of a substance | Latin diluent-, diluens, present participle of diluere | The pharmacist recommended a suitable _______ for the medication.
1435 aspic ˈa-spik noun A savory jelly made from meat stock, often used to encase food | Middle French, alteration of aspe, from Latin aspis | The chef prepared a dish that included a layer of ____ for flavor.
1436 atrium ˈā-trē-əm adjective the central room of a Roman house | Latin | The family gathered in the spacious ______ for their reunion.
1437 duad ˈdü-əd noun a pair or union of two elements | irregular from Greek dyad-, dyas two | In our science project, we created a _____ to show relationship between variables.
1438 sural ˈsu̇r-əl noun of or relating to the calf of the leg | New Latin suralis, from Latin sura calf of the leg | The athlete suffered a _____ strain during the competition.
1439 geopolitics ˌjē-ō-ˈpä-lə-ˌtiks noun study of effects of geography on political relationships | see geo- | The professor discussed the _______ of trade routes on global politics.
1440 insula ˈin(t)s-(y)ə-lə noun lobe of brain located deep within cerebral hemisphere | from Latin 'insula' meaning 'island' | The researcher focused on functions of the _____ in brain activity.
1441 escolar ˌes-kə-ˈlär noun fish found in warm waters, known for elongated body and swimming | Spanish, literally, scholar, from Latin scholaris | The chef recommended the _____ for its unique taste.
1442 dowager ˈdau̇-i-jər noun A widow who holds property or a title derived from deceased husband | Middle French douagiere, from douage dower | The _______ managed the estate with great care after her husband's passing.
1443 debut ˈdā-ˌbyü noun A first public appearance or performance | from French 'début', meaning 'beginning' | The young actress made her _____ during the summer theater festival.
1444 dashiki də-ˈshē-kē noun loose-fitting pullover garment, often brightly colored, in West Africa | modification of Yoruba dàńṣíkí | He wore a colorful _____ to the cultural celebration.
1445 flambeau ˌfläm-ˈbō noun a torch made of wood or combustible material used for illumination | French, from Middle French, from flambe flame | The _____ illuminated the path for the night hikers.
1446 deathin ˈde-thin noun poisonous plant of carrot family, known for toxic properties | probably from death + in | The botanist discovered a rare _________ growing near the riverbank.
1447 lemniscus lem-ˈni-skəs adjective a ribbon-like band of nerve fibers in the brain | New Latin, from Latin, ribbon, from Greek lēmniskos | The doctor examined the _________ to assess the patient's neurological health.
1448 laudatory ˈlȯ-də-ˌtȯr-ē adjective expressing or conveying praise | from Latin 'laudatorius', meaning 'praising' | The critic wrote a _________ review of the new play.
1449 emissary ˈeməˌserē noun a person sent on a mission to represent others | Latin | The organization appointed an _____ to negotiate the peace treaty.
1450 elasticity ˌē-ˌlas-ˈti-sə-tē noun ability of a material to return to original shape after stretch | from Latin 'elasticus', from Greek 'elastikos' | The __________ of the material allows it to be stretched without breaking.
1451 banister ˈba-nə-stər noun vertical post supporting handrail along staircase | alteration of French from Italian | He polished the _____ before the guests arrived for dinner.
1452 farthing ˈfär-thiŋ noun former British monetary unit equal to one quarter of a penny | Middle English ferthing, from Old English fēorthung | She found a _____ on the ground while walking through the old market.
1453 schuss ˈshu̇s verb to ski down a slope at high speed in a straight line | German Schuss, literally, shot, from Old High German scuz | I decided to _____ down the slope to enjoy the thrill of skiing.
1454 rembrandt ˈrem-ˌbrant adjective Dutch painter known for Baroque art and portraiture | Named after 17th-century Dutch artist Rembrandt van Rijn | The students analyzed the techniques of _________ in art history class.
1455 carrickmacross ˌker-ik-mə-ˈkrȯs noun lace characterized by floral designs using needle technique | from Carrickmacross, Ireland, where it is made | The wedding dress featured exquisite ______________ lace along the hem.
1456 ferraiolone ˌfer-ə-ˈyō-lō-nē noun large full length cloak having large flat collar in Roman Catholic dress | Italian, augmentative of ferraiolo large mantle | The priest wore a _____ during the special ceremony.
1457 futon ˈfü-ˌtän noun padded mattress or bedding that can be used on floor or frame | Japanese | I spread out my _____ on the floor for a cozy movie night.
1458 bureau ˈbyu̇r-(ˌ)ō noun furniture with flat top and drawers used for writing or working | French, desk, cloth covering for desks | He wrote his novel at a small _________ in the corner of the room.
1459 aglet ˈa-glət noun small plastic or metal sheath at the end of a shoelace | Middle English | The _____ on my shoelace was shiny and decorative.
1460 thesmothete ˌthes-ˈmō-thēt noun a lawgiver or legislator, particularly in ancient Greece | Greek thesmothetēs, from thesmos law + thetēs one who sets | The ___________ introduced new laws to improve the city's infrastructure.
1461 sterling ˈstər-liŋ noun basic monetary unit of United Kingdom, equal to 100 pence | Middle English, silver penny, probably from Old English *steorling | The traveler exchanged his dollars for _________ at the bank.
1462 profit ˈprä-fət noun excess of returns over expenditure in a transaction | Middle English, from Anglo- French, from Latin profectus advance | The entrepreneur was thrilled to see a rise in _____ after launching product.
1463 vaporetto ˌvä-pə-ˈre-(ˌ)tō noun boat used for public transportation on canals of Venice | borrowed from Italian, diminutive of vapore "steamboat" | The tourists boarded the _________ to explore the beautiful canals of Venice.
1464 upbraid ˌəp-ˈbrād noun to criticize severely | Middle English upbreyden, from Old English ūpbregdan | The teacher did not hesitate to _________ the students for their lack of effort.
1465 gyro ˈjī-(ˌ)rō noun device that indicates direction relative to Earth's magnetic poles | Modern Greek gyros turn, from Greek | The pilot relied on the _________ to navigate through the stormy weather.
1466 acrid ˈa-krid adjective Having a strong, unpleasant taste or smell | from Latin 'acridus', meaning 'sharp' or 'bitter' | The smoke from the fire had an _________ odor that made everyone cough.
1467 inveterate in-ˈve-t(ə-)rət adverb having long-established habit unlikely to change | Middle English, from Latin inveteratus, from inveterare to age | He was an _________ gambler, always placing bets on every game.
1468 hyperbole hī-ˈpər-bə-(ˌ)lē noun exaggerated statement not meant to be taken literally | Latin from Greek | Her use of _____ in the speech made the story more engaging.
1469 univocal yü-ˈni-və-kəl adverb having one meaning only | Late Latin univocus, from Latin uni- + voc-, vox voice | The instructions provided a _________ explanation of how to assemble furniture.
1470 biopsy ˈbī-ˌäp-sē noun removal and examination of tissue for diagnostic purposes | International Scientific Vocabulary bi- + -opsy | The doctor performed a _____ to check for any signs of disease.
1471 periscii ˈper-ə-ˌskī noun people living in polar regions experiencing continuous daylight in summer | New Latin, from Greek periskioi, from peri- + skia shadow | The ________ experience extreme variations in daylight throughout the year.
1472 linstock ˈlin-ˌstäk noun staff with pointed end used to hold lighted match for cannon | Dutch lontstok, from lont match + stok stick | The crew used a ________ to ignite the cannon during the reenactment.
1473 frijoles frij-ˈō-lās noun beans of the genus Phaseolus used in Latin American cuisine | Spanish, from Latin 'frugales' meaning 'frugal' | The chef prepared a traditional dish using ________ and spices.
1474 defiance də̇ˈfīən(t)s noun a refusal to obey authority or accept control | Middle English from Old French | Her act of _____ was evident when she stood up against the unfair rules.
1475 resolution ˌrez-ə-ˈlü-shən noun a firm decision to do or not do something | Middle English from Latin | He made a firm _____ to improve his grades this semester.
1476 semolina ˌse-mə-ˈlē-nə noun coarse flour made from durum wheat, used in pasta | Italian semolino, diminutive of semola bran | The recipe called for _________ to create the perfect pasta.
1477 augury ˈȯ-gyə-rē noun practice of interpreting omens to predict future events | Middle English augurie, from Latin augurium divination | The ancient practice of ______ was used to predict future events.
1478 palatial pə-ˈlā-shəl adjective Relating to or resembling a palace; luxurious and grand | from Latin 'palatialis', from 'palatium' palace | The ________ estate was filled with luxurious furnishings and grand architecture.
1479 macular ˈma-kyə-lə adjective relating to or affecting the macula of the eye | Middle English, borrowed from Latin, "stain, spot" | The doctor examined the patient's ________ condition during the check-up.
1480 apprehensive ˌap-rə-ˈhen-siv adjective anxious or fearful about what may happen | Middle English from Latin | He felt _______ about the upcoming exam, fearing he might not pass.
1481 bratwurst ˈbrät-(ˌ)wərst noun German sausage made from finely minced pork | German, from Old High German brātwurst, from brāt meat + wurst | We enjoyed grilling some tasty _____ at the summer barbecue.
1482 atlas ˈat-ləs noun a bound collection of maps or charts | Latin Atlant-, Atlas, from Greek | The student referred to an _________ to find the best route for the road trip.
1483 javelin ˈjav(ə)lə̇n noun light spear designed to be thrown for distance in athletic events | Middle French | The athlete threw the _____ with great precision during the competition.
1484 avatar ˈa-və-ˌtär noun a digital representation of a user in a virtual environment | Sanskrit | She customized her _____ to reflect her personality in the online game.
1485 cadge ˈkaj noun obtaining something for free by persuading others | back-formation from Scots cadger carrier | He tried to _____ a free meal from his friends at the restaurant.
1486 brochette brō-ˈshet noun small skewer used for holding pieces of food when grilling | French, from Old French brochete, from broche pointed tool | The chef prepared delicious _________ of grilled vegetables for the guests.
1487 olio ˈō-lē-ˌō noun a mixture of heterogeneous elements; a medley | modification of Spanish olla | The artist created an impressive _____ of colors and textures in her painting.
1488 haphazard ˌhap-ˈhaz-ərd adjective characterized by a lack of order or planning; random | Middle English plus Middle English | The project was a _____ attempt to solve the complex problem.
1489 croon ˈkrün noun a soft, low sound made by singing or humming | Middle English croynen, from Middle Dutch cronen | The singer's soft _____ filled the room with a soothing melody.
1490 inclusion in-ˈklü-zhən noun The act of including or the state of being included | from Latin 'inclusio', meaning 'a closing in' | The committee voted for the _________ of new members to the organization.
1491 entrails ˈen-ˌtrālz noun internal organs of an animal, especially in abdominal cavity | Middle English entrailles, from Medieval Latin intralia | The scientist examined the _________ of the animal to understand its biology.
1492 riddance ˈri-dən(t)s noun The state of being free from something unwanted | from the phrase 'rid of' | The team celebrated their ________ after completing the challenging project.
1493 hatchet ˈha-chət noun A small ax with short handle, used for chopping | Middle English hachet, diminutive of hache battle-ax | He used a _____ to carve the wood into a beautiful sculpture.
1494 alienate ˈā-lē-ə-ˌnāt verb to cause someone to feel isolated or estranged | Middle English from Latin | The new policy could _____ loyal customers if not handled carefully.
1495 grimace ˈgrim-əs noun a facial expression that shows disapproval, disgust, or pain | French | She made a _____ when she tasted the sour lemon.
1496 yogism ˈyōˌgizəm noun system of physical and mental exercises for control and well-being | Sanskrit | He practiced _____ every morning to improve his flexibility.
1497 wanton ˈwȯn-tᵊn adjective lacking restraint or control; reckless or malicious | Middle English, from wan- deficient + towen trained | The _____ actions of the group shocked the community.
1498 nougat ˈnü-gət noun a sweet made from sugar or honey, nuts, and fruit | French, from Old Occitan nogat, from noga nut | The chocolate bar was filled with rich _____ that melted in my mouth.
1499 ablaut ˈä-ˌblau̇t noun systematic variation of vowels in related words in Indo-European | borrowed from German Ablaut, from ab down + Laut sound | The professor explained the concept of _____ during the linguistics class.
1500 limacon ˌlē-mə-ˈsōⁿ noun plane curve resembling a snail shell, defined by polar equations | French, literally, snail, from Latin limax | The graph displayed a beautiful _______ that intrigued the students.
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
            'pdf': 3
        })
    print(f"Parsed PDF 3: {len(items)} items. Range: {items[0]['num']} to {items[-1]['num']}")
    with open('scripts/data/part3.json', 'w') as f:
        json.dump(items, f, indent=2)

if __name__ == '__main__':
    parse()

# Test parsing page 1
import re

page1_raw = """
1 bridge ˈbrij noun a structure carrying a pathway or roadway over a depression or obstacle (such as a river) Middle English brigge, from Old English brycg; akin to Old High German brucka bridge, Old Church Slavonic brŭvŭno beam They walked hand in hand across the old wooden _____ that stretched over the river.
2 softly ˈsȯf(t)-lē adverb in a manner that is pleasing or agreeable to the senses : bringing ease, comfort, or quiet Middle English plus an English combining form The young girl pet the dog _____.
3 mayhem ˈmā-ˌhem noun A state or situation of great confusion, disorder, trouble or destruction; chaos. from Middle English, from Old French 'mahaigne' meaning 'injury' There was complete ________ after the explosion
4 index ˈin-ˌdeks noun a list (as of bibliographical information or citations to a body of literature) arranged usually in alphabetical order of some specified datum (such as author, subject, or keyword): such as Latin indic-, index, from indicare to indicate The _____ at the back of the book makes it easy to quickly find information on different topics.
5 dogleg ˈdȯg-ˌleg noun a sharp bend or turn in a road, path, or course from the combination of 'dog' and 'leg', referring to the shape The driver lost control as he tried to negotiate a sharp ______ on the steep mountain road.
6 needle ˈnē-dəl noun a small slender usually steel instrument that has an eye for thread or surgical sutures at one end and that is used for sewing Middle English nedle, from Old English nǣdl; akin to Old High German nādala needle, nājan to sew, Latin nēre to spin, Greek nēn The tailor carefully threaded the _____ to start sewing the buttons back on the coat.
7 miso ˈmē-(ˌ)sō noun a fermented paste that is used especially in Japanese cuisine, that consists chiefly of soybeans, salt, and usually grain (such as barley or rice), and that has a savory taste ranging from very salty to somewhat sweet Japanese I added a spoonful of _____ paste to my soup for extra flavor.
8 slant ˈslant noun a slope, tilt, or diagonal direction Middle English slenten to fall obliquely, of Scandinavian origin; akin to Norwegian dialect slenta to slope, Old Norse sletta to throw carelessly She noticed the _____ of the sun's rays as it set against the horizon.
9 tuba ˈtü-bə noun a large low-pitched brass instrument usually oval in shape and having a conical tube, a cup- shaped mouthpiece, and a usual range an octave lower than that of the euphonium Italian, from Latin, trumpet The musician played a beautiful melody on the _____ during the concert.
# puma ˈpü-mə noun cougar; also : the fur or pelt of a cougar Spanish, from Quechua The stealthy _____ silently stalked its prey through the dense forest.
# feature ˈfē-chər noun a marked element of something : something that is especially prominent : peculiarity, characteristic Middle English from Latin A unique ______ of the computer was that it could use your fingerprint to sign in.
# defend di-ˈfend verb to drive danger or attack away from : secure against attack : maintain against force : protect, guard Middle English from Latin I tried to _____ the cookie jar from the cookie monster, but he ultimately won, leaving me with no cookies.
# fable ˈfā-bəl noun a fictitious narrative or statement Middle English, borrowed from Anglo-French, going back to Latin fābula "talk, gossip, account, tale, legend," from fā-, stem of for, fārī "to speak, say" + -bula, feminine derivative of - bulum, instrumental suffix (going back to Indo- European *- d{sup}h{/sup}lom) {ma}{mat|ban:1|}{/ma} The moral of the _____ about the tortoise and the hare is to never underestimate your competition.
# tofu ˈtō-(ˌ)fü noun a soft food product prepared by treating soybean milk with coagulants (such as magnesium chloride or diluted acids) : bean curd Japanese tōfu I decided to add _____ instead of chicken to my stir-fry for a healthier vegetarian option.
# mess ˈmes noun a disordered, untidy, offensive, or unpleasant state or condition Middle English mes , from Anglo-French, from Late Latin missus course at a meal, from missus , past participle of mittere to put, from Latin, to send — more at smite Your room is in a _____.
"""

lines = [l.strip() for l in page1_raw.strip().split('\n') if l.strip()]
print("Count of test lines:", len(lines))
for l in lines:
    m = re.match(r'^(?:#|\d+)\s+([a-zA-Z\s\(\)\-\'\.\/]+?)\s+([ˈˌ][^\s]+|#REF!)\s+(noun|adverb|verb|adjective)\s+(.*)$', l)
    if m:
        print(f"Word: '{m.group(1)}', Pron: '{m.group(2)}', POS: '{m.group(3)}'")
    else:
        print("FAILED TO MATCH:", l[:50])

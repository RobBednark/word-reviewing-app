// Preset lists, one "word | meaning" per line. To add a list, add an entry with
// a new id. Keep existing ids, since saved progress and history refer to them.
import { parseList } from './core.js';

const preset = (id, name, about, text) => ({ id, name, about, words: parseList(text) });

export const PRESETS = [
  preset('advanced-english', 'Advanced English', 'Words that turn up on the GRE and in good essays', `
aberrant | departing from what is normal or expected
abscond | to leave secretly, especially to avoid arrest
alacrity | cheerful eagerness or readiness
ameliorate | to make something bad better
anomalous | not fitting the usual pattern
antipathy | a deep feeling of dislike
approbation | approval or praise
arduous | demanding great effort
assuage | to make an unpleasant feeling less intense
audacious | willing to take bold risks
austere | severe or plain, without comfort or decoration
bolster | to support or strengthen
bombastic | sounding important but having little meaning
burgeon | to grow or develop quickly
cacophony | a harsh mixture of sounds
capricious | changing mood or behavior suddenly and without reason
castigate | to criticize or punish severely
caustic | bitterly sarcastic; able to burn by chemical action
circumspect | careful to consider the risks before acting
cogent | clear, logical and convincing
conundrum | a confusing and difficult problem
corroborate | to confirm with further evidence
credulous | too ready to believe things
decorum | polite and proper behavior
deference | respectful yielding to another's judgment
deleterious | causing harm or damage
desultory | lacking a plan or purpose
diatribe | a bitter spoken or written attack
didactic | intended to teach, often in a preachy way
dilatory | slow to act; causing delay
ebullient | cheerful and full of energy
enervate | to drain of energy
ephemeral | lasting a very short time
equivocate | to use vague language to avoid committing oneself
erudite | having or showing great learning
esoteric | understood by only a small group
exacerbate | to make a bad situation worse
exculpate | to clear of blame
fastidious | very attentive to accuracy, detail or cleanliness
garrulous | excessively talkative
gregarious | fond of company; sociable
iconoclast | a person who attacks cherished beliefs
imperturbable | unable to be upset or excited; calm
impetuous | acting quickly without thought or care
inchoate | just begun and not fully formed
intransigent | refusing to change one's views or agree
laconic | using very few words
lucid | expressed clearly; easy to understand
magnanimous | generous or forgiving, especially toward a rival
mitigate | to make less severe
obdurate | stubbornly refusing to change
obsequious | too eager to please or obey
paucity | the presence of something in too small an amount
pedantic | overly concerned with minor details or rules
perfidious | deceitful and untrustworthy
pragmatic | dealing with things practically rather than by theory
prodigal | wastefully extravagant
quiescent | in a state of inactivity
recalcitrant | stubbornly uncooperative
taciturn | saying little; reserved
ubiquitous | seeming to be everywhere
venerate | to regard with great respect
vociferous | expressing opinions loudly and forcefully
zealous | having great energy for a cause`),

  preset('confused-words', 'Commonly confused words', 'Affect or effect, and other pairs people mix up', `
accept | to receive or agree to
except | not including
adverse | harmful or unfavorable
averse | strongly disliking or opposed to
affect | (usually a verb) to influence
effect | (usually a noun) a result
allude | to refer to indirectly
elude | to escape from
allusion | an indirect reference
illusion | a false appearance or belief
altogether | completely
all together | everyone or everything in one place
complement | something that completes or goes well with another
compliment | an expression of praise
council | a group that meets to advise or govern
counsel | advice; to give advice
discreet | careful not to attract attention
discrete | separate and distinct
disinterested | impartial, with no stake in the outcome
uninterested | not interested
elicit | to draw out a response
illicit | forbidden by law or custom
eminent | famous and respected
imminent | about to happen
ensure | to make certain
insure | to protect with an insurance policy
farther | at a greater physical distance
further | to a greater degree; additional
flaunt | to show off
flout | to openly disregard a rule
imply | to suggest without saying directly
infer | to conclude from evidence
lay | to put something down (it needs an object)
lie | to recline (it takes no object)
loose | not tight
lose | to misplace, or fail to win
principal | main; the head of a school
principle | a basic truth or moral rule
stationary | not moving
stationery | writing paper and envelopes`),

  preset('roots', 'Greek and Latin roots', 'Word parts that help you work out unfamiliar words', `
anthrop | human (anthropology, misanthrope)
aqu | water (aquarium, aqueduct)
aud | hear (audience, audible)
bene | good, well (benefit, benevolent)
bio | life (biology, biography)
chron | time (chronicle, synchronize)
cred | believe (credible, credulous)
demo | people (democracy, demographic)
dict | say (dictate, contradict)
duc | lead (conduct, induce)
fac | make, do (factory, manufacture)
fract | break (fracture, fraction)
geo | earth (geography, geology)
graph | write (autograph, paragraph)
hydr | water (hydrate, hydrant)
ject | throw (reject, project)
logy | study of (biology, psychology)
loqu | speak (eloquent, loquacious)
luc | light (lucid, translucent)
mal | bad (malice, malfunction)
micro | small (microscope, microbe)
mis | send (mission, dismiss)
morph | shape, form (morphology, metamorphosis)
mort | death (mortal, mortuary)
omni | all (omnivore, omnipotent)
path | feeling, suffering (empathy, sympathy)
ped | foot (pedal, pedestrian)
phil | love (philosophy, bibliophile)
phon | sound (telephone, symphony)
port | carry (transport, portable)
rupt | break (interrupt, erupt)
scrib | write (describe, inscribe)
spec | look (inspect, spectator)
tele | far (telescope, television)
terr | land, earth (territory, terrain)
therm | heat (thermometer, thermal)
tract | pull, drag (tractor, attract)
vac | empty (vacant, evacuate)
ver | truth (verify, verdict)
voc | voice, call (vocal, advocate)`),

  preset('spanish-basics', 'Spanish basics', 'Everyday nouns, verbs and phrases', `
hola | hello
adiós | goodbye
por favor | please
gracias | thank you
de nada | you're welcome
lo siento | I'm sorry
sí | yes
hoy | today
mañana | tomorrow; morning
ayer | yesterday
ahora | now
siempre | always
nunca | never
aquí | here
la casa | the house
la puerta | the door
la mesa | the table
la silla | the chair
la cocina | the kitchen
el agua | the water
el pan | the bread
la leche | the milk
el queso | the cheese
la manzana | the apple
el desayuno | breakfast
la cena | dinner
el perro | the dog
el gato | the cat
el pájaro | the bird
el libro | the book
la escuela | the school
la calle | the street
la ciudad | the city
el coche | the car
el tiempo | the time; the weather
el día | the day
la noche | the night
la semana | the week
el año | the year
el amigo | the friend
la familia | the family
el hermano | the brother
la hija | the daughter
el trabajo | work; the job
el dinero | the money
grande | big
pequeño | small
bueno | good
malo | bad
nuevo | new
viejo | old
feliz | happy
cansado | tired
ser | to be (identity, lasting traits)
estar | to be (location, current state)
tener | to have
hacer | to do; to make
ir | to go
querer | to want; to love
poder | to be able to
comer | to eat
beber | to drink
hablar | to speak
escribir | to write
dormir | to sleep`),
];

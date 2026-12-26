import fs from "node:fs";
import path from "node:path";

const file = path.join(process.cwd(), "data", "practice.json");
const existing = JSON.parse(fs.readFileSync(file, "utf8"));

const templates = [
  ["Unit 1", "The old castle's stone walls remained _____ despite centuries of harsh weather.", ["intact", "impractical", "overpriced", "spacious"], 0, "'Intact' means whole and undamaged."],
  ["Unit 1", "They live on the _____ of Cairo, far from the noisy city centre.", ["outskirts", "luxuries", "staircases", "sockets"], 0, "'Outskirts' refers to the outer edge of a town or city."],
  ["Unit 1", "Protecting our cultural _____ connects the past with future generations.", ["heritage", "depletion", "power cut", "glazing"], 0, "'Heritage' means traditions, monuments, and values passed down."],
  ["Unit 1", "The museum usually _____ at 9:00 a.m. every day.", ["opens", "is opening", "has opened", "was opening"], 0, "Use Present Simple for fixed timetables and schedules."],
  ["Unit 1", "Look! The workers _____ the main arch right now.", ["are repairing", "repair", "repaired", "have repaired"], 0, "Use Present Continuous for actions happening at the moment of speaking."],
  ["Unit 2", "The old transmitter can _____ a signal across the entire valley.", ["transmit", "evict", "resume", "shrink"], 0, "'Transmit' means to send out a signal or message."],
  ["Unit 2", "We may _____ batteries before the science experiment ends.", ["run out of", "come up with", "clear the air", "take for granted"], 0, "'Run out of' means to use up all of a supply."],
  ["Unit 2", "While I _____ notes, the fire alarm suddenly rang.", ["was taking", "took", "had taken", "take"], 0, "Use Past Continuous for a longer background action interrupted by Past Simple."],
  ["Unit 2", "No sooner _____ he finished his slide than the hall went dark.", ["had", "did", "was", "has"], 0, "'No sooner' is inverted with 'had' + subject + past participle."],
  ["Unit 2", "I am used to _____ late before major exams.", ["studying", "study", "studied", "to study"], 0, "'Be used to' is followed by a noun or -ing verb."],
  ["Unit 3", "Before reposting any claim online, _____ it with a reliable source.", ["verify", "exploit", "betray", "trick"], 0, "'Verify' means to check or prove that something is true."],
  ["Unit 3", "A sudden demand for your password is a major _____.", ["red flag", "role model", "crossroads", "legacy"], 0, "'Red flag' is an idiom for a warning sign of danger or dishonesty."],
  ["Unit 3", "If I _____ you, I would pause before replying to that message.", ["were", "am", "will be", "had been"], 0, "Second conditional uses 'If + past simple (were)' for advice."],
  ["Unit 3", "Had she checked the link first, she _____ her password.", ["would not have sent", "will not send", "did not send", "would not send"], 0, "Third conditional inversion uses 'Had + subject + V3, would have + V3'."],
  ["Unit 3", "Look at those dark clouds! It _____ pour soon.", ["is going to", "will", "shall", "would"], 0, "Use 'be going to' for predictions based on present evidence."],
  ["Unit 4", "Green manufacturing helps _____ waste and conserve water.", ["cut down on", "run out of", "go back on", "put up with"], 0, "'Cut down on' means to reduce the amount of something."],
  ["Unit 4", "_____ production protects natural resources for future generations.", ["Sustainable", "Suspicious", "Stubborn", "Accident-prone"], 0, "'Sustainable' means able to continue without exhausting resources."],
  ["Unit 4", "I still remember _____ her at last year's science fair.", ["meeting", "to meet", "met", "meet"], 0, "'Remember + -ing' refers to recalling a past memory."],
  ["Unit 4", "Don't forget _____ the organiser tonight before the deadline.", ["to email", "emailing", "emailed", "email"], 0, "'Forget + to-infinitive' refers to a future task or duty."],
  ["Unit 4", "The instructions were _____ complicated for me to follow.", ["too", "enough", "such", "so"], 0, "'Too + adjective + to-infinitive' expresses an excessive degree."],
  ["Unit 5", "Travelling across time zones can disturb your _____.", ["biological clock", "digital footprint", "national identity", "power cut"], 0, "'Biological clock' is the body's natural timing system."],
  ["Unit 5", "Good sleep and nutrition support your _____.", ["immune system", "double glazing", "red flag", "crossroads"], 0, "'Immune system' protects the body against disease."],
  ["Unit 5", "You _____ have bought extra tickets; entry was free, though you did.", ["needn't", "mustn't", "didn't need to", "can't"], 0, "'Needn't have + V3' means an action was done unnecessarily."],
  ["Unit 5", "You _____ share your password with anyone; it is strictly forbidden.", ["mustn't", "don't have to", "needn't", "didn't need to"], 0, "'Mustn't' expresses prohibition."],
  ["Unit 6", "_____ can reveal job opportunities that are never advertised.", ["Networking", "Depletion", "Misinformation", "Empathy"], 0, "'Networking' means building professional relationships."],
  ["Unit 6", "Employers often check a candidate's _____ before an interview.", ["digital footprint", "biological clock", "tree surgeon", "power cut"], 0, "'Digital footprint' is the data and impression a person leaves online."],
  ["Unit 6", "Could you tell me where the original photograph _____?", ["is", "is it", "was it", "are"], 0, "Indirect questions keep normal statement word order (subject + verb)."],
  ["Unit 6", "Let's check the shared archive, _____?", ["shall we", "will you", "aren't we", "don't we"], 0, "'Let's ...' takes the question tag 'shall we?'."],
  ["Unit 6", "I'm next on the interview list, _____?", ["aren't I", "am not I", "isn't it", "don't I"], 0, "'I am ...' takes the standard tag 'aren't I?'."],
  ["Unit 6", "Nobody sent the updated CV, _____?", ["did they", "didn't they", "did he", "didn't he"], 0, "'Nobody' is negative in meaning and takes a positive plural tag 'did they?'."],
];

const out = [...existing];
let i = 0;
while (out.length < 100) {
  const [unit, question, options, answer, explanation] = templates[i % templates.length];
  out.push({
    id: `p-${out.length + 1}`,
    unit,
    question,
    options,
    answer,
    explanation,
  });
  i++;
}

fs.writeFileSync(file, JSON.stringify(out, null, 2));
console.log(`practice.json now has ${out.length} questions.`);

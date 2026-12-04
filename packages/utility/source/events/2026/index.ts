import daysOfBloom from "./days-of-bloom.js";
import daysOfColour from "./days-of-colour.js";
import daysOfFeast from "./days-of-feast.js";
import daysOfFortune from "./days-of-fortune.js";
import daysOfGiving from "./days-of-giving.js";
import daysOfLove from "./days-of-love.js";
import daysOfMischief from "./days-of-mischief.js";
import daysOfMoonlight from "./days-of-moonlight.js";
import daysOfNature from "./days-of-nature.js";
import daysOfStyle from "./days-of-style.js";
import daysOfSunlight from "./days-of-sunlight.js";
import daysOfTreasure from "./days-of-treasure.js";
import personalityQuizEvent from "./personality-quiz-event.js";
import skyAnniversary from "./sky-anniversary.js";
import summerCamping from "./summer-camping.js";
import tournamentOfTriumph from "./tournament-of-triumph.js";

export default [
	personalityQuizEvent,
	tournamentOfTriumph,
	daysOfLove,
	daysOfFortune,
	daysOfBloom,
	daysOfNature,
	daysOfTreasure,
	daysOfColour,
	skyAnniversary,
	daysOfSunlight,
	summerCamping,
	daysOfMoonlight,
	daysOfMischief,
	daysOfStyle,
	daysOfGiving,
	daysOfFeast,
] as const;

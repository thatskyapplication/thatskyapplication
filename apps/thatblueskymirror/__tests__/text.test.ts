import { deepEqual, equal, ok, throws } from "node:assert/strict";
import { test } from "node:test";
import { AppBskyFeedPost, AppBskyRichtextFacet, RichText } from "@atproto/api";
import { splitText } from "../source/split.js";
import { formatText } from "../source/text.js";

const formatted = (content: string) => formatText({ content, mentions: [] }, "123");
const split = (content: string) => splitText(formatted(content)).map(({ text }) => text);
const line = (length: number, letter = "a") => `${letter.repeat(length - 1)}.`;
const links = (content: string) =>
	formatted(content).facets.flatMap(({ features }) =>
		features.filter((feature) => AppBskyRichtextFacet.isLink(feature)).map(({ uri }) => uri),
	);

test("Removes custom and animated emoji without swallowing nearby words.", () => {
	equal(formatted("<:wave:123> Hello<a:flip:24>Sky <:tada:34>! ✨").text, "Hello Sky! ✨");
	equal(formatted("🌟 <:abc_123:987> 🏔️").text, "🌟 🏔️");
	equal(formatted("  <:blank:2>\n👩🏽‍🚀  <:blank:3> \n\n\n   End.   ").text, "👩🏽‍🚀\n\nEnd.");
	equal(formatted("Late (sorry <:sad:12> <:sad:12>)!").text, "Late (sorry)!");
	equal(formatted("Keep :wave: and <not:an:emoji>.").text, "Keep :wave: and <not:an:emoji>.");
});
test("Removes invisible spacers and the blank lines they hold open.", () => {
	equal(formatted("One\n\u2063\n\u2800\nTwo\u2060\u00A0 three").text, "One\n\nTwo three");
});
test("Turns Discord formatting into readable text, retaining paragraphs and hashtags.", () => {
	equal(
		formatted("### **Announcement**\r\n\r\n> *Today* _here_ __now__ ~~old~~ `text`\n-# #Sky").text,
		"Announcement\n\nToday here now ~~old~~ text\n#Sky",
	);
	equal(
		formatted("The **new** update is **out**! 2 * 3 = 6.").text,
		"The new update is out! 2 * 3 = 6.",
	);
	equal(formatted("Open my_own_file.").text, "Open my_own_file.");
	equal(
		formatted("~~**Do not update.**~~\n\nUpdate now.").text,
		"~~Do not update.~~\n\nUpdate now.",
	);
	equal(formatted("2 * 3 * 4").text, "2 * 3 * 4");
});
test("Names every channel that is missing from the list.", () => {
	throws(() => formatted("See <#42>, <#633413765278203944> and <#43>, or <#42> again."), {
		message: "Unknown channels: <#42> (42), <#43> (43). Add them to channels.ts.",
	});
});
test("Removes pings, links channels without making them hashtags, and never mentions anyone on Bluesky.", () => {
	const result = formatText(
		{
			content: "@everyone <@&33> <@!1> see <#633413765278203944>. @here",
			mentions: [{ id: "1", username: "someone.test" }],
		},
		"987",
	);
	equal(result.text, "@someone.test see #polls.");
	deepEqual(
		result.facets.map((f) => f.features),
		[
			[
				{
					$type: "app.bsky.richtext.facet#link",
					uri: "https://discord.com/channels/987/633413765278203944",
				},
			],
		],
	);
	equal(formatted("@someone.bsky.social").facets.length, 0);
});
test("Names channels and the server's navigation.", () => {
	const result = formatted("Visit <id:guide> or the <#633413765278203944> channel.");
	equal(result.text, "Visit Server Guide or the #polls channel.");
	equal(result.facets.length, 1);
});
test("Removes nested and multiline formatting, code fences and escapes.", () => {
	equal(formatted("**Read *this* now**").text, "Read this now");
	equal(formatted("**line one\nline two**").text, "line one\nline two");
	equal(formatted("**one\n\ntwo**").text, "**one\n\ntwo**");
	equal(formatted("*All **servers** will\nbe offline.*").text, "All servers will\nbe offline.");

	for (const text of ["___", "Name: ______ Age: ____", "*One entry each.\n*Ends soon."]) {
		equal(formatted(text).text, text);
	}

	equal(formatted("```yaml\nhello\n```").text, "hello");
	equal(formatted(String.raw`¯\_(ツ)_/¯ \*kept\*`).text, "¯_(ツ)_/¯ *kept*");
});
test("Leaves closing marks and emoji outside a link's address.", () => {
	deepEqual(links("🎉https://example.org/a🎉"), ["https://example.org/a"]);
	deepEqual(links('"https://example.org/b"'), ["https://example.org/b"]);
	deepEqual(links("“https://example.org/c”"), ["https://example.org/c"]);
	deepEqual(links("~~https://example.org/d~~"), ["https://example.org/d"]);
	deepEqual(links("[https://example.org/e]"), ["https://example.org/e"]);
	deepEqual(links("||https://example.org/f||"), ["https://example.org/f"]);
});
test("Renders dates in Pacific time, like Sky's own, independent of the host timezone.", () => {
	equal(formatted("<t:0:T> <t:0:D> <t:0:t>").text, "16:00:00 PT 31 December 1969 16:00 PT");
	equal(formatted("<t:1677484799:D>").text, "26 February 2023");
	equal(formatted("<t:0:F>").text, "Wednesday, 31 December 1969 at 16:00 PT");

	for (const style of ["", ":f", ":s", ":R"]) {
		equal(formatted(`<t:0${style}>`).text, "31 December 1969 at 16:00 PT");
	}
});
test("Renders a moment once when its relative time follows.", () => {
	for (const relative of [" (<t:0:R>)", " // <t:0:R>", " | <t:0:R>"]) {
		equal(formatted(`Live <t:0:f>${relative}!`).text, "Live 31 December 1969 at 16:00 PT!");
	}

	equal(
		formatted("<t:0:f> | <t:60:R>").text,
		"31 December 1969 at 16:00 PT | 31 December 1969 at 16:01 PT",
	);
	equal(formatted("<t:0:t> (<t:0:R>)").text, "16:00 PT (31 December 1969 at 16:00 PT)");
});
test("Preserves Markdown labels and Unicode link offsets, including nested parentheses.", () => {
	const part = formatted(
		"🕯️ [**Update 36.0**](https://example.org/x_(v)) and [🌻](<https://example.org/1>).",
	);
	equal(part.text, "🕯️ Update 36.0 and 🌻.");
	deepEqual(
		part.facets.map((f) =>
			Buffer.from(part.text).subarray(f.index.byteStart, f.index.byteEnd).toString(),
		),
		["Update 36.0", "🌻"],
	);
	deepEqual(part.facets[0]?.features, [
		{ $type: "app.bsky.richtext.facet#link", uri: "https://example.org/x_(v)" },
	]);
});
test("Keeps brackets around and inside a link's label, and replaces an empty label.", () => {
	const channel = formatted("[See <#628684058414678026>] here");
	equal(channel.text, "[See #known-issues] here");
	deepEqual(channel.facets[0]?.index, { byteStart: 5, byteEnd: 18 });
	equal(formatted("[[NEW] Update](https://example.org/a)").text, "[NEW] Update");
	equal(formatted("[<:youtube:1>](https://example.org/b)").text, "https://example.org/b");
});
test("Leaves an invalid link as text.", () => {
	for (const content of [
		'Official links always start with "https://".',
		"See httpstat.us for details.",
		"[Patch notes](https:///example.org/a)",
	]) {
		deepEqual(formatted(content).facets, []);
	}
});
test("Links bare and angle-bracket URLs and hashtags but leaves trailing punctuation outside.", () => {
	const part = formatted(
		"See <https://example.org/store_one_two> and https://example.org/path. #Sky!",
	);
	deepEqual(
		[...new RichText(part).segments()].filter((s) => s.facet).map((s) => s.text),
		["https://example.org/store_one_two", "https://example.org/path", "#Sky"],
	);
});
test("The Markdown link takes priority when its label itself looks like a link.", () => {
	const part = formatted("[example.org](https://example.org/long?x=1)");
	equal(part.facets.length, 1);
	deepEqual(part.facets[0]?.features, [
		{ $type: "app.bsky.richtext.facet#link", uri: "https://example.org/long?x=1" },
	]);
});
test("Links glued to punctuation and emoji stay clickable without altering the text.", () => {
	const text = "Details:https://example.org/a. 🕯️➡️https://example.org/b";
	const part = formatted(text);
	equal(part.text, text);
	deepEqual(
		[...new RichText(part).segments()].filter((s) => s.facet).map((s) => s.text),
		["https://example.org/a", "https://example.org/b"],
	);
});
test("Keeps markup inside link destinations and cleans invisible URL delimiters.", () => {
	const uri = "https://example.org/@here/a*b*c?key=_ok_";
	const part = formatted(`[Link](${uri}) <https://example.org/path\uFEFF>`);
	equal(part.text, "Link https://example.org/path");
	deepEqual(part.facets[0]?.features, [{ $type: "app.bsky.richtext.facet#link", uri }]);
});
test("A 300-grapheme post stays whole even with astral characters.", () => {
	const full = "🕯️".repeat(300);
	deepEqual(split(full), [full]);
	deepEqual(split(""), []);
});
test("Keeps a whole sentence for the next post instead of filling the first to the limit.", () => {
	const first = line(198);
	const second = "This is a whole sentence about " + line(100);
	deepEqual(split(first + " " + second), [first, second]);
});
test("Uses the last complete sentence, respecting decimals and quotes.", () => {
	const first = line(150) + " Update 36.0 is “ready.”";
	const second = "Check out " + line(141);
	deepEqual(split(first + " " + second), [first, second]);
});
test("Adds a post rather than cutting a sentence.", () => {
	const paragraphs = Array.from({ length: 4 }, () => `This is ${"one ".repeat(40)}sentence.`);
	deepEqual(split(paragraphs.join("\n\n")), paragraphs);
	deepEqual(split(paragraphs.join(" ")), paragraphs);
});
test("An abbreviated month is not a sentence ending.", () => {
	const first = line(150);
	const second = `The event ends on ${"the ".repeat(25)}day (Aug. 18) PT, so bring your friends and join us there.`;
	deepEqual(split(`${first} ${second}`), [first, second]);
});
test("Keeps line and paragraph boundaries without adding numbering or ellipses.", () => {
	const first = "Title\n\n" + line(170);
	const next = "Second line\n" + "z".repeat(120);
	deepEqual(split(first + "\n\n" + next), [first, next]);
});
test("Keeps trailing emoji with the preceding sentence.", () => {
	const first = line(139);
	const next = "Here " + "we ".repeat(50) + "go! 🎉💙";
	deepEqual(split(first + " " + next), [first, next]);
});
test("Keeps a heading, an introduction and a list number with what follows.", () => {
	for (const lead of ["What's Changed?", "This week's winners:"]) {
		const intro = `${line(100)}\n\n${line(100)}`;
		const list = `${lead}\n${line(120)}`;
		deepEqual(split(`${intro}\n\n${list}`), [intro, list]);
	}

	const opening = `${line(100)}\n\nThis week's winners:\n\n${line(140)}`;
	const rest = `Then ${line(140)}`;
	deepEqual(split(`${opening} ${rest}`), [opening, rest]);

	const lead = "You can join in with any of these fun community activities right here:";
	deepEqual(split(`${line(100)}\n\n${lead}\n\n${line(140)}`), [
		line(100),
		`${lead}\n\n${line(140)}`,
	]);

	const steps = `1. ${line(130)}\n2. ${line(130)}`;
	const step = `3. Find ${"the setting ".repeat(8)}here.`;
	deepEqual(split(`${steps}\n${step}`), [steps, step]);
});
test("A dot in a Discord username is not a sentence ending.", () => {
	const text = "The winners are " + "aa ".repeat(91) + "@light._._ @clouds";
	const parts = split(text);
	equal(parts.length, 2);
	ok(parts[1]?.endsWith(" @light._._ @clouds"));
});
test("Uses full stops between sentences in unspaced Japanese text.", () => {
	const first = "星".repeat(269) + "。";
	const second = "月".repeat(35) + "。";
	deepEqual(split(first + second), [first, second]);
});
test("An overlong sentence wraps at spaces instead of cutting a word.", () => {
	const words = Array.from({ length: 90 }, (_, i) => "word" + i);
	const parts = split(words.join(" "));
	equal(parts.join(" "), words.join(" "));
	ok(parts.every((p) => p.length <= 300));
});
test("Combining marks, flags and ZWJ sequences stay whole.", () => {
	for (const glyph of ["e\u0301", "🇬🇧", "👩🏽‍🚀", "👨‍👨‍👦‍👦"]) {
		const input = glyph.repeat(340);
		const result = split(input);
		equal(result.join(""), input);
		ok(
			result.every(
				(p) => p === glyph.repeat(p.length / glyph.length) && Buffer.byteLength(p) <= 3000,
			),
		);
	}
});
test("Respects the separate 3,000 byte limit.", () => {
	const family = "👨‍👨‍👦‍👦";
	const count = Math.floor(3000 / Buffer.byteLength(family));
	deepEqual(split(family.repeat(count + 1)), [family.repeat(count), family]);
});
test("Links and hashtags move as a unit, with byte indices relative to each reply.", () => {
	const parts = splitText(
		formatted("🐣".repeat(290) + " [words with spaces](https://example.org) #thatskygame"),
	);
	equal(parts.length, 2);
	deepEqual(parts[0]?.facets, []);
	deepEqual(
		parts[1]?.facets.map((f) => f.index),
		[
			{ byteStart: 0, byteEnd: 17 },
			{ byteStart: 18, byteEnd: 30 },
		],
	);
	equal(parts[1]?.text, "words with spaces #thatskygame");
});
test("A single link too large for a post fails instead of producing a broken URL.", () => {
	throws(() => split("https://example.org/" + "a".repeat(300)), /single link/);
});
test("Thread invariants across many lengths, scripts, and facet positions.", () => {
	for (let i = 1; i < 320; i += 7) {
		const original = formatted(
			"🦋".repeat(i) +
				" [tap here](https://example.org) #Sky\n\n" +
				"A new season! ".repeat(i % 60) +
				"星".repeat(i),
		);
		const parts = splitText(original);
		equal(
			parts
				.map((p) => p.text)
				.join("")
				.replaceAll(/\s/g, ""),
			original.text.replaceAll(/\s/g, ""),
		);
		equal(
			parts.reduce((n, p) => n + p.facets.length, 0),
			original.facets.length,
		);
		for (const part of parts) {
			ok(part.text);
			equal(part.text, part.text.trim());
			ok(
				AppBskyFeedPost.validateRecord({
					$type: "app.bsky.feed.post",
					createdAt: "2021-05-11T00:00:00Z",
					...part,
				}).success,
			);
			for (const { index } of part.facets) {
				const label = Buffer.from(part.text).subarray(index.byteStart, index.byteEnd).toString();
				ok(["tap here", "#Sky"].includes(label));
			}
		}
	}
});

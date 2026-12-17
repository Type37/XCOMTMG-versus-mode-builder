// Rules text in the book's Markdown. Wherever the text names a game token
// (Panicked, Wounded, an Inspiration token...), the book's own token art from
// the token sheet (p263) sits before the word, so a reader sees what goes on
// the table.
import React from "react";
import { Markdown } from "@astryxdesign/core/Markdown";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";

const FILES = import.meta.glob("../assets/tokens/*.png", { eager: true, query: "?url", import: "default" });
const url = (name) => FILES[`../assets/tokens/${name}.png`];

// One SVG component per token, so Astryx Icon sizes it with the text.
const glyphs = new Map();
function glyph(name) {
  if (!glyphs.has(name)) {
    const href = url(name);
    const Glyph = (props) => <svg viewBox="0 0 128 128" {...props}><image href={href} width="128" height="128" /></svg>;
    Glyph.displayName = `Token(${name})`;
    glyphs.set(name, Glyph);
  }
  return glyphs.get(name);
}

// The words the rules use for each status token, as the book capitalises them.
const WORDS = [
  ["Armor Breach", "armor-breach"],
  ["Blown Cover", "blown-cover"],
  ["Suppressed", "suppression"],
  ["Suppression", "suppression"],
  ["Panicked", "panicked"],
  ["Wounded", "wounded"],
  ["Inspiration", "inspiration"],
  ["Overwatch", "overwatch"],
  ["Invisible", "invisible"],
  ["Blips", "blip"],
  ["Blip", "blip"],
  ["Ammo", "ammo"],
  ["Civilians", "civilian"],
  ["Civilian", "civilian"],
  ["Zombies", "zombie"],
  ["Zombie", "zombie"],
];
const TOKEN = new Map(WORDS);
// Icon draws a block glyph; in a line of text it sits on the line like a letter,
// and the token and its word never part at a line end.
const INLINE = { display: "inline-block", verticalAlign: "-0.2em" };
const tokenPlugin = {
  pattern: new RegExp(`\\b(${WORDS.map(([w]) => w).join("|")})\\b`, "g"),
  render: (m, key) => (
    <Text key={key} type="inherit" color="inherit" textWrap="nowrap">
      <Icon icon={glyph(TOKEN.get(m[1]))} size="sm" style={INLINE} />
      {"\u202F"}
      {m[0]}
    </Text>
  ),
};

export default function RichText({ children, inlinePlugins = [] }) {
  return <Markdown density="compact" inlinePlugins={[...inlinePlugins, tokenPlugin]}>{children}</Markdown>;
}

// A weapon, item or ability name that opens its rule in the book's words:
// Astryx HoverCard on an inline text trigger (dashed underline; hover or focus
// opens it, a tap opens it where there is no hover).
import React from "react";
import { HoverCard } from "@astryxdesign/core/HoverCard";
import { Text } from "@astryxdesign/core/Text";
import RichText from "./RichText.jsx";
import { VStack } from "@astryxdesign/core/Stack";

// `isInline` leaves the type to the surrounding text (bold in a Markdown line).
// `title` heads the card when the trigger reads differently (a plural).
export default function Term({ name, title = name, text, weight, isInline = false }) {
  if (!text) return isInline ? name : <Text weight={weight}>{name}</Text>;
  const card = (
      <HoverCard
        label={title}
        placement="below"
        alignment="start"
        content={
          <VStack gap={1}>
            <Text weight="bold">{title}</Text>
            <RichText>{text}</RichText>
          </VStack>
        }
      >
        {name}
      </HoverCard>
  );
  return isInline ? card : <Text weight={weight}>{card}</Text>;
}

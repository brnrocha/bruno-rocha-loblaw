import type { ReactElement } from "react";
import type { RichContent } from "@/config/rich-content";
import { PromoBanner } from "./PromoBanner";
import { SectionHeader } from "./SectionHeader";

// The ReactElement return type makes a missing case a compile error.
export function RichContentRenderer({
  content,
}: {
  content: RichContent;
}): ReactElement {
  switch (content.type) {
    case "promoBanner":
      return <PromoBanner title={content.title} text={content.text} />;
    case "sectionHeader":
      return <SectionHeader title={content.title} />;
  }
}

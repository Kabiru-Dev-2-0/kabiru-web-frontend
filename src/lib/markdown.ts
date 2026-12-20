export interface MarkdownSection {
  heading: string;
  markdown: string;
}

export function formatMarkdownBlocks(markdown: string): string {
  const withFencedBlocks = markdown
    .replace(/([^\n])\s+(```[\w-]*)/g, "$1\n\n$2")
    .replace(/(```[\w-]*)[ \t]+(?=\S)/g, "$1\n");

  return withFencedBlocks
    .split(/(```[\w-]*\n[\s\S]*?\n```)/g)
    .map((part, index) => {
      if (index % 2 === 1) return formatFencedCode(part);

      const inlineCode: string[] = [];
      const protectedPart = part.replace(/(`+)[^`\n]*?\1/g, (code) => {
        const codeIndex = inlineCode.push(code) - 1;
        return `\u0000${codeIndex}\u0000`;
      });

      const formattedPart = protectedPart
        .replace(/([^\n])\s+(#{1,6}\s)/g, "$1\n\n$2")
        .replace(/^(#{2,6}[ \t]+.*?[?!)])\s+(?=[A-Z][a-z])/gm, "$1\n\n")
        .replace(/^(#{2,6}[ \t]+.*?)([ \t]+(?:Karena|Jika|Coba|Bayangkan)\b)/gm, "$1\n\n$2")
        .replace(/\s+>\s+(?=\*\*)/g, "\n\n> ")
        .replace(/\s+---\s+(?=#{1,6}\s)/g, "\n\n---\n\n")
        .replace(/\s+\|\s+\|/g, " |\n|")
        .replace(/([^\n])\s+(\|[^\n]*\n\|(?:[ \t]*:?-{3,}:?[ \t]*\|)+\n\|)/g, "$1\n\n$2")
        .replace(/\s+(-\s+|\d+\.\s+)/g, "\n$1");

      return formattedPart.replace(/\u0000(\d+)\u0000/g, (_, codeIndex: string) => inlineCode[Number(codeIndex)]);
    })
    .join("");
}

function formatFencedCode(block: string): string {
  const match = /^(```([\w-]*)\n)([\s\S]*?)\n```$/.exec(block);
  if (!match || match[2].toLowerCase() !== "python" || match[3].trim().includes("\n")) return block;

  const statements = match[3]
    .trim()
    .replace(/\s+#\s+/g, "\n# ")
    .replace(/\s+(?=(?:def|for|if|while|return|print)\b)/g, "\n")
    .replace(/\s+(?=[A-Za-z_]\w*(?:\[[^\]\n]+\])?\s*=)/g, "\n")
    .split("\n");
  const lines: string[] = [];
  const blockIndents: number[] = [];
  let functionIndent: number | null = null;

  for (const statement of statements) {
    const line = statement.trim();
    if (!line) continue;

    let indent = blockIndents.length > 0 ? blockIndents[blockIndents.length - 1] + 4 : 0;
    if (/^def\b/.test(line)) {
      indent = 0;
      functionIndent = indent;
      blockIndents.length = 0;
      blockIndents.push(indent);
    } else if (/^(for|if|while)\b/.test(line)) {
      indent = blockIndents.length > 0 ? blockIndents[blockIndents.length - 1] + 4 : 0;
      blockIndents.push(indent);
    } else if (/^return\b/.test(line)) {
      indent = functionIndent === null ? 0 : functionIndent + 4;
      blockIndents.length = 0;
      functionIndent = null;
    }

    lines.push(`${" ".repeat(indent)}${line}`);
  }

  return `${match[1]}${lines.join("\n")}\n\`\`\``;
}

export function splitMarkdownByH2(markdown: string): { introduction: string; sections: MarkdownSection[] } {
  const lines = formatMarkdownBlocks(markdown).split("\n");
  const introduction: string[] = [];
  const sections: MarkdownSection[] = [];
  let currentSection: string[] | null = null;
  let inCodeFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
    }

    const heading = !inCodeFence ? /^##[ \t]+(.+?)\s*#*\s*$/.exec(line) : null;
    if (heading) {
      if (currentSection) {
        sections.push({
          heading: sectionsHeading(currentSection[0]),
          markdown: currentSection.join("\n").trim(),
        });
      }

      currentSection = [line];
      continue;
    }

    if (currentSection) currentSection.push(line);
    else introduction.push(line);
  }

  if (currentSection) {
    sections.push({
      heading: sectionsHeading(currentSection[0]),
      markdown: currentSection.join("\n").trim(),
    });
  }

  return { introduction: introduction.join("\n").trim(), sections };
}

function sectionsHeading(line: string): string {
  return line.replace(/^##[ \t]+/, "").replace(/[ \t]+#+[ \t]*$/, "").replace(/[`*_~]/g, "").trim();
}
